const express = require('express');
const { body, validationResult } = require('express-validator');
const router = express.Router();
const auth = require('../middleware/auth');

// Get all tasks
router.get('/', auth, async (req, res) => {
  try {
    const { status, priority, assignedId, createdById } = req.query;
    
    let whereClause = {};

    // If user is not admin or manager, only show their assigned tasks or tasks they created
    if (req.user.role === 'EMPLOYEE') {
      whereClause.OR = [
        { assignedId: req.user.id },
        { createdById: req.user.id }
      ];
    } else {
      // For admin/manager, apply filters if provided
      if (assignedId) whereClause.assignedId = assignedId;
      if (createdById) whereClause.createdById = createdById;
    }

    // Apply other filters
    if (status) whereClause.status = status;
    if (priority) whereClause.priority = priority;

    const tasks = await req.prisma.task.findMany({
      where: whereClause,
      include: {
        createdBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true
          }
        },
        assignedTo: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    res.json(tasks);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

// Get task by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const task = await req.prisma.task.findUnique({
      where: { id: req.params.id },
      include: {
        createdBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true
          }
        },
        assignedTo: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true
          }
        }
      }
    });

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Check if user is admin, manager, task creator, or assigned to the task
    if (
      req.user.role !== 'ADMIN' && 
      req.user.role !== 'MANAGER' && 
      task.createdById !== req.user.id && 
      task.assignedId !== req.user.id
    ) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    res.json(task);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

// Create task
router.post(
  '/',
  [
    auth,
    body('title').notEmpty().withMessage('Task title is required'),
    body('description').optional(),
    body('status').optional().isIn(['TODO', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED']),
    body('priority').optional().isIn(['LOW', 'MEDIUM', 'HIGH', 'URGENT']),
    body('dueDate').optional().isISO8601(),
    body('assignedId').optional().isString(),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const {
        title,
        description,
        status = 'TODO',
        priority = 'MEDIUM',
        dueDate,
        assignedId
      } = req.body;

      // Validate assigned user if provided
      if (assignedId) {
        const assignedUser = await req.prisma.user.findFirst({
          where: {
            id: assignedId,
            companyId: req.user.companyId
          }
        });

        if (!assignedUser) {
          return res.status(400).json({ message: 'Invalid assigned user' });
        }
      }

      // Create task
      const task = await req.prisma.task.create({
        data: {
          title,
          description,
          status,
          priority,
          dueDate: dueDate ? new Date(dueDate) : null,
          createdById: req.user.id,
          assignedId
        },
        include: {
          createdBy: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true
            }
          },
          assignedTo: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true
            }
          }
        }
      });

      // Send notification to assigned user
      if (assignedId && assignedId !== req.user.id) {
        const notification = await req.prisma.notification.create({
          data: {
            title: 'New Task Assigned',
            content: `You have been assigned a new task: ${title}`,
            type: 'TASK_ASSIGNED',
            userId: assignedId
          }
        });

        // Send real-time notification
        req.io.to(assignedId).emit('new-notification', notification);
      }

      res.status(201).json(task);
    } catch (error) {
      console.error(error.message);
      res.status(500).send('Server error');
    }
  }
);

// Update task
router.put(
  '/:id',
  [
    auth,
    body('title').optional().notEmpty().withMessage('Task title cannot be empty'),
    body('description').optional(),
    body('status').optional().isIn(['TODO', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED']),
    body('priority').optional().isIn(['LOW', 'MEDIUM', 'HIGH', 'URGENT']),
    body('dueDate').optional().isISO8601(),
    body('assignedId').optional().isString(),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      // Check if task exists
      const task = await req.prisma.task.findUnique({
        where: { id: req.params.id }
      });

      if (!task) {
        return res.status(404).json({ message: 'Task not found' });
      }

      // Check if user is admin, manager, task creator, or assigned to the task
      if (
        req.user.role !== 'ADMIN' && 
        req.user.role !== 'MANAGER' && 
        task.createdById !== req.user.id && 
        task.assignedId !== req.user.id
      ) {
        return res.status(403).json({ message: 'Not authorized' });
      }

      const {
        title,
        description,
        status,
        priority,
        dueDate,
        assignedId
      } = req.body;

      // Validate assigned user if provided
      if (assignedId && assignedId !== task.assignedId) {
        const assignedUser = await req.prisma.user.findFirst({
          where: {
            id: assignedId,
            companyId: req.user.companyId
          }
        });

        if (!assignedUser) {
          return res.status(400).json({ message: 'Invalid assigned user' });
        }
      }

      // Prepare update data
      const updateData = {};
      if (title !== undefined) updateData.title = title;
      if (description !== undefined) updateData.description = description;
      if (status !== undefined) updateData.status = status;
      if (priority !== undefined) updateData.priority = priority;
      if (dueDate !== undefined) updateData.dueDate = dueDate ? new Date(dueDate) : null;
      if (assignedId !== undefined) updateData.assignedId = assignedId;

      // Update task
      const updatedTask = await req.prisma.task.update({
        where: { id: req.params.id },
        data: updateData,
        include: {
          createdBy: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true
            }
          },
          assignedTo: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true
            }
          }
        }
      });

      // Send notification if assigned user changed
      if (assignedId && assignedId !== task.assignedId && assignedId !== req.user.id) {
        const notification = await req.prisma.notification.create({
          data: {
            title: 'Task Assigned',
            content: `You have been assigned to task: ${updatedTask.title}`,
            type: 'TASK_ASSIGNED',
            userId: assignedId
          }
        });

        // Send real-time notification
        req.io.to(assignedId).emit('new-notification', notification);
      }

      // Send notification if task is due soon
      if (status === 'TODO' || status === 'IN_PROGRESS') {
        const now = new Date();
        if (updatedTask.dueDate && new Date(updatedTask.dueDate) <= now) {
          const notification = await req.prisma.notification.create({
            data: {
              title: 'Task Due',
              content: `Task "${updatedTask.title}" is due now`,
              type: 'TASK_DUE',
              userId: updatedTask.assignedId || updatedTask.createdById
            }
          });

          // Send real-time notification
          req.io.to(updatedTask.assignedId || updatedTask.createdById).emit('new-notification', notification);
        }
      }

      res.json(updatedTask);
    } catch (error) {
      console.error(error.message);
      res.status(500).send('Server error');
    }
  }
);

// Delete task
router.delete('/:id', auth, async (req, res) => {
  try {
    // Check if task exists
    const task = await req.prisma.task.findUnique({
      where: { id: req.params.id }
    });

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Check if user is admin, manager, or task creator
    if (req.user.role !== 'ADMIN' && req.user.role !== 'MANAGER' && task.createdById !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Delete task
    await req.prisma.task.delete({
      where: { id: req.params.id }
    });

    res.json({ message: 'Task deleted' });
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;