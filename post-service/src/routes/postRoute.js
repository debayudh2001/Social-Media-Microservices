const express = require('express')
const router = express.Router()
const { createPost, getAllPosts, getSinglePost, deletePost } = require('../controllers/postController.js')
const authenticateUser = require('../middlewares/authMiddleware.js')

router.use(authenticateUser)

router.post('/create-post', createPost)
router.get('/all-posts', getAllPosts)
router.get('/:id', getSinglePost)
router.delete('/:id', deletePost)

module.exports = router

