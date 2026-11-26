const prisma = require('../db')

class UserService {
    async getUsers(page = 1, limit = 10) {
        const skip = (page - 1) * limit
        const [users, total] = await Promise.all([
            prisma.user.findMany({
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' }
            }),
            prisma.user.count()
        ])

        return {
            data: users,
            meta: {
                total,
                page,
                limit,
                pages: Math.ceil(total / limit)
            }
        }
    }

    async getUserById(id) {
        const user = await prisma.user.findUnique({
            where: { id },
            include: {
                posts: ({
                    orderBy: { createdAt: 'desc' }
                })
            }
        })

        return user
    }

    async createUser(data) {
        const user = await prisma.user.create({
            data
        })
        return user
    }

    async updateUser(id, data) {
        const user = await prisma.user.update({
            where: { id },
            data
        })
        return user
    }

    async deleteUser(id) {
        await prisma.user.delete({
            where: { id }
        })
        return { message: 'Пользователь удалён' }
    }
}

module.exports = new UserService()