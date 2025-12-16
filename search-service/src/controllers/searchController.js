const logger = require('../utils/logger.js')
const Search = require('../model/Search.js')

const searchPost = async (req, res) => {
    try{
        logger.info('Search endpoint hit', req.query)

       let query = {}
       const { postId, content, userId } = req.query

       if(postId){
        query.post = postId
       }

       if(content){
        query.content = content
       }

       if(userId){
        query.user = userId
       }

        const posts = await Search.find(query).sort({ createdAt: -1 })

        if(!posts || posts.length === 0){
            logger.warn('No posts found')
            return res.status(400).json({
                success: false,
                message: 'No posts found'
            })
        }

        res.status(200).json({
            success: true,
            posts
        })
    }catch(err){
        logger.error('Error occured while searching for post', err)
        res.status(500).json({
            success: false,
            message: 'Internal Server Error',
            error: err.message
        })
    }
}

module.exports = searchPost

