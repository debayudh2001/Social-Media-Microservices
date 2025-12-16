require('dotenv').config()
const express = require('express')
const helmet = require('helmet')
const cors = require('cors')
const { rateLimit } = require('express-rate-limit')
const { RedisStore } = require('rate-limit-redis')
const Redis = require('ioredis')
const proxy = require('express-http-proxy')
const PORT = process.env.PORT || 3000
const logger = require('./utils/logger.js')
const errorHandler = require('./middlewares/errorHandler.js')
const validateToken = require('./middlewares/authMiddleware.js')

const redisClient = new Redis(process.env.REDIS_URI)

const rateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
        logger.warn(`Rate limit exceeded for IP: ${req.ip}`)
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

app.use((req, res, next) => {
    logger.info(`${req.method} request made to ${req.url}`)
    next()
})

app.use(rateLimiter)

app.use('/v1/auth', proxy(process.env.AUTH_SERVICE_URI, {
    proxyReqPathResolver: (req) => {
        return req.originalUrl.replace(/^\/v1/, '/api')
    },
    proxyErrorHandler: (err, res, next) => {
        logger.error(`Proxy error: ${err.message}`)
        res.status(500).json({
            success: false,
            message: 'Internal Server Error',
            error: err.message
        })
    },
    proxyReqOptDecorator: (proxyReqOpts, srcReq) => {
        proxyReqOpts.headers['Content-Type'] = 'application/json';
        return proxyReqOpts;
    },
    userResDecorator: (proxyRes, proxyResData, userReq, userRes) => {
        logger.info(`Response received from auth-service: ${proxyRes.statusCode}`)
        return proxyResData
    }
}))

app.use('/v1/posts', validateToken, proxy(process.env.POST_SERVICE_URI, {
    proxyReqPathResolver: (req) => {
        return req.originalUrl.replace(/^\/v1/, '/api')
    },
    proxyErrorHandler: (err, res, next) => {
        logger.error(`Proxy error: ${err.message}`)
        res.status(500).json({
            success: false,
            message: 'Internal Server Error',
            error: err.message
        })
    },
    proxyReqOptDecorator: (proxyReqOpts, srcReq) => {
        proxyReqOpts.headers['Content-Type'] = 'application/json';
        proxyReqOpts.headers['x-user-id'] = srcReq.user.id
        return proxyReqOpts;
    },
    userResDecorator: (proxyRes, proxyResData, userReq, userRes) => {
        logger.info(`Response received from post-service: ${proxyRes.statusCode}`)
        return proxyResData
    }
}))

app.use('/v1/media', validateToken, proxy(process.env.MEDIA_SERVICE_URI, {
    proxyReqPathResolver: (req) => {
        return req.originalUrl.replace(/^\/v1/, '/api')
    },
    proxyErrorHandler: (err, res, next) => {
        logger.error(`Proxy error: ${err.message}`)
        res.status(500).json({
            success: false,
            message: 'Internal Server Error',
            error: err.message
        })
    },
    proxyReqOptDecorator: (proxyReqOpts, srcReq) => {
        if(!srcReq.headers['content-type'].startsWith('multipart/form-data')){
            proxyReqOpts.headers['Content-Type'] = 'application/json';
        }
        proxyReqOpts.headers['x-user-id'] = srcReq.user.id
        return proxyReqOpts;
    },
    userResDecorator: (proxyRes, proxyResData, userReq, userRes) => {
        logger.info(`Response received from media-service: ${proxyRes.statusCode}`)
        return proxyResData
    },
    parseReqBody: false
}))

app.use('/v1/search', validateToken, proxy(process.env.SEARCH_SERVICE_URI, {
    proxyReqPathResolver: (req) => {
        return req.originalUrl.replace(/^\/v1/, '/api')
    },
    proxyErrorHandler: (err, res, next) => {
        logger.error(`Proxy error: ${err.message}`)
        res.status(500).json({
            success: false,
            message: 'Internal Server Error',
            error: err.message
        })
    },
    proxyReqOptDecorator: (proxyReqOpts, srcReq) => {
        proxyReqOpts.headers['Content-Type'] = 'application/json';
        proxyReqOpts.headers['x-user-id'] = srcReq.user.id
        return proxyReqOpts;
    },
    userResDecorator: (proxyRes, proxyResData, userReq, userRes) => {
        logger.info(`Response received from search-service: ${proxyRes.statusCode}`)
        return proxyResData
    },
    parseReqBody: false
}))

app.use(errorHandler)

app.listen(PORT, () => {
    logger.info(`Server is running on port ${PORT}`)
    logger.info(`Auth-Service is running on port ${process.env.AUTH_SERVICE_URI}`)
    logger.info(`Post-Service is running on port ${process.env.POST_SERVICE_URI}`)
    logger.info(`Media-Service is running on port ${process.env.MEDIA_SERVICE_URI}`)
    logger.info(`Search-Service is running on port ${process.env.SEARCH_SERVICE_URI}`)
    logger.info(`Redis Client Service is running on port ${process.env.REDIS_URI}`)
})


