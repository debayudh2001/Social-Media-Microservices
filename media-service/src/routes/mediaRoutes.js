const express = require('express')
const multer = require('multer')
const authenticateUser = require('../middlewares/authMiddleware')
const { createMedia, getAllMedias } = require('../controllers/mediaController')
const logger = require('../utils/logger')
const router = express.Router()

const uploadToMulter = multer({
    storage: multer.memoryStorage()
}).single('file')

router.use(authenticateUser)

router.post('/create-media', (req, res, next) => {
    uploadToMulter(req, res, err => {
        if (err instanceof multer.MulterError) {
            logger.error('Multer error occured while uploading', err)
            return res.status(500).json({
                success: false,
                message: 'Multer error occured while uploading',
                error: err.stack
            })
        } else if (err) {
            logger.error('Unknown error occured while uploading', err)
            return res.status(500).json({
                success: false,
                message: 'Unknown error occured while uploading',
                error: err.stack
            })
        }
        if (!req.file) {
            logger.warn('File is required')
            return res.status(400).json({
                success: false,
                message: 'File is required'
            })
        }
        next()
    })
}, createMedia)

router.get('/', getAllMedias)

module.exports = router

