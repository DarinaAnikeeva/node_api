require('dotenv').config()
const app = require('./app')
const { createServer } = require('http')
const { Server } = require('socket.io')
const { initSocket } = require('./socket')

const httpServer = createServer(app)

const io = new Server(httpServer, {
    cors: {
        origin: process.env.CLIENT_URL || 'http://localhost:3000',
        credentials: true,
    },
})

initSocket(io)
app.locals.io = io

const PORT = process.env.PORT || 3000
httpServer.listen(PORT, () => {
    console.log(`Сервер запущен на порту ${PORT}`)
})