const prisma = require('../db')

class PostService {
    async getPosts({ page = 1, limit = 10, search, published, authorId } = {}) {
        const skip = (page - 1) * limit

        const where = {}

        if (search) {
            where.title = {
                contains: search,
                mode: 'insensitive'
            }
        }

        if (published !== undefined) {
            where.published = published === 'true'
        }

        if (authorId) {
            where.authorId = parseInt(authorId, 10)
        }

        const [posts, total] = await Promise.all([
            prisma.post.findMany({
                where,
                skip,
                take: limit,
                orderBy: { createdAt: 'desc' },
                include: {
                    author: true,
                    tags: true
                }
            }),
            prisma.post.count({ where })
        ])

        return {
            data: posts,
            meta: {
                total,
                page,
                limit,
                pages: Math.ceil(total / limit)
            }
        }
    }

    async getPostById(id) {
        const post = await prisma.post.findUnique({
            where: { id },
            include: {
                author: true,
                tags: true
            }
        })
        return post
    }

    async createPost(data) {
        const { title, content, published, authorId, tags = [] } = data

        const post = await prisma.post.create({
            data: {
                title,
                content,
                published: published ?? false,
                authorId,
                tags: {
                    connectOrCreate: tags.map(tag => ({
                        where: { name: tag },
                        create: { name: tag }
                    }))
                }
            },
            include: {
                author: true,
                tags: true
            }
        })

        return post
    }

    async updatePost(id, data) {
        const { title, content, published, tags } = data

        const updateData = {}
        if (title !== undefined) updateData.title = title
        if (content !== undefined) updateData.content = content
        if (published !== undefined) updateData.published = published

        if (tags) {
            updateData.tags = {
                set: [],
                connectOrCreate: tags.map(tag => ({
                    where: { name: tag },
                    create: { name: tag }
                }))
            }
        }

        const post = await prisma.post.update({
            where: { id },
            data: updateData,
            include: {
                author: true,
                tags: true
            }
        })

        return post
    }

    async deletePost(id) {
        await prisma.post.delete({
            where: { id }
        })
        return { message: 'Пост удалён' }
    }
}

module.exports = new PostService()