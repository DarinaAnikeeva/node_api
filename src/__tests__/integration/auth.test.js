const request = require('supertest')
const app = require('../../app')

describe('POST /auth/register', () => {
    it('создаёт пользователя и возвращает токен', async () => {
        const res = await request(app)
            .post('/auth/register')
            .send({
                name: 'Alice',
                email: 'alice@example.com',
                password: 'password123'
            })

        expect(res.status).toBe(201)
        expect(res.body.user).toBeDefined()
        expect(res.body.user.email).toBe('alice@example.com')
        expect(res.body.user.password).toBeUndefined()
        expect(res.body.accessToken).toBeDefined()
    })

    it('возвращает 409 при дублирующемся email', async () => {
        await request(app)
            .post('/auth/register')
            .send({ name: 'Alice', email: 'alice@example.com', password: 'password123' })

        const res = await request(app)
            .post('/auth/register')
            .send({ name: 'Alice2', email: 'alice@example.com', password: 'password456' })

        expect(res.status).toBe(409)
        expect(res.body.error).toBeDefined()
    })

    it('возвращает 400 при отсутствии обязательных полей', async () => {
        const res = await request(app)
            .post('/auth/register')
            .send({ name: 'Alice' })

        expect(res.status).toBe(400)
    })
})

describe('POST /auth/login', () => {
    beforeEach(async () => {
        await request(app)
            .post('/auth/register')
            .send({ name: 'Bob', email: 'bob@example.com', password: 'password123' })
    })

    it('возвращает токен при корректных данных', async () => {
        const res = await request(app)
            .post('/auth/login')
            .send({ email: 'bob@example.com', password: 'password123' })

        expect(res.status).toBe(200)
        expect(res.body.accessToken).toBeDefined()
        expect(res.body.user.email).toBe('bob@example.com')
    })

    it('возвращает 401 при неверном пароле', async () => {
        const res = await request(app)
            .post('/auth/login')
            .send({ email: 'bob@example.com', password: 'wrongpassword' })

        expect(res.status).toBe(401)
    })

    it('возвращает 401 при несуществующем email', async () => {
        const res = await request(app)
            .post('/auth/login')
            .send({ email: 'nobody@example.com', password: 'password123' })

        expect(res.status).toBe(401)
    })
})
