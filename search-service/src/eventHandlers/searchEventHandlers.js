const logger = require('../utils/logger.js')
const Search = require('../model/Search.js')

const createPostCopy = async data => {
    try{
        const { postId, userId, content, mediaIds } = data
        const newPostCopy = new Search({
            post: postId,
            user: userId,
            content: content,
            mediaIds: mediaIds || []
        })
        await newPostCopy.save()
        logger.info(`Copy of post ${postId} created successfully`, newPostCopy._id.toString())
    }catch(err){
        logger.error(`Error occured while creating copy of post ${postId}`, err)
    }
}

const deletePostCopy = async data => {
    try{
        const { postId, userId } = data
        const copy = await Search.findOneAndDelete({
            post: postId,
            user: userId
        })
        logger.info(`Copy of post ${postId} deleted successfully ID: ${copy._id}`)
    }catch(err){
        logger.error(`Error occured while deleting copy of post ${postId}`, err)
    }
}

module.exports = {
    createPostCopy,
    deletePostCopy
}

