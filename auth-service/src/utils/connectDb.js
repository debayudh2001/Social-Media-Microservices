const mongoose = require('mongoose')
const logger = require('../utils/logger.js')

const connectDb = async () => {
    try{
        await mongoose.connect(process.env.MONGODB_URI)
        logger.info('MONGODB connection successfull')
    }catch(err){
        logger.error('MONGODB connection failed', err)
        process.exit(1)
    }
}

module.exports = connectDb

