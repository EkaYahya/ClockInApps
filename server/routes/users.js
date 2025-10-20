const express = require('express');
const { body, validationResult } = require('express-validator');
const router = express.Router();
const auth = require('../middleware/auth');

// Get all users (admin/manager only)
router.get('/', auth, async (req, res) => {
  try {
    // Check if user is admin or manager
    if (req.user.role !== 'ADMIN' && req.user.role !== 'MANAGER') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const users = await req.prisma.user.findMany({
      where: {
        companyId: req.user.companyId
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        role: true,
        avatar: true,
        createdAt: true,
        teamMembers: {
          include: {
            team: {
              select: {
                id: true,
                name: true
              }
            }
          }
        }
      }
    });

    res.json(users);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

// Get user by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const user = await req.prisma.user.findUnique({
      where: { id: req.params.id },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        phone: true,
        role: true,
        avatar: true,
        createdAt: true,
        teamMembers: {
          include: {
            team: {
              select: {
                id: true,
                name: true
              }
            }
          }
        }
      }
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Check if user is requesting their own profile or is admin/manager
    if (user.id !== req.user.id && req.user.role !== 'ADMIN' && req.user.role !== 'MANAGER') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    res.json(user);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

// Update user
router.put(
  '/:id',
  [
    auth,
    body('firstName').optional().notEmpty().withMessage('First name cannot be empty'),
    body('lastName').optional().notEmpty().withMessage('Last name cannot be empty'),
    body('phone').optional().isMobilePhone().withMessage('Please provide a valid phone number'),
    body('role').optional().isIn(['ADMIN', 'MANAGER', 'EMPLOYEE']),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { firstName, lastName, phone, role, avatar } = req.body;

      // Check if user exists
      const user = await req.prisma.user.findUnique({
        where: { id: req.params.id }
      });

      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      // Check if user is updating their own profile or is admin/manager
      if (user.id !== req.user.id && req.user.role !== 'ADMIN' && req.user.role !== 'MANAGER') {
        return res.status(403).json({ message: 'Not authorized' });
      }

      // Only admin can change roles
      if (role && req.user.role !== 'ADMIN') {
        return res.status(403).json({ message: 'Only admin can change roles' });
      }

      // Update user
      const updatedUser = await req.prisma.user.update({
        where: { id: req.params.id },
        data: {
          firstName,
          lastName,
          phone,
          role,
          avatar
        },
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          phone: true,
          role: true,
          avatar: true,
          createdAt: true
        }
      });

      res.json(updatedUser);
    } catch (error) {
      console.error(error.message);
      res.status(500).send('Server error');
    }
  }
);

// Delete user (admin only)
router.delete('/:id', auth, async (req, res) => {
  try {
    // Check if user is admin
    if (req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Check if user exists
    const user = await req.prisma.user.findUnique({
      where: { id: req.params.id }
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Delete user
    await req.prisma.user.delete({
      where: { id: req.params.id }
    });

    res.json({ message: 'User deleted' });
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;