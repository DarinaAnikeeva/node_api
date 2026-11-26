const { Router } = require('express')
const { PrismaClient } = require('@prisma/client')
const { authenticate } = require('../middleware/auth')
const { requireRole } = require('../middleware/rbac')
const { ROLES, getRolePermissions } = require('../config/permissions')

const router = Router()
const prisma = new PrismaClient()

router.use(authenticate)
router.use(requireRole(ROLES.ADMIN))

router.get('/users', async (req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      select: { id: true, name: true, email: true, role: true, createdAt: true }
    })
    res.json(users)
  } catch (err) {
    next(err)
  }
})

router.patch('/users/:id/role', async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10)
    const { role } = req.body

    if (!Object.values(ROLES).includes(role)) {
      return res.status(400).json({ error: 'Недопустимая роль' })
    }

    if (id === req.user.id) {
      return res.status(400).json({ error: 'Нельзя изменить собственную роль' })
    }

    const user = await prisma.user.update({
      where: { id },
      data: { role },
      select: { id: true, name: true, email: true, role: true }
    })
    res.json(user)
  } catch (err) {
    next(err)
  }
})

router.delete('/users/:id', async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10)

    if (id === req.user.id) {
      return res.status(400).json({ error: 'Нельзя удалить собственный аккаунт' })
    }

    await prisma.user.delete({ where: { id } })
    res.status(204).send()
  } catch (err) {
    next(err)
  }
})

router.get('/roles', (req, res) => {
  const rolesInfo = Object.values(ROLES).map(role => ({
    role,
    permissions: getRolePermissions(role)
  }))
  res.json(rolesInfo)
})

module.exports = router