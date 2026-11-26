const Joi = require('joi')

const userSchema = Joi.object({
    name: Joi.string().trim().min(2).max(50).required(),
    email: Joi.string().trim().email().required(),
    age: Joi.number().min(0).max(150).required()
})

describe('Валидация пользователя', () => {
    describe('Корректные данные', () => {
        it('проходит валидацию с верными данными', () => {
            const { error } = userSchema.validate({
                name: 'Alice',
                email: 'alice@example.com',
                age: 25
            })
            expect(error).toBeUndefined()
        })

        it('возвращает очищенные данные', () => {
            const { value } = userSchema.validate({
                name: '  Alice  ',
                email: 'alice@example.com',
                age: 25
            })
            expect(value.name).toBe('Alice')
        })
    })

    describe('Некорректные данные', () => {
        it('возвращает ошибку при коротком имени', () => {
            const { error } = userSchema.validate({
                name: 'A',
                email: 'alice@example.com',
                age: 25
            })
            expect(error).toBeDefined()
            expect(error.details[0].path).toContain('name')
        })

        it('возвращает ошибку при некорректном email', () => {
            const { error } = userSchema.validate({
                name: 'Alice',
                email: 'not-email',
                age: 25
            })
            expect(error).toBeDefined()
        })

        it('возвращает ошибку при отрицательном возрасте', () => {
            const { error } = userSchema.validate({
                name: 'Alice',
                email: 'alice@example.com',
                age: -5
            })
            expect(error).toBeDefined()
        })
    })
})
