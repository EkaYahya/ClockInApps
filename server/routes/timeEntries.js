const express = require('express');
const { body, validationResult } = require('express-validator');
const router = express.Router();
const auth = require('../middleware/auth');

// Get all time entries
router.get('/', auth, async (req, res) => {
  try {
    const { startDate, endDate, userId } = req.query;
    
    let whereClause = {};

    // If user is not admin or manager, only show their own time entries
    if (req.user.role === 'EMPLOYEE') {
      whereClause.userId = req.user.id;
    } else if (userId) {
      // If userId is provided, filter by that user
      whereClause.userId = userId;
    }

    // Filter by date range
    if (startDate && endDate) {
      whereClause.clockIn = {
        gte: new Date(startDate)
      };
      // For clockOut, we need to handle null values
      whereClause.AND = [
        {
          OR: [
            { clockOut: { lte: new Date(endDate) } },
            { clockOut: null }
          ]
        }
      ];
    }

    const timeEntries = await req.prisma.timeEntry.findMany({
      where: whereClause,
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true
          }
        },
        shift: {
          select: {
            id: true,
            title: true,
            startTime: true,
            endTime: true
          }
        }
      },
      orderBy: {
        clockIn: 'desc'
      }
    });

    res.json(timeEntries);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

// Get time entry by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const timeEntry = await req.prisma.timeEntry.findUnique({
      where: { id: req.params.id },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true
          }
        },
        shift: {
          select: {
            id: true,
            title: true,
            startTime: true,
            endTime: true
          }
        }
      }
    });

    if (!timeEntry) {
      return res.status(404).json({ message: 'Time entry not found' });
    }

    // Check if user is admin, manager, or the owner of the time entry
    if (req.user.role !== 'ADMIN' && req.user.role !== 'MANAGER' && timeEntry.userId !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    res.json(timeEntry);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

// Clock in
router.post(
  '/clock-in',
  [
    auth,
    body('shiftId').optional().isString(),
    body('location').optional().isString(),
    body('locationLat').optional().isFloat(),
    body('locationLng').optional().isFloat(),
    body('notes').optional().isString(),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { shiftId, location, locationLat, locationLng, notes } = req.body;

      // Check if user already has an active time entry (not clocked out)
      const activeTimeEntry = await req.prisma.timeEntry.findFirst({
        where: {
          userId: req.user.id,
          clockOut: null
        }
      });

      if (activeTimeEntry) {
        return res.status(400).json({ message: 'You are already clocked in' });
      }

      // Validate shift if provided
      if (shiftId) {
        const shift = await req.prisma.shift.findFirst({
          where: {
            id: shiftId,
            companyId: req.user.companyId,
            assignedUsers: {
              some: {
                id: req.user.id
              }
            }
          }
        });

        if (!shift) {
          return res.status(400).json({ message: 'Invalid shift' });
        }
      }

      // Create time entry
      const timeEntry = await req.prisma.timeEntry.create({
        data: {
          userId: req.user.id,
          shiftId,
          location,
          locationLat,
          locationLng,
          notes
        },
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true
            }
          },
          shift: {
            select: {
              id: true,
              title: true,
              startTime: true,
              endTime: true
            }
          }
        }
      });

      // Send notification to managers
      const managers = await req.prisma.user.findMany({
        where: {
          companyId: req.user.companyId,
          role: { in: ['ADMIN', 'MANAGER'] }
        }
      });

      if (managers.length > 0) {
        const notifications = managers.map(manager => ({
          title: 'Employee Clocked In',
          content: `${timeEntry.user.firstName} ${timeEntry.user.lastName} has clocked in`,
          type: 'SHIFT_REMINDER',
          userId: manager.id
        }));

        await req.prisma.notification.createMany({
          data: notifications
        });

        // Send real-time notifications
        notifications.forEach(notification => {
          req.io.to(notification.userId).emit('new-notification', notification);
        });
      }

      res.status(201).json(timeEntry);
    } catch (error) {
      console.error(error.message);
      res.status(500).send('Server error');
    }
  }
);

// Clock out
router.put(
  '/:id/clock-out',
  [
    auth,
    body('location').optional().isString(),
    body('locationLat').optional().isFloat(),
    body('locationLng').optional().isFloat(),
    body('notes').optional().isString(),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { location, locationLat, locationLng, notes } = req.body;

      // Check if time entry exists
      const timeEntry = await req.prisma.timeEntry.findUnique({
        where: { id: req.params.id }
      });

      if (!timeEntry) {
        return res.status(404).json({ message: 'Time entry not found' });
      }

      // Check if user is admin, manager, or the owner of the time entry
      if (req.user.role !== 'ADMIN' && req.user.role !== 'MANAGER' && timeEntry.userId !== req.user.id) {
        return res.status(403).json({ message: 'Not authorized' });
      }

      // Check if already clocked out
      if (timeEntry.clockOut) {
        return res.status(400).json({ message: 'Already clocked out' });
      }

      // Update time entry with clock out time
      const updatedTimeEntry = await req.prisma.timeEntry.update({
        where: { id: req.params.id },
        data: {
          clockOut: new Date(),
          location: location || timeEntry.location,
          locationLat: locationLat || timeEntry.locationLat,
          locationLng: locationLng || timeEntry.locationLng,
          notes: notes || timeEntry.notes
        },
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true
            }
          },
          shift: {
            select: {
              id: true,
              title: true,
              startTime: true,
              endTime: true
            }
          }
        }
      });

      // Send notification to managers
      const managers = await req.prisma.user.findMany({
        where: {
          companyId: req.user.companyId,
          role: { in: ['ADMIN', 'MANAGER'] }
        }
      });

      if (managers.length > 0) {
        const notifications = managers.map(manager => ({
          title: 'Employee Clocked Out',
          content: `${updatedTimeEntry.user.firstName} ${updatedTimeEntry.user.lastName} has clocked out`,
          type: 'SHIFT_REMINDER',
          userId: manager.id
        }));

        await req.prisma.notification.createMany({
          data: notifications
        });

        // Send real-time notifications
        notifications.forEach(notification => {
          req.io.to(notification.userId).emit('new-notification', notification);
        });
      }

      res.json(updatedTimeEntry);
    } catch (error) {
      console.error(error.message);
      res.status(500).send('Server error');
    }
  }
);

// Update time entry
router.put(
  '/:id',
  [
    auth,
    body('location').optional().isString(),
    body('locationLat').optional().isFloat(),
    body('locationLng').optional().isFloat(),
    body('notes').optional().isString(),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      // Check if time entry exists
      const timeEntry = await req.prisma.timeEntry.findUnique({
        where: { id: req.params.id }
      });

      if (!timeEntry) {
        return res.status(404).json({ message: 'Time entry not found' });
      }

      // Check if user is admin, manager, or the owner of the time entry
      if (req.user.role !== 'ADMIN' && req.user.role !== 'MANAGER' && timeEntry.userId !== req.user.id) {
        return res.status(403).json({ message: 'Not authorized' });
      }

      const { location, locationLat, locationLng, notes } = req.body;

      // Update time entry
      const updatedTimeEntry = await req.prisma.timeEntry.update({
        where: { id: req.params.id },
        data: {
          location,
          locationLat,
          locationLng,
          notes
        },
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true
            }
          },
          shift: {
            select: {
              id: true,
              title: true,
              startTime: true,
              endTime: true
            }
          }
        }
      });

      res.json(updatedTimeEntry);
    } catch (error) {
      console.error(error.message);
      res.status(500).send('Server error');
    }
  }
);

// Delete time entry (admin/manager only)
router.delete('/:id', auth, async (req, res) => {
  try {
    // Check if user is admin or manager
    if (req.user.role !== 'ADMIN' && req.user.role !== 'MANAGER') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Check if time entry exists
    const timeEntry = await req.prisma.timeEntry.findUnique({
      where: { id: req.params.id }
    });

    if (!timeEntry) {
      return res.status(404).json({ message: 'Time entry not found' });
    }

    // Delete time entry
    await req.prisma.timeEntry.delete({
      where: { id: req.params.id }
    });

    res.json({ message: 'Time entry deleted' });
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;