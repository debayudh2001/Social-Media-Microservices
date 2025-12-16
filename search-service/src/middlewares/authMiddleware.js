const logger = require('../utils/logger.js')

const authenticateUser = (req, res, next) => {
    const userId = req.headers['x-user-id']
    if(!userId){
        logger.warn('Access denied, Please log in first')
        return res.status(401).json({
            success: false,
            message: 'Access denied, Please log in first'
        })
    }
    req.user = { userId }
    next()
}

module.exports = authenticateUser

