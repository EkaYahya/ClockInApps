const express = require('express');
const { body, validationResult } = require('express-validator');
const router = express.Router();
const auth = require('../middleware/auth');

// Get all shifts
router.get('/', auth, async (req, res) => {
  try {
    const { startDate, endDate, userId } = req.query;
    
    let whereClause = {
      companyId: req.user.companyId
    };

    // Filter by date range
    if (startDate && endDate) {
      whereClause.startTime = {
        gte: new Date(startDate)
      };
      whereClause.endTime = {
        lte: new Date(endDate)
      };
    }

    // If user is not admin or manager, only show their assigned shifts
    if (req.user.role === 'EMPLOYEE') {
      whereClause.assignedUsers = {
        some: {
          id: req.user.id
        }
      };
    } else if (userId) {
      // If userId is provided, filter by that user
      whereClause.assignedUsers = {
        some: {
          id: userId
        }
      };
    }

    const shifts = await req.prisma.shift.findMany({
      where: whereClause,
      include: {
        createdBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true
          }
        },
        assignedUsers: {
          select: {
            id: true,
            firstName: true,
            lastName: true
          }
        },
        _count: {
          select: {
            assignedUsers: true
          }
        }
      },
      orderBy: {
        startTime: 'asc'
      }
    });

    res.json(shifts);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

// Get shift by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const shift = await req.prisma.shift.findUnique({
      where: { id: req.params.id },
      include: {
        createdBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true
          }
        },
        assignedUsers: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true
          }
        }
      }
    });

    if (!shift) {
      return res.status(404).json({ message: 'Shift not found' });
    }

    // Check if user is admin, manager, or assigned to the shift
    const isAssigned = shift.assignedUsers.some(user => user.id === req.user.id);
    const isCreator = shift.createdById === req.user.id;
    
    if (req.user.role !== 'ADMIN' && req.user.role !== 'MANAGER' && !isAssigned && !isCreator) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    res.json(shift);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

// Create shift (admin/manager only)
router.post(
  '/',
  [
    auth,
    body('title').notEmpty().withMessage('Shift title is required'),
    body('startTime').isISO8601().withMessage('Valid start time is required'),
    body('endTime').isISO8601().withMessage('Valid end time is required'),
    body('description').optional(),
    body('location').optional(),
    body('locationLat').optional().isFloat(),
    body('locationLng').optional().isFloat(),
    body('color').optional(),
    body('assignedUserIds').optional().isArray(),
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

      const {
        title,
        description,
        startTime,
        endTime,
        location,
        locationLat,
        locationLng,
        color,
        assignedUserIds = []
      } = req.body;

      // Validate that end time is after start time
      if (new Date(endTime) <= new Date(startTime)) {
        return res.status(400).json({ message: 'End time must be after start time' });
      }

      // Validate assigned users
      if (assignedUserIds.length > 0) {
        const users = await req.prisma.user.findMany({
          where: {
            id: { in: assignedUserIds },
            companyId: req.user.companyId
          }
        });

        if (users.length !== assignedUserIds.length) {
          return res.status(400).json({ message: 'One or more assigned users are invalid' });
        }
      }

      // Create shift
      const shift = await req.prisma.shift.create({
        data: {
          title,
          description,
          startTime: new Date(startTime),
          endTime: new Date(endTime),
          location,
          locationLat,
          locationLng,
          color,
          companyId: req.user.companyId,
          createdById: req.user.id,
          assignedUsers: assignedUserIds.length > 0 ? {
            connect: assignedUserIds.map(id => ({ id }))
          } : undefined
        },
        include: {
          createdBy: {
            select: {
              id: true,
              firstName: true,
              lastName: true
            }
          },
          assignedUsers: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true
            }
          }
        }
      });

      // Send notifications to assigned users
      if (assignedUserIds.length > 0) {
        const notifications = assignedUserIds.map(userId => ({
          title: 'New Shift Assigned',
          content: `You have been assigned to a new shift: ${title}`,
          type: 'SHIFT_ASSIGNED',
          userId
        }));

        await req.prisma.notification.createMany({
          data: notifications
        });

        // Send real-time notifications
        notifications.forEach(notification => {
          req.io.to(notification.userId).emit('new-notification', notification);
        });
      }

      res.status(201).json(shift);
    } catch (error) {
      console.error(error.message);
      res.status(500).send('Server error');
    }
  }
);

// Update shift
router.put(
  '/:id',
  [
    auth,
    body('title').optional().notEmpty().withMessage('Shift title cannot be empty'),
    body('startTime').optional().isISO8601().withMessage('Valid start time is required'),
    body('endTime').optional().isISO8601().withMessage('Valid end time is required'),
    body('description').optional(),
    body('location').optional(),
    body('locationLat').optional().isFloat(),
    body('locationLng').optional().isFloat(),
    body('color').optional(),
    body('assignedUserIds').optional().isArray(),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      // Check if shift exists
      const shift = await req.prisma.shift.findUnique({
        where: { id: req.params.id }
      });

      if (!shift) {
        return res.status(404).json({ message: 'Shift not found' });
      }

      // Check if user is admin, manager, or shift creator
      if (req.user.role !== 'ADMIN' && req.user.role !== 'MANAGER' && shift.createdById !== req.user.id) {
        return res.status(403).json({ message: 'Not authorized' });
      }

      const {
        title,
        description,
        startTime,
        endTime,
        location,
        locationLat,
        locationLng,
        color,
        assignedUserIds
      } = req.body;

      // Validate that end time is after start time if both are provided
      if (startTime && endTime && new Date(endTime) <= new Date(startTime)) {
        return res.status(400).json({ message: 'End time must be after start time' });
      }

      // Prepare update data
      const updateData = {};
      if (title !== undefined) updateData.title = title;
      if (description !== undefined) updateData.description = description;
      if (startTime !== undefined) updateData.startTime = new Date(startTime);
      if (endTime !== undefined) updateData.endTime = new Date(endTime);
      if (location !== undefined) updateData.location = location;
      if (locationLat !== undefined) updateData.locationLat = locationLat;
      if (locationLng !== undefined) updateData.locationLng = locationLng;
      if (color !== undefined) updateData.color = color;

      // Handle assigned users
      if (assignedUserIds !== undefined) {
        // Validate assigned users
        if (assignedUserIds.length > 0) {
          const users = await req.prisma.user.findMany({
            where: {
              id: { in: assignedUserIds },
              companyId: req.user.companyId
            }
          });

          if (users.length !== assignedUserIds.length) {
            return res.status(400).json({ message: 'One or more assigned users are invalid' });
          }
        }

        updateData.assignedUsers = {
          set: [],
          connect: assignedUserIds.map(id => ({ id }))
        };
      }

      // Update shift
      const updatedShift = await req.prisma.shift.update({
        where: { id: req.params.id },
        data: updateData,
        include: {
          createdBy: {
            select: {
              id: true,
              firstName: true,
              lastName: true
            }
          },
          assignedUsers: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true
            }
          }
        }
      });

      res.json(updatedShift);
    } catch (error) {
      console.error(error.message);
      res.status(500).send('Server error');
    }
  }
);

// Delete shift
router.delete('/:id', auth, async (req, res) => {
  try {
    // Check if shift exists
    const shift = await req.prisma.shift.findUnique({
      where: { id: req.params.id }
    });

    if (!shift) {
      return res.status(404).json({ message: 'Shift not found' });
    }

    // Check if user is admin, manager, or shift creator
    if (req.user.role !== 'ADMIN' && req.user.role !== 'MANAGER' && shift.createdById !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Delete shift
    await req.prisma.shift.delete({
      where: { id: req.params.id }
    });

    res.json({ message: 'Shift deleted' });
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;