const express = require('express');
const { body, validationResult } = require('express-validator');
const router = express.Router();
const auth = require('../middleware/auth');

// Get all knowledge posts
router.get('/', auth, async (req, res) => {
  try {
    const { category, search } = req.query;
    
    let whereClause = {};

    // Filter by category
    if (category) {
      whereClause.category = category;
    }

    // Search in title and content
    if (search) {
      whereClause.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { content: { contains: search, mode: 'insensitive' } }
      ];
    }

    const knowledgePosts = await req.prisma.knowledgePost.findMany({
      where: whereClause,
      include: {
        author: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true
          }
        }
      },
      orderBy: {
        updatedAt: 'desc'
      }
    });

    res.json(knowledgePosts);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

// Get knowledge post by ID
router.get('/:id', auth, async (req, res) => {
  try {
    const knowledgePost = await req.prisma.knowledgePost.findUnique({
      where: { id: req.params.id },
      include: {
        author: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true
          }
        }
      }
    });

    if (!knowledgePost) {
      return res.status(404).json({ message: 'Knowledge post not found' });
    }

    res.json(knowledgePost);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

// Create knowledge post
router.post(
  '/',
  [
    auth,
    body('title').notEmpty().withMessage('Title is required'),
    body('content').notEmpty().withMessage('Content is required'),
    body('category').optional().isString(),
    body('tags').optional().isArray(),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { title, content, category, tags = [] } = req.body;

      // Create knowledge post
      const knowledgePost = await req.prisma.knowledgePost.create({
        data: {
          title,
          content,
          category,
          tags,
          authorId: req.user.id
        },
        include: {
          author: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true
            }
          }
        }
      });

      // Send notification to all users about new knowledge post
      const users = await req.prisma.user.findMany({
        where: {
          companyId: req.user.companyId,
          id: { not: req.user.id }
        }
      });

      if (users.length > 0) {
        const notifications = users.map(user => ({
          title: 'New Knowledge Post',
          content: `A new knowledge post has been added: ${title}`,
          type: 'ANNOUNCEMENT',
          userId: user.id
        }));

        await req.prisma.notification.createMany({
          data: notifications
        });

        // Send real-time notifications
        notifications.forEach(notification => {
          req.io.to(notification.userId).emit('new-notification', notification);
        });
      }

      res.status(201).json(knowledgePost);
    } catch (error) {
      console.error(error.message);
      res.status(500).send('Server error');
    }
  }
);

// Update knowledge post
router.put(
  '/:id',
  [
    auth,
    body('title').optional().notEmpty().withMessage('Title cannot be empty'),
    body('content').optional().notEmpty().withMessage('Content cannot be empty'),
    body('category').optional().isString(),
    body('tags').optional().isArray(),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      // Check if knowledge post exists
      const knowledgePost = await req.prisma.knowledgePost.findUnique({
        where: { id: req.params.id }
      });

      if (!knowledgePost) {
        return res.status(404).json({ message: 'Knowledge post not found' });
      }

      // Check if user is admin, manager, or the author of the post
      if (
        req.user.role !== 'ADMIN' && 
        req.user.role !== 'MANAGER' && 
        knowledgePost.authorId !== req.user.id
      ) {
        return res.status(403).json({ message: 'Not authorized' });
      }

      const { title, content, category, tags } = req.body;

      // Prepare update data
      const updateData = {};
      if (title !== undefined) updateData.title = title;
      if (content !== undefined) updateData.content = content;
      if (category !== undefined) updateData.category = category;
      if (tags !== undefined) updateData.tags = tags;

      // Update knowledge post
      const updatedKnowledgePost = await req.prisma.knowledgePost.update({
        where: { id: req.params.id },
        data: updateData,
        include: {
          author: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true
            }
          }
        }
      });

      res.json(updatedKnowledgePost);
    } catch (error) {
      console.error(error.message);
      res.status(500).send('Server error');
    }
  }
);

// Delete knowledge post
router.delete('/:id', auth, async (req, res) => {
  try {
    // Check if knowledge post exists
    const knowledgePost = await req.prisma.knowledgePost.findUnique({
      where: { id: req.params.id }
    });

    if (!knowledgePost) {
      return res.status(404).json({ message: 'Knowledge post not found' });
    }

    // Check if user is admin, manager, or the author of the post
    if (
      req.user.role !== 'ADMIN' && 
      req.user.role !== 'MANAGER' && 
      knowledgePost.authorId !== req.user.id
    ) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    // Delete knowledge post
    await req.prisma.knowledgePost.delete({
      where: { id: req.params.id }
    });

    res.json({ message: 'Knowledge post deleted' });
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

// Get all categories
router.get('/categories/list', auth, async (req, res) => {
  try {
    // Get all unique categories
    const categories = await req.prisma.knowledgePost.findMany({
      select: {
        category: true
      },
      distinct: ['category']
    });

    // Filter out null values and extract categories
    const categoryList = categories
      .filter(item => item.category !== null)
      .map(item => item.category);

    res.json(categoryList);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

// Get all tags
router.get('/tags/list', auth, async (req, res) => {
  try {
    // Get all knowledge posts with tags
    const posts = await req.prisma.knowledgePost.findMany({
      select: {
        tags: true
      },
      where: {
        tags: {
          not: []
        }
      }
    });

    // Extract all tags and remove duplicates
    const allTags = posts.reduce((tags, post) => {
      return [...tags, ...post.tags];
    }, []);

    const uniqueTags = [...new Set(allTags)];

    res.json(uniqueTags);
  } catch (error) {
    console.error(error.message);
    res.status(500).send('Server error');
  }
});

module.exports = router;