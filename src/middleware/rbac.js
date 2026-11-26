const { PrismaClient } = require('@prisma/client')
const { hasPermission } = require('../config/permissions')

const prisma = new PrismaClient()

function requireRole(...roles) {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ error: 'Не аутентифицирован' })
        }
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                error: 'Нет прав доступа',
                required: roles,
                current: req.user.role
            })
        }
        next()
    }
}

function requirePermission(permission) {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ error: 'Не аутентифицирован' })
        }
        if (!hasPermission(req.user.role, permission)) {
            return res.status(403).json({
                error: 'Недостаточно прав',
                required: permission
            })
        }
        next()
    }
}

function requirePostOwnership({ allowRoles = [] } = {}) {
    return async (req, res, next) => {
        try {
            if (!req.user) {
                return res.status(401).json({ error: 'Не аутентифицирован' })
            }

            if (allowRoles.includes(req.user.role)) {
                return next()
            }

            const postId = parseInt(req.params.id, 10)

            if (isNaN(postId)) {
                return res.status(400).json({ error: 'Некорректный ID поста' })
            }

            const post = await prisma.post.findUnique({
                where: { id: postId },
                select: { authorId: true }
            })

            if (!post) {
                return res.status(404).json({ error: 'Пост не найден' })
            }

            if (post.authorId !== req.user.id) {
                return res.status(403).json({ error: 'Это не ваш пост' })
            }

            req.post = post
            next()
        } catch (err) {
            next(err)
        }
    }
}

function requireOwnership(model, resourceKey = 'id', ownerField = 'authorId') {
    return async (req, res, next) => {
        try {
            if (!req.user) {
                return res.status(401).json({ error: 'Не аутентифицирован' })
            }

            if (req.user.role === 'ADMIN') return next()

            const resourceId = parseInt(req.params[resourceKey], 10)
            const resource = await prisma[model].findUnique({
                where: { id: resourceId },
                select: { [ownerField]: true }
            })

            if (!resource) {
                return res.status(404).json({ error: 'Ресурс не найден' })
            }

            if (resource[ownerField] !== req.user.id) {
                return res.status(403).json({ error: 'Нет прав на этот ресурс' })
            }

            next()
        } catch (err) {
            next(err)
        }
    }
}

module.exports = { requireRole, requirePermission, requirePostOwnership, requireOwnership }