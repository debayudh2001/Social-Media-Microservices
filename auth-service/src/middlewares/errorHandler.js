const logger = require('../utils/logger.js')

const errorHandler = (err, req, res, next) => {
    if(err){
        logger.error(err.stack)

        res.status(err.status || 500).json({
            message: err.message || 'Internal Server Error'
        })
    }else{
        next()
    }
}

module.exports = errorHandler

