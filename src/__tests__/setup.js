const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

beforeAll(async () => {
    await prisma.$connect()
})

afterAll(async () => {
    await prisma.$disconnect()
})

beforeEach(async () => {
    await prisma.post.deleteMany()
    await prisma.user.deleteMany()
})