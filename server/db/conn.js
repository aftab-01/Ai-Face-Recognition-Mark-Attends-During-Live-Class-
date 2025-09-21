require('dotenv').config()
const mongoose = require('mongoose')

// Mongoose connection options for better stability and debugging
const mongooseOptions = {
    useNewUrlParser: true,      // Deprecated in Mongoose 6, but good for older versions
    useUnifiedTopology: true,   // Recommended for new server discovery and monitoring engine
    serverSelectionTimeoutMS: 10000, // Timeout after 10 seconds if no server found
    socketTimeoutMS: 45000,     // Close sockets after 45 seconds of inactivity
    connectTimeoutMS: 30000     // Give initial connection 30 seconds
};

mongoose.connect(process.env.MONGODB_URL, mongooseOptions)
.then(() => {
    console.log("MongoDB: Successfully Connected!")
}).catch((err) => {
    console.error("MongoDB: Failed to connect:", err.message); // Log the main error message
    if (err.name === 'MongooseServerSelectionError') {
        console.error("MongoDB: This typically indicates a network issue, incorrect MONGODB_URL, or IP access problem.");
        console.error("Please check your .env MONGODB_URL and MongoDB Atlas IP Whitelist.");
    } else {
        console.error("MongoDB: Detailed Error:", err); // Log the full error object for other types of errors
    }
    // Optionally, exit the process if a database connection is critical for the application
    // process.exit(1);
})

// Optional: Add event listeners for connection status changes
mongoose.connection.on('connected', () => {
    console.log('Mongoose default connection open to ' + process.env.MONGODB_URL.split('@')[1]);
});

mongoose.connection.on('error', (err) => {
    console.error('Mongoose default connection error: ' + err);
});

mongoose.connection.on('disconnected', () => {
    console.log('Mongoose default connection disconnected');
});

// If the Node process ends, close the Mongoose connection
process.on('SIGINT', () => {
    mongoose.connection.close(() => {
        console.log('Mongoose default connection disconnected through app termination');
        process.exit(0);
    });
});