require('dotenv').config()
const express = require('express')
const helmet = require('helmet')
const cors = require('cors')
const Redis = require('ioredis')
const errorHandler = require('./middlewares/errorHandler.js')
const mediaRouter = require('./routes/mediaRoutes.js')
const connectDb = require('./utils/connectDb.js')
const { connectToRabbitMQ, consumeEvent } = require('./utils/rabbitMq.js')
const logger = require('./utils/logger.js')
const { handleDeletePost } = require('./eventHandlers/mediaEventHandlers.js')

const app = express()
const PORT = process.env.PORT || 3003
const redisClient = new Redis(process.env.REDIS_URI)

app.use(helmet())
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: false }))

app.use('/api/media', (req, res, next) => {
    req.redisClient = redisClient
    next()
}, mediaRouter)

app.use(errorHandler)

const startServer = async () => {
    try {
        connectDb()
        connectToRabbitMQ()
        await consumeEvent('post.delete', handleDeletePost)
        app.listen(PORT, () => {
            logger.info(`Media-Service is running on port ${PORT}`)
        })
    } catch (err) {
        logger.error('Failed to start the server', err)
        process.exit(1)
    }
}

startServer()

