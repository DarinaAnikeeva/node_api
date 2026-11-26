const request = require('supertest')
const app = require('../../app')

describe('Posts API', () => {
    let accessToken
    let userId

    beforeEach(async () => {
        const res = await request(app)
            .post('/auth/register')
            .send({ name: 'Author', email: 'author@example.com', password: 'password123' })

        accessToken = res.body.accessToken
        userId = res.body.user.id
    })

    describe('GET /api/posts', () => {
        it('возвращает список опубликованных постов', async () => {
            const res = await request(app).get('/api/posts')
            expect(res.status).toBe(200)
            expect(res.body.data).toBeInstanceOf(Array)
            expect(res.body.meta).toBeDefined()
        })

        it('работает без аутентификации', async () => {
            const res = await request(app).get('/api/posts')
            expect(res.status).toBe(200)
        })
    })

    describe('POST /api/posts', () => {
        it('создаёт пост для аутентифицированного пользователя', async () => {
            const res = await request(app)
                .post('/api/posts')
                .set('Authorization', `Bearer ${accessToken}`)
                .send({ title: 'Тестовый пост', content: 'Содержимое поста' })

            expect(res.status).toBe(201)
            expect(res.body.title).toBe('Тестовый пост')
            expect(res.body.authorId).toBe(userId)
        })

        it('возвращает 401 без токена', async () => {
            const res = await request(app)
                .post('/api/posts')
                .send({ title: 'Тестовый пост' })

            expect(res.status).toBe(401)
        })

        it('возвращает 400 при отсутствии title', async () => {
            const res = await request(app)
                .post('/api/posts')
                .set('Authorization', `Bearer ${accessToken}`)
                .send({ content: 'Без заголовка' })

            expect(res.status).toBe(400)
        })
    })

    describe('DELETE /api/posts/:id', () => {
        it('владелец может удалить свой пост', async () => {
            const createRes = await request(app)
                .post('/api/posts')
                .set('Authorization', `Bearer ${accessToken}`)
                .send({ title: 'Пост для удаления' })

            expect(createRes.status).toBe(201)
            expect(createRes.body).toHaveProperty('id')

            const deleteRes = await request(app)
                .delete(`/api/posts/${createRes.body.id}`)
                .set('Authorization', `Bearer ${accessToken}`)

            expect(deleteRes.status).toBe(204)
        })

        it('другой пользователь не может удалить чужой пост', async () => {
            const createRes = await request(app)
                .post('/api/posts')
                .set('Authorization', `Bearer ${accessToken}`)
                .send({ title: 'Чужой пост' })

            expect(createRes.status).toBe(201)

            const otherRes = await request(app)
                .post('/auth/register')
                .send({ name: 'Other', email: 'other@example.com', password: 'password123' })

            expect(otherRes.status).toBe(201)

            const deleteRes = await request(app)
                .delete(`/api/posts/${createRes.body.id}`)
                .set('Authorization', `Bearer ${otherRes.body.accessToken}`)

            expect(deleteRes.status).toBe(403)
        })
    })
})