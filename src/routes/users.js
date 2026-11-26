const { Router } = require('express')
const router = Router()
const userService = require('../service/users')
const { authenticate } = require('../middleware/auth')
const { requirePermission } = require('../middleware/rbac')

router.get('/',
    authenticate,
    requirePermission('read:users'),
    async (req, res, next) => {
        try {
            const page = parseInt(req.query.page, 10) || 1
            const limit = parseInt(req.query.limit, 10) || 10
            const result = await userService.getUsers(page, limit)
            res.json(result)
        } catch (err) {
            next(err)
        }
    })

router.get('/:id', async (req, res, next) => {
    try {
        const id = parseInt(req.params.id, 10)
        const user = await userService.getUserById(id)
        if (!user) {
            return res.status(404).json({ error: 'Пользователь не найден' })
        }
        res.json(user)
    } catch (err) {
        next(err)
    }
})

router.post('/', async (req, res, next) => {
    try {
        const user = await userService.createUser(req.body)
        res.status(201).json(user)
    } catch (err) {
        next(err)
    }
})

router.patch('/:id', async (req, res, next) => {
    try {
        const id = parseInt(req.params.id, 10)
        const user = await userService.updateUser(id, req.body)
        res.json(user)
    } catch (err) {
        next(err)
    }
})

router.delete('/:id', async (req, res, next) => {
    try {
        const id = parseInt(req.params.id, 10)
        const result = await userService.deleteUser(id)
        res.json(result)
    } catch (err) {
        next(err)
    }
})

module.exports = router