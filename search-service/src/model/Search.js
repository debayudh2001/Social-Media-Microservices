const mongoose = require('mongoose')

const searchSchema = new mongoose.Schema({
    post: {
        type: String,
        required: true,
        unique: true
    },
    user: {
        type: String,
        required: true,
    },
    content: {
        type: String,
        required: true
    },
    mediaIds: [
        {
            type: String
        }
    ],
    createdAt: {
        type: Date,
        default: Date.now()
    }
}, {
    timestamps: true
})

searchSchema.index({ content: 'text' })
searchSchema.index({ createdAt: -1 })

const searchModel = mongoose.model('Search', searchSchema)

module.exports = searchModel

