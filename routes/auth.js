const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { hashPassword, verifyPassword } = require('../utils/hashing');
const jwt = require('jsonwebtoken');

router.post('/register', async (req, res) => {
    try {
        const { email, password } = req.body;
        const existingUser = await User.findOne({ email });
        if (existingUser) return res.status(400).send("User already exists");

        const hashedPassword = hashPassword(password);
        const newUser = new User({ email, password: hashedPassword });
        await newUser.save();

        res.status(201).send("User registered successfully");
    } catch (err) {
        res.status(500).send("Error registering user");
    }
});

router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await User.findOne({ email });
        if (!user) return res.status(404).send("User not found");

        const isMatch = verifyPassword(password, user.password);
        if (!isMatch) return res.status(401).send("Incorrect password");

        const token = jwt.sign({ _id: user._id }, "your_jwt_secret", { expiresIn: '1h' });
        res.json({ message: "Login successful", token });
    } catch (err) {
        res.status(500).send("Error logging in");
    }
});

module.exports = router;
