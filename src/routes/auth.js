const { Router } = require('express')
const bcrypt = require('bcryptjs')
const { PrismaClient } = require('@prisma/client')
const { generateTokens, verifyRefreshToken } = require('../utils/jwt')
const { authenticate } = require('../middleware/auth')
const rateLimit = require('express-rate-limit')


const router = Router()
const prisma = new PrismaClient()

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    skipSuccessfulRequests: true,
    message: { error: 'Слишком много попыток входа' }
})


router.post('/register', authLimiter, async (req, res, next) => {
    try {
        const { name, email, password } = req.body

        if (!name || !email || !password) {
            return res.status(400).json({ error: 'Все поля обязательны' })
        }

        if (password.length < 8) {
            return res.status(400).json({ error: 'Пароль минимум 8 символов' })
        }

        const existing = await prisma.user.findUnique({ where: { email } })
        if (existing) {
            return res.status(409).json({ error: 'Пользователь с таким email уже существует' })
        }

        const hashedPassword = await bcrypt.hash(password, 12)

        const user = await prisma.user.create({
            data: { name, email, password: hashedPassword },
            select: { id: true, name: true, email: true, role: true, createdAt: true }
        })

        const tokens = generateTokens({ id: user.id, email: user.email, role: user.role })

        res.cookie('refreshToken', tokens.refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000
        })

        res.status(201).json({
            user,
            accessToken: tokens.accessToken
        })
    } catch (err) {
        next(err)
    }
})

router.post('/login', authLimiter, async (req, res, next) => {
    try {
        const { email, password } = req.body

        if (!email || !password) {
            return res.status(400).json({ error: 'Email и пароль обязательны' })
        }

        const user = await prisma.user.findUnique({ where: { email } })
        if (!user) {
            return res.status(401).json({ error: 'Неверные учётные данные' })
        }

        const isValid = await bcrypt.compare(password, user.password)
        if (!isValid) {
            return res.status(401).json({ error: 'Неверные учётные данные' })
        }

        const payload = { id: user.id, email: user.email, role: user.role }
        const tokens = generateTokens(payload)

        res.cookie('refreshToken', tokens.refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000
        })

        res.json({
            user: { id: user.id, name: user.name, email: user.email, role: user.role },
            accessToken: tokens.accessToken
        })
    } catch (err) {
        next(err)
    }
})

router.post('/refresh', async (req, res, next) => {
    try {
        const refreshToken = req.cookies.refreshToken

        if (!refreshToken) {
            return res.status(401).json({ error: 'Refresh token не предоставлен' })
        }

        const payload = verifyRefreshToken(refreshToken)

        const user = await prisma.user.findUnique({ where: { id: payload.id } })
        if (!user) {
            return res.status(401).json({ error: 'Пользователь не найден' })
        }

        const newPayload = { id: user.id, email: user.email, role: user.role }
        const tokens = generateTokens(newPayload)

        res.cookie('refreshToken', tokens.refreshToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000
        })

        res.json({ accessToken: tokens.accessToken })
    } catch (err) {
        if (err.name === 'TokenExpiredError') {
            return res.status(401).json({ error: 'Refresh token истёк, войдите снова' })
        }
        next(err)
    }
})

router.post('/logout', (req, res) => {
    res.clearCookie('refreshToken')
    res.json({ message: 'Выход выполнен' })
})

router.get('/me', authenticate, async (req, res, next) => {
    try {
        const user = await prisma.user.findUnique({
            where: { id: req.user.id },
            select: { id: true, name: true, email: true, role: true, createdAt: true }
        })
        res.json(user)
    } catch (err) {
        next(err)
    }
})

module.exports = router
