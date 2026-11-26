const { verifyAccessToken } = require('./utils/jwt')

const onlineUsers = new Map()

function initSocket(io) {
    console.log('Socket.io инициализирован')
    io.use((socket, next) => {
        const token =
            socket.handshake.auth?.token ||
            socket.handshake.headers?.authorization?.split(' ')[1]

        if (!token) {
            return next(new Error('Токен не предоставлен'))
        }

        try {
            socket.user = verifyAccessToken(token)
            next()
        } catch (err) {
            next(new Error('Недействительный токен'))
        }
    })

    io.on('connection', (socket) => {
        const userId = socket.user.id
        const name = socket.user.name || socket.user.email

        onlineUsers.set(userId, socket.id)

        socket.broadcast.emit('user:online', {
            userId,
            name,
            onlineCount: onlineUsers.size,
        })

        socket.emit('users:list', Array.from(onlineUsers.keys()))

        console.log(`Подключился: ${name} (${socket.id})`)

        socket.on('message:send', (data) => {
            const message = {
                id: Date.now(),
                text: data.text,
                author: { id: userId, name },
                createdAt: new Date().toISOString(),
            }
            io.emit('message:new', message)
        })

        socket.on('room:join', (roomId) => {
            socket.join(roomId)
            socket.to(roomId).emit('room:user_joined', { userId, name, roomId })
            socket.emit('room:joined', { roomId })
        })

        socket.on('room:leave', (roomId) => {
            socket.leave(roomId)
            socket.to(roomId).emit('room:user_left', { userId, name, roomId })
        })

        socket.on('room:message', ({ roomId, text }) => {
            const message = {
                id: Date.now(),
                text,
                roomId,
                author: { id: userId, name },
                createdAt: new Date().toISOString(),
            }
            io.to(roomId).emit('room:message_new', message)
        })

        socket.on('disconnect', (reason) => {
            onlineUsers.delete(userId)
            console.log(`Отключился: ${name} (${reason})`)

            io.emit('user:offline', {
                userId,
                name,
                onlineCount: onlineUsers.size,
            })
        })
    })
}

module.exports = { initSocket }