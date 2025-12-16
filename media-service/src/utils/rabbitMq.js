const amqp = require('amqplib')
const logger = require('./logger.js')

let channel = null
let exchange_name = 'Social_Media_Events'

const connectToRabbitMQ = async () => {
    try {
        let connection = await amqp.connect(process.env.RABBITMQ_URI)
        channel = await connection.createChannel()

        await channel.assertExchange(exchange_name, 'topic', { durable: false })
        logger.info('Connected to RabbitMQ successfully')

        return channel
    } catch (err) {
        logger.error('Error occured while connecting to RabbitMQ', err)
        process.exit(1)
    }
}

const consumeEvent = async (key, callback) => {
    if (!channel) {
        await connectToRabbitMQ()
    }
    const q = await channel.assertQueue('', { exclusive: true })
    await channel.bindQueue(q.queue, exchange_name, key)
    channel.consume(q.queue, (msg) => {
        if (msg !== null) {
            const content = JSON.parse(msg.content.toString())
            callback(content)
            channel.ack(msg)
        }
    })
    logger.info(`Event subscribed: ${key}`)
}

module.exports = {
    connectToRabbitMQ,
    consumeEvent
}

