const Media = require('../models/Media.js')
const logger = require('../utils/logger.js')
const { deleteFromCloudinary } = require('../utils/cloudinaryConfig.js')

const handleDeletePost = async content => {
    try {
        console.log(content)
        const medias = await Media.find({ _id: { $in: content.mediaIds } })
        for (let media of medias) {
            await deleteFromCloudinary(media.publicId)
            await Media.findByIdAndDelete(media._id)
        }
        logger.info(`All media files successfully deleted for post ${content.postId}`)
    } catch (err) {
        logger.error('Error occured while deleting media', err)
    }
}

module.exports = {
    handleDeletePost
}

