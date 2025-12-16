const express = require('express')
const { registerUser, loginUser, logoutUser, generateRefreshToken } = require('../controllers/authController.js')
const router = express.Router()

router.post('/register', registerUser)
router.post('/login', loginUser)
router.post('/refresh-token', generateRefreshToken)
router.post('/logout', logoutUser)

module.exports = router

