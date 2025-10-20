const express = require('express');
const { body, validationResult } = require('express-validator');
const router = express.Router();
const auth = require('../middleware/auth');

// Get all chats for the current user
router.get('/', auth, async (req, res) => {
  try {
    const chats = await req.prisma.chat.findMany({
      where: {
        participants: {
          some: {
            id: req.user.id
          }
        }
      },
      include: {
        participants: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            avatar: true
          }
        },
        messages: {
          take: 1,
          orderBy: {
            createdAt: 'desc'
          },
          include: {
            author: {
              select: {
                id: true,
                firstName: true,
                lastName: true
              }
            }
          }
        },
        _count: {
          select: {
            messages: true
          }
        }
      },
      orderBy: {
        updatedAt: 'desc'
      }
    });

    res.json(chats);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

// Get chat by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const chat = await req.prisma.chat.findUnique({
      where: { id: req.params.id },
      include: {
        participants: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            avatar: true
          }
        },
        messages: {
          orderBy: {
            createdAt: 'asc'
          },
          include: {
            author: {
              select: {
                id: true,
                firstName: true,
                lastName: true
              }
            }
          }
        }
      }
    });

    if (!chat) {
      return res.status(404).json({ message: 'Chat not found' });
    }

    // Check if user is a participant in the chat
    const isParticipant = chat.participants.some(participant => participant.id === req.user.id);
    if (!isParticipant) {
      return res.status(403).json({ message: 'Not authorized to access this chat' });
    }

    res.json(chat);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

// Create a new chat
router.post(
  '/',
  [
    auth,
    body('name').optional().isString(),
    body('participantIds').isArray({ min: 1 }).withMessage('At least one participant is required'),
    body('isPrivate').optional().isBoolean(),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { name, participantIds, isPrivate = false } = req.body;

      // Validate participants
      const participants = await req.prisma.user.findMany({
        where: {
          id: { in: participantIds },
          companyId: req.user.companyId
        }
      });

      if (participants.length !== participantIds.length) {
        return res.status(400).json({ message: 'One or more participants are invalid' });
      }

      // Check if creator is included in participants
      if (!participantIds.includes(req.user.id)) {
        participantIds.push(req.user.id);
      }

      // For private chats, check if a chat already exists between these participants
      if (isPrivate && participantIds.length === 2) {
        const existingChat = await req.prisma.chat.findFirst({
          where: {
            isPrivate: true,
            participants: {
              every: {
                id: { in: participantIds }
              }
            }
          },
          include: {
            participants: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                email: true,
                avatar: true
              }
            }
          }
        });

        if (existingChat) {
          return res.json(existingChat);
        }
      }

      // Create chat
      const chat = await req.prisma.chat.create({
        data: {
          name,
          isPrivate,
          participants: {
            connect: participantIds.map(id => ({ id }))
          }
        },
        include: {
          participants: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
              avatar: true
            }
          }
        }
      });

      // Notify all participants about the new chat
      participantIds.forEach(participantId => {
        if (participantId !== req.user.id) {
          req.io.to(participantId).emit('new-chat', {
            chat,
            message: 'You have been added to a new chat'
          });
        }
      });

      res.status(201).json(chat);
    } catch (error) {
      console.error(error.message);
      res.status(500).send('Server error');
    }
  }
);

// Send a message
router.post(
  '/:id/messages',
  [
    auth,
    body('content').notEmpty().withMessage('Message content is required'),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { content } = req.body;

      // Check if chat exists
      const chat = await req.prisma.chat.findUnique({
        where: { id: req.params.id },
        include: {
          participants: {
            select: {
              id: true
            }
          }
        }
      });

      if (!chat) {
        return res.status(404).json({ message: 'Chat not found' });
      }

      // Check if user is a participant in the chat
      const isParticipant = chat.participants.some(participant => participant.id === req.user.id);
      if (!isParticipant) {
        return res.status(403).json({ message: 'Not authorized to send messages in this chat' });
      }

      // Create message
      const message = await req.prisma.message.create({
        data: {
          content,
          chatId: req.params.id,
          authorId: req.user.id
        },
        include: {
          author: {
            select: {
              id: true,
              firstName: true,
              lastName: true
            }
          }
        }
      });

      // Update chat's updatedAt timestamp
      await req.prisma.chat.update({
        where: { id: req.params.id },
        data: { updatedAt: new Date() }
      });

      // Send real-time message to all participants
      req.io.to(req.params.id).emit('new-message', message);

      // Send notifications to participants (except the sender)
      chat.participants.forEach(participant => {
        if (participant.id !== req.user.id) {
          req.io.to(participant.id).emit('new-notification', {
            title: 'New Message',
            content: `New message in ${chat.name || 'a chat'}`,
            type: 'MESSAGE',
            chatId: req.params.id
          });
        }
      });

      res.status(201).json(message);
    } catch (error) {
      console.error(error.message);
      res.status(500).send('Server error');
    }
  }
);

// Add participant to chat
router.post(
  '/:id/participants',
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

      // Check if chat exists
      const chat = await req.prisma.chat.findUnique({
        where: { id: req.params.id },
        include: {
          participants: {
            select: {
              id: true
            }
          }
        }
      });

      if (!chat) {
        return res.status(404).json({ message: 'Chat not found' });
      }

      // Check if user is a participant in the chat
      const isParticipant = chat.participants.some(participant => participant.id === req.user.id);
      if (!isParticipant) {
        return res.status(403).json({ message: 'Not authorized to modify this chat' });
      }

      // Check if user to add exists
      const user = await req.prisma.user.findFirst({
        where: {
          id: userId,
          companyId: req.user.companyId
        }
      });

      if (!user) {
        return res.status(400).json({ message: 'User not found' });
      }

      // Check if user is already a participant
      const alreadyParticipant = chat.participants.some(participant => participant.id === userId);
      if (alreadyParticipant) {
        return res.status(400).json({ message: 'User is already a participant' });
      }

      // Add participant to chat
      await req.prisma.chat.update({
        where: { id: req.params.id },
        data: {
          participants: {
            connect: { id: userId }
          }
        }
      });

      // Notify the new participant
      req.io.to(userId).emit('added-to-chat', {
        chatId: req.params.id,
        message: 'You have been added to a chat'
      });

      res.json({ message: 'Participant added successfully' });
    } catch (error) {
      console.error(error.message);
      res.status(500).send('Server error');
    }
  }
);

// Remove participant from chat
router.delete('/:id/participants/:userId', auth, async (req, res) => {
  try {
    // Check if chat exists
    const chat = await req.prisma.chat.findUnique({
      where: { id: req.params.id },
      include: {
        participants: {
          select: {
            id: true
          }
        }
      }
    });

    if (!chat) {
      return res.status(404).json({ message: 'Chat not found' });
    }

    // Check if user is a participant in the chat or is removing themselves
    const isParticipant = chat.participants.some(participant => participant.id === req.user.id);
    const isSelf = req.user.id === req.params.userId;
    
    if (!isParticipant && !isSelf) {
      return res.status(403).json({ message: 'Not authorized to modify this chat' });
    }

    // Check if user to remove is a participant
    const participantToRemove = chat.participants.some(participant => participant.id === req.params.userId);
    if (!participantToRemove) {
      return res.status(404).json({ message: 'User is not a participant in this chat' });
    }

    // Remove participant from chat
    await req.prisma.chat.update({
      where: { id: req.params.id },
      data: {
        participants: {
          disconnect: { id: req.params.userId }
        }
      }
    });

    // Notify the removed participant
    req.io.to(req.params.userId).emit('removed-from-chat', {
      chatId: req.params.id,
      message: 'You have been removed from a chat'
    });

    res.json({ message: 'Participant removed successfully' });
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

// Delete chat (admin/manager only or if user is the only participant)
router.delete('/:id', auth, async (req, res) => {
  try {
    // Check if chat exists
    const chat = await req.prisma.chat.findUnique({
      where: { id: req.params.id },
      include: {
        participants: {
          select: {
            id: true
          }
        }
      }
    });

    if (!chat) {
      return res.status(404).json({ message: 'Chat not found' });
    }

    // Check if user is admin/manager or is the only participant
    const isAuthorized = 
      req.user.role === 'ADMIN' || 
      req.user.role === 'MANAGER' || 
      (chat.participants.length === 1 && chat.participants[0].id === req.user.id);

    if (!isAuthorized) {
      return res.status(403).json({ message: 'Not authorized to delete this chat' });
    }

    // Delete chat
    await req.prisma.chat.delete({
      where: { id: req.params.id }
    });

    res.json({ message: 'Chat deleted successfully' });
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;