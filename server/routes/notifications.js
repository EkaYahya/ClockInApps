const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');

// Get all notifications for the current user
router.get('/', auth, async (req, res) => {
  try {
    const { unreadOnly } = req.query;
    
    let whereClause = {
      userId: req.user.id
    };

    if (unreadOnly === 'true') {
      whereClause.isRead = false;
    }

    const notifications = await req.prisma.notification.findMany({
      where: whereClause,
      orderBy: {
        createdAt: 'desc'
      }
    });

    res.json(notifications);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

// Get notification by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const notification = await req.prisma.notification.findUnique({
      where: { id: req.params.id }
    });

    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    // Check if notification belongs to the current user
    if (notification.userId !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    res.json(notification);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

// Mark notification as read
router.put('/:id/read', auth, async (req, res) => {
  try {
    // Check if notification exists
    const notification = await req.prisma.notification.findUnique({
      where: { id: req.params.id }
    });

    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    // Check if notification belongs to the current user
    if (notification.userId !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Update notification
    const updatedNotification = await req.prisma.notification.update({
      where: { id: req.params.id },
      data: { isRead: true }
    });

    res.json(updatedNotification);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

// Mark all notifications as read
router.put('/read-all', auth, async (req, res) => {
  try {
    // Update all unread notifications for the user
    const result = await req.prisma.notification.updateMany({
      where: {
        userId: req.user.id,
        isRead: false
      },
      data: { isRead: true }
    });

    res.json({ message: `${result.count} notifications marked as read` });
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

// Create notification (admin/manager only)
router.post(
  '/',
  auth,
  async (req, res) => {
    try {
      // Check if user is admin or manager
      if (req.user.role !== 'ADMIN' && req.user.role !== 'MANAGER') {
        return res.status(403).json({ message: 'Not authorized' });
      }

      const { title, content, type, userIds } = req.body;

      // Validate required fields
      if (!title || !content || !type || !userIds || !Array.isArray(userIds)) {
        return res.status(400).json({ message: 'Invalid request data' });
      }

      // Validate notification type
      const validTypes = ['SHIFT_ASSIGNED', 'SHIFT_REMINDER', 'TASK_ASSIGNED', 'TASK_DUE', 'MESSAGE', 'ANNOUNCEMENT'];
      if (!validTypes.includes(type)) {
        return res.status(400).json({ message: 'Invalid notification type' });
      }

      // Validate users
      const users = await req.prisma.user.findMany({
        where: {
          id: { in: userIds },
          companyId: req.user.companyId
        }
      });

      if (users.length !== userIds.length) {
        return res.status(400).json({ message: 'One or more users are invalid' });
      }

      // Create notifications
      const notifications = await req.prisma.notification.createMany({
        data: userIds.map(userId => ({
          title,
          content,
          type,
          userId
        }))
      });

      // Send real-time notifications
      userIds.forEach(userId => {
        req.io.to(userId).emit('new-notification', {
          title,
          content,
          type,
          userId
        });
      });

      res.status(201).json({ 
        message: `${notifications.count} notifications created`,
        count: notifications.count
      });
    } catch (error) {
      console.error(error.message);
      res.status(500).send('Server error');
    }
  }
);

// Delete notification
router.delete('/:id', auth, async (req, res) => {
  try {
    // Check if notification exists
    const notification = await req.prisma.notification.findUnique({
      where: { id: req.params.id }
    });

    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    // Check if notification belongs to the current user
    if (notification.userId !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Delete notification
    await req.prisma.notification.delete({
      where: { id: req.params.id }
    });

    res.json({ message: 'Notification deleted' });
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

// Delete all notifications for the current user
router.delete('/', auth, async (req, res) => {
  try {
    // Delete all notifications for the user
    const result = await req.prisma.notification.deleteMany({
      where: {
        userId: req.user.id
      }
    });

    res.json({ message: `${result.count} notifications deleted` });
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

// Delete all read notifications for the current user
router.delete('/read', auth, async (req, res) => {
  try {
    // Delete all read notifications for the user
    const result = await req.prisma.notification.deleteMany({
      where: {
        userId: req.user.id,
        isRead: true
      }
    });

    res.json({ message: `${result.count} read notifications deleted` });
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;