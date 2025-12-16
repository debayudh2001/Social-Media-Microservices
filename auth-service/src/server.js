require('dotenv').config()
const express = require('express')
const helmet = require('helmet')
const cors = require('cors')
const { RateLimiterRedis } = require('rate-limiter-flexible')
const { rateLimit } = require('express-rate-limit')
const Redis = require('ioredis')
const { RedisStore } = require('rate-limit-redis')
const logger = require('./utils/logger.js')
const PORT = process.env.PORT || 3001
const connectDb = require('./utils/connectDb.js')
const router = require('./routes/authRoutes.js')
const errorHandler = require('./middlewares/errorHandler.js')

connectDb()

const redisClient = new Redis(process.env.REDIS_URI)

const rateLimiter = new RateLimiterRedis({
    storeClient: redisClient,
    keyPrefix: 'middleware',
    points: 10,
    duration: 1
})

const sensitiveEndpointsLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 50,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req,res) => {
        logger.warn(`Sensitive Endpoints Rate limit exceeded for IP: ${req.ip}`)
        res.status(429).json({
            success: false,
            message: 'Too many requests'
        })
    },
    store: new RedisStore({
		sendCommand: (...args) => redisClient.call(...args),
	})
})

const app = express()

app.use(helmet())
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: false }))

app.use((req,res,next) => {
    logger.info(`${req.method} request made to ${req.url}`)
    next()
})

app.use((req,res,next) => {
    rateLimiter.consume(req.ip).then(() => next()).catch(() => {
        logger.warn(`Rate limit exceeded for IP: ${req.ip}`)
        res.status(429).json({
            success: false,
            message: 'Too many requests'
        })
    })
})

app.use('/api/auth/register', sensitiveEndpointsLimiter)

app.use('/api/auth', router)

app.use(errorHandler)

app.listen(PORT, () => {
    logger.info(`Auth-Service is running on port ${PORT}`)
})

process.on('unhandledRejection', (reason, promise) => {
    logger.error(`Unhandled Rejection at ${promise}, reason: ${reason}`)
})

