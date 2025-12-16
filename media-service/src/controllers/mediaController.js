const logger = require('../utils/logger.js')
const Media = require('../models/Media.js')
const { uploadToCloudinary } = require('../utils/cloudinaryConfig.js')

const createMedia = async (req, res) => {
    try{
        logger.info('Create Media endpoint hit...')
        if(!req.file){
            logger.warn('File is required')
            res.status(400).json({
                success: false,
                message: 'File is required'
            })
        }

        const { originalname, mimetype, buffer } = req.file

        const { public_id, secure_url } = await uploadToCloudinary(req.file)

        logger.info(`File successfully uploaded to Cloudinary, Public ID:${public_id}`)

        const newMedia = new Media({
            publicId: public_id,
            originalName: originalname,
            url: secure_url,
            mimeType: mimetype,
            user: req.user.userId
        })

        await newMedia.save()

        logger.info('File created successfully', newMedia)

        res.status(201).json({
            success: true,
            message: 'File created successfully',
            id: newMedia._id,
            fileName: newMedia.originalName,
            url: newMedia.url
        })

    }catch(err){
        logger.error('Error occured while creating media', err)
        res.status(500).json({
            success: false,
            message: 'Internal Server Error',
            error: err.message
        })
    }
}

const getAllMedias = async (req, res) => {
    try{
        logger.info('Get all medias endpoint hit....')
        const medias = await Media.find({})
        if(!medias || medias.length === 0){
            logger.warn('No medias found')
            res.status(404).json({
                success: false,
                message: 'No medias found'
            })
        }
        res.status(200).json({
            success: true,
            message: 'All the available medias',
            medias
        })
    }catch(err){
        logger.error('Error occured while fetching medias', err)
        res.status(500).json({
            success: false,
            message: 'Internal Server Error',
            error: err.message
        })
    }
}

module.exports = {
    createMedia,
    getAllMedias
}

