const { generateTokens, verifyAccessToken } = require('../../utils/jwt')

process.env.JWT_ACCESS_SECRET = '8b1a5906b48212fad165931e2ff220359051af0c23f0a678a96a2be5ab4597b8fe6fde0b15d5f6e4645771ae99cc10fb5978e3da5ed3289358f2e0353cd939e3'
process.env.JWT_REFRESH_SECRET = '0ee2d032870bd9276c1477757539a610f14454e905c25285fedf63f8ccad33baa6ba3e96516e20dbc31035c8403cd0126148defda96aca2b4c8a4d8d505fabdb'

describe('JWT утилиты', () => {
    const payload = { id: 1, email: 'test@example.com', role: 'USER' }

    it('генерирует access и refresh токены', () => {
        const { accessToken, refreshToken } = generateTokens(payload)
        expect(accessToken).toBeDefined()
        expect(refreshToken).toBeDefined()
        expect(typeof accessToken).toBe('string')
    })

    it('верифицирует корректный access token', () => {
        const { accessToken } = generateTokens(payload)
        const decoded = verifyAccessToken(accessToken)
        expect(decoded.id).toBe(payload.id)
        expect(decoded.email).toBe(payload.email)
        expect(decoded.role).toBe(payload.role)
    })

    it('выбрасывает ошибку при невалидном токене', () => {
        expect(() => verifyAccessToken('invalid.token.here')).toThrow()
    })
})