const mongoose = require('mongoose');

// Define the schema for storing password entries
const passwordSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    service: {
        type: String,
        required: true
    },
    username: {
        type: String,
        required: true
    },
    password: {
        type: String,
        required: true // This stores the hashed password
    },
    rawPassword: {
        type: String // TEMPORARY: This stores the original password for ML suggestions. Remove before production.
    }
}, {
    timestamps: true // Automatically adds createdAt and updatedAt fields
});

module.exports = mongoose.model('Password', passwordSchema);
