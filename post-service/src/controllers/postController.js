const logger = require('../utils/logger.js')
const Post = require('../models/Post.js')
const { validateCreatePost } = require('../utils/validator.js')
const { publishEvent } = require('../utils/rabbitMq.js')

async function invalidatePostCache (req, id){
    if(id){
        const cacheKey = `post:${id}`
        await req.redisClient.del(cacheKey)
    }
    const keys = await req.redisClient.keys('posts:*')
    if(keys.length > 0){
        await req.redisClient.del(keys)
    }
}

const createPost = async (req, res) => {
    try {
        const { error } = validateCreatePost(req.body)

        if (error) {
            logger.warn(error.details[0].message)
            res.status(400).json({
                success: false,
                message: error.details[0].message
            })
        }

        const { content, mediaIds } = req.body
        const newPost = new Post({
            user: req.user.userId,
            content,
            mediaIds: mediaIds || []
        })

        await newPost.save()
        await invalidatePostCache(req, newPost._id)

        await publishEvent('post.create', {
            postId: newPost._id.toString(),
            userId: newPost.user.toString(),
            content: newPost.content,
            mediaIds: newPost.mediaIds || []
        })

        logger.info('Post created successfully', newPost)
        res.status(201).json({
            success: true,
            message: 'Post created successfully',
            newPost
        })
    } catch (err) {
        logger.error('Error occured while creating post', err)
        res.status(500).json({
            success: false,
            message: 'Internal Server Error',
            error: err.message
        })
    }
}

const getAllPosts = async (req, res) => {
    try{
        const page = parseInt(req.query.page) || 1
        const limit = parseInt(req.query.limit) || 10
        const startInd = (page - 1) * limit

        const cacheKey = `posts:${page}:${limit}`
        const cachedPosts = await req.redisClient.get(cacheKey)

        if(cachedPosts){
            return res.status(200).json(JSON.parse(cachedPosts))
        }

        const posts = await Post.find({}).sort({ createdAt: -1 }).skip(startInd).limit(limit)
        const totalNoOfPosts = await Post.countDocuments()

        const result = {
            posts,
            totalNoOfPosts,
            currentPage: page,
            totalNoOfPages: Math.ceil(totalNoOfPosts/limit)
        }

        await req.redisClient.set(cacheKey, JSON.stringify(result), 'EX', 300)

        res.status(200).json(result)

    }catch(err){
        logger.error('Error occured while creating post', err)
        res.status(500).json({
            success: false,
            message: 'Internal Server Error',
            error: err.message
        })
    }
}

const getSinglePost = async (req, res) => {
    try{
        const postId = req.params.id
        const cacheKey = `post:${postId}`
        const post = await req.redisClient.get(cacheKey)

        if(post){
            return res.status(200).json(JSON.parse(post))
        }

        const singlePost = await Post.findById(postId)

        if(!singlePost){
            logger.warn('Post not found')
            return res.status(401).json({
                success: false,
                message: 'Post not found'
            })
        }

        await req.redisClient.set(cacheKey, JSON.stringify(singlePost), 'EX', 3600)

        res.status(200).json(singlePost)
    }catch(err){
        logger.error('Error occured while creating post', err)
        res.status(500).json({
            success: false,
            message: 'Internal Server Error',
            error: err.message
        })
    }
}

const deletePost = async (req, res) => {
    try{
        const postId = req.params.id
        const post = await Post.findOneAndDelete({
            _id: postId,
            user: req.user.userId
        })

        if(!post){
            logger.warn('Post not found')
            return res.status(401).json({
                success: false,
                message: 'Post not found'
            })
        }

        await invalidatePostCache(req, postId)

        await publishEvent('post.delete', {
            postId: post._id.toString(),
            userId: req.user.userId,
            mediaIds: post.mediaIds
        })
        
        logger.info('Post deleted successfully', post._id)
        res.status(200).json({
            success: true,
            message: 'Post deleted successfully'
        })
    }catch(err){
        logger.error('Error occured while creating post', err)
        res.status(500).json({
            success: false,
            message: 'Internal Server Error',
            error: err.message
        })
    }
}

module.exports = {
    createPost,
    getAllPosts,
    getSinglePost,
    deletePost
}


