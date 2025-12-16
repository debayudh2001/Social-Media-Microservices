const logger = require('../utils/logger.js')
const jwt = require('jsonwebtoken')

const validateToken = (req, res, next) => {
    const authHeader = req.headers['authorization']
    const token = authHeader && authHeader.split(' ')[1]

    if (!token) {
        logger.warn('Authentication failed, no token found')
        return res.status(401).json({
            success: false,
            message: 'Authentication failed, no token found'
        })
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
        if(err){
            logger.warn('Invalid token', err.message)
            return res.status(429).json({
                success: false,
                message: 'Invalid token'
            })
        }
        req.user = user
    })

    next()
}

module.exports = validateToken

