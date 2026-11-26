const { Router } = require('express')
const router = Router()
const postService = require('../service/posts')
const { validateBody } = require('../middleware/validate')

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

router.post('/', validateBody(), async (req, res, next) => {
  try {
    const post = await postService.createPost(req.body)
    res.status(201).json(post)
  } catch (err) {
    next(err)
  }
})

router.patch('/:id', async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10)
    const post = await postService.updatePost(id, req.body)
    res.json(post)
  } catch (err) {
    next(err)
  }
})

router.delete('/:id', async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10)
    const result = await postService.deletePost(id)
    res.json(result)
  } catch (err) {
    next(err)
  }
})

module.exports = router