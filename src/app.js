const express = require('express')
const cors = require('cors')
const helmet = require('helmet')
const cookieParser = require('cookie-parser')
const authRouter = require('./routes/auth')
const postsRouter = require('./routes/posts')
const usersRouter = require('./routes/users')
const adminRouter = require('./routes/admin')
const errorHandler = require('./middleware/errorHandler')
const swaggerUi = require('swagger-ui-express')
const swaggerSpec = require('./config/swagger')

const app = express()

app.use(helmet())
app.use(cors())
app.use(express.json({ limit: '10kb' }))
app.use(express.urlencoded({ extended: true }))
app.use(cookieParser())

app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec))

app.use('/auth', authRouter)
app.use('/admin', adminRouter)
app.use('/api/posts', postsRouter)
app.use('/api/users', usersRouter)


app.use(errorHandler)

module.exports = app