const express = require('express');
const { body, validationResult } = require('express-validator');
const router = express.Router();
const auth = require('../middleware/auth');

// Get all teams
router.get('/', auth, async (req, res) => {
  try {
    const teams = await req.prisma.team.findMany({
      where: {
        companyId: req.user.companyId
      },
      include: {
        manager: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true
          }
        },
        members: {
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
                role: true
              }
            }
          }
        },
        _count: {
          select: {
            members: true
          }
        }
      }
    });

    res.json(teams);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

// Get team by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const team = await req.prisma.team.findUnique({
      where: { id: req.params.id },
      include: {
        manager: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true
          }
        },
        members: {
          include: {
            user: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
                role: true
              }
            }
          }
        }
      }
    });

    if (!team) {
      return res.status(404).json({ message: 'Team not found' });
    }

    // Check if user is admin, manager, or team member
    const isMember = team.members.some(member => member.userId === req.user.id);
    const isManager = team.managerId === req.user.id;
    
    if (req.user.role !== 'ADMIN' && !isManager && !isMember) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    res.json(team);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

// Create team (admin/manager only)
router.post(
  '/',
  [
    auth,
    body('name').notEmpty().withMessage('Team name is required'),
    body('description').optional(),
    body('color').optional(),
    body('managerId').notEmpty().withMessage('Manager ID is required'),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      // Check if user is admin or manager
      if (req.user.role !== 'ADMIN' && req.user.role !== 'MANAGER') {
        return res.status(403).json({ message: 'Not authorized' });
      }

      const { name, description, color, managerId } = req.body;

      // Check if manager exists and is part of the company
      const manager = await req.prisma.user.findFirst({
        where: {
          id: managerId,
          companyId: req.user.companyId,
          role: { in: ['MANAGER', 'ADMIN'] }
        }
      });

      if (!manager) {
        return res.status(400).json({ message: 'Invalid manager' });
      }

      // Create team
      const team = await req.prisma.team.create({
        data: {
          name,
          description,
          color,
          companyId: req.user.companyId,
          managerId
        },
        include: {
          manager: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true
            }
          }
        }
      });

      res.status(201).json(team);
    } catch (error) {
      console.error(error.message);
      res.status(500).send('Server error');
    }
  }
);

// Update team
router.put(
  '/:id',
  [
    auth,
    body('name').optional().notEmpty().withMessage('Team name cannot be empty'),
    body('description').optional(),
    body('color').optional(),
    body('managerId').optional().notEmpty().withMessage('Manager ID cannot be empty'),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { name, description, color, managerId } = req.body;

      // Check if team exists
      const team = await req.prisma.team.findUnique({
        where: { id: req.params.id }
      });

      if (!team) {
        return res.status(404).json({ message: 'Team not found' });
      }

      // Check if user is admin or team manager
      if (req.user.role !== 'ADMIN' && team.managerId !== req.user.id) {
        return res.status(403).json({ message: 'Not authorized' });
      }

      // If changing manager, validate new manager
      if (managerId && managerId !== team.managerId) {
        const manager = await req.prisma.user.findFirst({
          where: {
            id: managerId,
            companyId: req.user.companyId,
            role: { in: ['MANAGER', 'ADMIN'] }
          }
        });

        if (!manager) {
          return res.status(400).json({ message: 'Invalid manager' });
        }
      }

      // Update team
      const updatedTeam = await req.prisma.team.update({
        where: { id: req.params.id },
        data: {
          name,
          description,
          color,
          managerId
        },
        include: {
          manager: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true
            }
          }
        }
      });

      res.json(updatedTeam);
    } catch (error) {
      console.error(error.message);
      res.status(500).send('Server error');
    }
  }
);

// Add member to team
router.post(
  '/:id/members',
  [
    auth,
    body('userId').notEmpty().withMessage('User ID is required'),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { userId } = req.body;

      // Check if team exists
      const team = await req.prisma.team.findUnique({
        where: { id: req.params.id }
      });

      if (!team) {
        return res.status(404).json({ message: 'Team not found' });
      }

      // Check if user is admin or team manager
      if (req.user.role !== 'ADMIN' && team.managerId !== req.user.id) {
        return res.status(403).json({ message: 'Not authorized' });
      }

      // Check if user exists and is part of the company
      const user = await req.prisma.user.findFirst({
        where: {
          id: userId,
          companyId: req.user.companyId
        }
      });

      if (!user) {
        return res.status(400).json({ message: 'User not found' });
      }

      // Check if user is already a member
      const existingMember = await req.prisma.teamMember.findUnique({
        where: {
          userId_teamId: {
            userId,
            teamId: req.params.id
          }
        }
      });

      if (existingMember) {
        return res.status(400).json({ message: 'User is already a member of this team' });
      }

      // Add member to team
      const teamMember = await req.prisma.teamMember.create({
        data: {
          userId,
          teamId: req.params.id
        },
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true
            }
          }
        }
      });

      res.status(201).json(teamMember);
    } catch (error) {
      console.error(error.message);
      res.status(500).send('Server error');
    }
  }
);

// Remove member from team
router.delete('/:id/members/:userId', auth, async (req, res) => {
  try {
    // Check if team exists
    const team = await req.prisma.team.findUnique({
      where: { id: req.params.id }
    });

    if (!team) {
      return res.status(404).json({ message: 'Team not found' });
    }

    // Check if user is admin or team manager
    if (req.user.role !== 'ADMIN' && team.managerId !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Check if member exists
    const member = await req.prisma.teamMember.findUnique({
      where: {
        userId_teamId: {
          userId: req.params.userId,
          teamId: req.params.id
        }
      }
    });

    if (!member) {
      return res.status(404).json({ message: 'Member not found' });
    }

    // Remove member from team
    await req.prisma.teamMember.delete({
      where: {
        userId_teamId: {
          userId: req.params.userId,
          teamId: req.params.id
        }
      }
    });

    res.json({ message: 'Member removed from team' });
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

// Delete team (admin only)
router.delete('/:id', auth, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Check if team exists
    const team = await req.prisma.team.findUnique({
      where: { id: req.params.id }
    });

    if (!team) {
      return res.status(404).json({ message: 'Team not found' });
    }

    // Delete team
    await req.prisma.team.delete({
      where: { id: req.params.id }
    });

    res.json({ message: 'Team deleted' });
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;