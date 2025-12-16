const logger = require('../utils/logger.js')
const { validateRegistration, validateLogin } = require('../utils/validator.js')
const User = require('../models/User.js')
const RefreshToken = require('../models/RefreshToken.js')
const generateToken = require('../utils/generateToken.js')

const registerUser = async (req, res) => {
    try {
        logger.info('Registration endpoint hit... ')
        const { error } = validateRegistration(req.body)

        if (error) {
            logger.warn(error.details[0].message)
            res.status(400).json({
                success: false,
                message: error.details[0].message
            })
        }

        const { username, email, password } = req.body
        const user = await User.findOne({ $or: [{ email }, { username }] })

        if (user) {
            logger.warn('User already exists')
            res.status(400).json({
                success: false,
                message: 'User already exists'
            })
        }

        const newUser = new User({
            username,
            email,
            password
        })
        await newUser.save()
        logger.info('User registered successfully', newUser._id)
        
        const { accessToken, refreshToken } = await generateToken(newUser)
        res.status(201).json({
            success: true,
            message: 'User registered successfully',
            accessToken,
            refreshToken
        })

    } catch (err) {
        logger.error('Registration error occured', err)
        res.status(500).json({
            success: false,
            message: 'Internal Server Error'
        })
    }
}

const loginUser = async (req, res) => {
    try{
        logger.info('Login endpoint hit... ')

        const { error } = validateLogin(req.body)

        if (error) {
            logger.warn(error.details[0].message)
            res.status(400).json({
                success: false,
                message: error.details[0].message
            })
        }

        const { email, password } = req.body
        const user = await User.findOne({ email })

        if (!user) {
            logger.warn('Invalid credentials')
            res.status(400).json({
                success: false,
                message: 'Invalid credentials'
            })
        }

        const isValidPswd = await user.comparePassword(password)

        if (!isValidPswd) {
            logger.warn('Invalid credentials')
            res.status(400).json({
                success: false,
                message: 'Invalid credentials'
            })
        }        

        const { accessToken, refreshToken } = await generateToken(user)

        res.status(201).json({
            success: true,
            message: 'User logged in successfully',
            accessToken,
            refreshToken,
            user_id: user._id
        })
    }catch(err){
        logger.error('Login error occured', err)
        res.status(500).json({
            success: false,
            message: 'Internal Server Error'
        })
    }
}

const generateRefreshToken = async (req, res) => {
    try{
        logger.info('Refresh Token endpoint hit... ')
        const { refreshToken } = req.body

        if(!refreshToken){
            logger.warn('Refresh Token is required')
            res.status(400).json({
                success: false,
                message: 'Refresh Token is required'
            })
        }

        const storedToken = await RefreshToken.findOne({ token: refreshToken })

        if(!storedToken || storedToken.expiresAt < new Date()){
            logger.warn('Invalid token or token has expired')
            res.status(400).json({
                success: false,
                message: 'Invalid token or token has expired'
            })
        }

        const user = await User.findById(storedToken.user)

        if(!user){
            logger.warn('User not found')
            res.status(400).json({
                success: false,
                message: 'User not found'
            })
        }

        const { accessToken: newAccessToken, refreshToken: newRefreshToken } = await generateToken(user)

        await RefreshToken.deleteOne({ id: storedToken._id })

        res.status(201).json({
            success: true,
            accessToken: newAccessToken,
            refreshToken: newRefreshToken
        })
    }catch(err){
        logger.error('Refresh Token error occured', err)
        res.status(500).json({
            success: false,
            message: 'Internal Server Error'
        })
    }
}

const logoutUser = async (req, res) => {
    try{
        logger.info('Logout endpoint hit... ')
        const { refreshToken } = req.body

        if(!refreshToken){
            logger.warn('Refresh Token is required')
            res.status(400).json({
                success: false,
                message: 'Refresh Token is required'
            })
        }

        await RefreshToken.deleteOne({ token: refreshToken })
        logger.info('Refresh Token deleted for logout')

        res.status(200).json({
            success: true,
            message: 'Logged out successfully'
        })
    }catch(err){
        logger.error('Error occured while logging out', err)
        res.status(500).json({
            success: false,
            message: 'Internal Server Error'
        })
    }
}

module.exports = {
    registerUser,
    loginUser,
    generateRefreshToken,
    logoutUser
}



