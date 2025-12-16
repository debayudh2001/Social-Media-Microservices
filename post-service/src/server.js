require('dotenv').config()
const express = require('express')
const helmet = require('helmet')
const cors = require('cors')
const Redis = require('ioredis')
const errorHandler = require('./middlewares/errorHandler.js')
const postRouter = require('./routes/postRoute.js')
const connectDb = require('./utils/connectDb.js')
const logger = require('./utils/logger.js')
const { connectToRabbitMQ } = require('./utils/rabbitMq.js')

const app = express()
const PORT = process.env.PORT || 3002
const redisClient = new Redis(process.env.REDIS_URI)

app.use(helmet())
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: false }))

app.use('/api/posts', (req, res, next) => {
    req.redisClient = redisClient
    next()
}, postRouter)

app.use(errorHandler)

const startServer = async () => {
    try {
        connectDb()
        connectToRabbitMQ()
        app.listen(PORT, () => {
            logger.info(`Post-Service is running on port ${PORT}`)
        })
    } catch (err) {
        logger.error('Failed to start the server', err)
        process.exit(1)
    }
}

startServer()


