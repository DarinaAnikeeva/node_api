const { Router } = require('express')
const router = Router()
const postService = require('../service/posts')
const { validateBody } = require('../middleware/validate')
const { authenticate } = require('../middleware/auth')
const { requirePermission, requirePostOwnership } = require('../middleware/rbac')
const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

router.get('/', async (req, res, next) => {
  try {
    const { page, limit, search, published, authorId } = req.query
    const result = await postService.getPosts({
      page: parseInt(page, 10) || 1,
      limit: parseInt(limit, 10) || 10,
      search,
      published,
      authorId
    })
    res.json(result)
  } catch (err) {
    next(err)
  }
})

router.get('/:id', async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10)
    const post = await postService.getPostById(id)
    if (!post) {
      return res.status(404).json({ error: 'Пост не найден' })
    }
    res.json(post)
  } catch (err) {
    next(err)
  }
})

router.post('/',
  authenticate,
  requirePermission('create:posts'),
  validateBody(),
  async (req, res, next) => {
    try {
      const postData = {
        ...req.body,
        authorId: req.user.id
      };

      const post = await postService.createPost(postData);
      res.status(201).json(post);
    } catch (err) {
      next(err);
    }
  }
)

router.patch('/:id',
  authenticate,
  requirePostOwnership({ allowRoles: ['MODERATOR', 'ADMIN'] }),
  async (req, res, next) => {
    try {
      const id = parseInt(req.params.id, 10)
      const post = await postService.updatePost(id, req.body)
      res.json(post)
    } catch (err) {
      next(err)
    }
  })

router.patch('/:id/publish',
  authenticate,
  requirePermission('publish:posts'),
  async (req, res, next) => {
    try {
      const id = parseInt(req.params.id, 10)
      const post = await prisma.post.update({
        where: { id },
        data: { published: true }
      })
      res.json(post)
    } catch (err) {
      next(err)
    }
  }
)

router.delete('/:id',
  authenticate,
  requirePostOwnership({ allowRoles: ['MODERATOR', 'ADMIN'] }),
  async (req, res, next) => {
    try {
      const id = parseInt(req.params.id, 10);
      await postService.deletePost(id);

      res.status(204).send();
    } catch (err) {
      next(err);
    }
  }
)

module.exports = router