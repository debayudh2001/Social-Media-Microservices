const express = require('express')
const router =  express.Router()
const authenticateUser = require('../middlewares/authMiddleware.js')
const searchPost = require('../controllers/searchController.js')

router.use(authenticateUser)

router.get('/', searchPost)

module.exports = router

