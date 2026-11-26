const { PrismaClient } = require('@prisma/client')

jest.mock('@prisma/client', () => {
  const mockPrisma = {
    post: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      count: jest.fn()
    }
  }
  return { PrismaClient: jest.fn(() => mockPrisma) }
})

const prisma = new PrismaClient()

async function getPosts({ page = 1, limit = 10 } = {}) {
  const [posts, total] = await Promise.all([
    prisma.post.findMany({
      where: { published: true },
      skip: (page - 1) * limit,
      take: limit
    }),
    prisma.post.count({ where: { published: true } })
  ])
  return { data: posts, meta: { total, page, limit } }
}

describe('getPosts сервис', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('возвращает посты с метаданными пагинации', async () => {
    const mockPosts = [
      { id: 1, title: 'Пост 1', published: true },
      { id: 2, title: 'Пост 2', published: true }
    ]

    prisma.post.findMany.mockResolvedValue(mockPosts)
    prisma.post.count.mockResolvedValue(2)

    const result = await getPosts({ page: 1, limit: 10 })

    expect(result.data).toEqual(mockPosts)
    expect(result.meta.total).toBe(2)
    expect(result.meta.page).toBe(1)
    expect(prisma.post.findMany).toHaveBeenCalledTimes(1)
  })

  it('корректно вычисляет skip для страницы 2', async () => {
    prisma.post.findMany.mockResolvedValue([])
    prisma.post.count.mockResolvedValue(0)

    await getPosts({ page: 2, limit: 5 })

    expect(prisma.post.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ skip: 5, take: 5 })
    )
  })
})