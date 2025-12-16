const cloudinary = require('cloudinary').v2
const logger = require('./logger.js')

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

const uploadToCloudinary = file => {
    return new Promise((res, rej) => {
        cloudinary.uploader.upload_stream({
            resource_type: 'auto'
        }, (err, result) => {
            if (err) {
                logger.error('Error occured while uploading to Cloudinary', err)
                return rej(err)
            } else {
                return res(result)
            }
        }).end(file.buffer)
    })
}

const deleteFromCloudinary = async (publicId) => {
    try{
        const result = await cloudinary.uploader.destroy(publicId)
        logger.info(`Media deleted successfully from Cloudinary, Public ID: ${publicId}`)
        return result
    }catch(err){
        logger.error('Error occured while deleting media from Cloudinary', err)
        throw err
    }
}

module.exports = {
    uploadToCloudinary,
    deleteFromCloudinary
}

