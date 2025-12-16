const amqp = require('amqplib')
const logger = require('./logger.js')

let channel = null
let exchange_name = 'Social_Media_Events'

const connectToRabbitMQ = async () => {
    try{
        let connection = await amqp.connect(process.env.RABBITMQ_URI)
        channel = await connection.createChannel()

        await channel.assertExchange(exchange_name, 'topic', { durable: false })
        logger.info('Connected to RabbitMQ successfully')

        return channel
    }catch(err){
        logger.error('Error occured while connecting to RabbitMQ', err)
        process.exit(1)
    }
}

const publishEvent = async (key, message) => {
    if(!channel){
        await connectToRabbitMQ()
    }
    channel.publish(exchange_name, key, Buffer.from(JSON.stringify(message)))
    logger.info(`Event published: ${key}`)
}

module.exports = {
    connectToRabbitMQ,
    publishEvent
}

