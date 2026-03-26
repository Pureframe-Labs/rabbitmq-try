const amqp = require('amqplib');

/**
 * Test script to verify RabbitMQ connection and Quorum Queue functionality.
 * Usage: RABBITMQ_URL=amqp://admin:password@your-service.up.railway.app:5672 node test-producer.js
 */
async function sendTestMessage() {
    const RABBIT_URL = process.env.RABBITMQ_URL;
    
    if (!RABBIT_URL) {
        console.error("Error: RABBITMQ_URL environment variable is not set.");
        console.log("Example: amqp://admin:password@your-service.up.railway.app:5672");
        process.exit(1);
    }

    console.log(`Connecting to ${RABBIT_URL}...`);

    try {
        const connection = await amqp.connect(RABBIT_URL);
        const channel = await connection.createConfirmChannel(); // Use Confirm Channels for Prod!

        const queueName = 'prod_test_queue';

        // CRITICAL: Define the queue as a Quorum Queue
        await channel.assertQueue(queueName, {
            durable: true,
            arguments: { 
                'x-queue-type': 'quorum' 
            }
        });

        const message = JSON.stringify({ 
            id: Date.now(), 
            status: 'Production Test Successful',
            timestamp: new Date().toISOString()
        });
        
        console.log("Sending message...");
        channel.sendToQueue(queueName, Buffer.from(message), {
            persistent: true // Ensures message survives a crash
        }, (err, ok) => {
            if (err) {
                console.error("Message nacked by RabbitMQ:", err);
            } else {
                console.log(" [x] Sent and Confirmed: %s", message);
            }
        });

        // Wait for confirmation before closing
        await channel.waitForConfirms();

        setTimeout(() => {
            connection.close();
            console.log("Connection closed.");
            process.exit(0);
        }, 1000);

    } catch (error) {
        console.error("Connection Failed:", error);
        process.exit(1);
    }
}

sendTestMessage();
