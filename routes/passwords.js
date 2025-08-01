const express = require('express');
const router = express.Router();
const Password = require('../models/Password');
const User = require('../models/User');
const { hashPassword, verifyPassword } = require('../utils/hashing');
const authenticate = require('../middleware/authenticate');
const { suggestPasswords } = require('../utils/suggestion');

/**
 * @route   POST /api/passwords/add
 * @desc    Save one or more passwords for services
 * @access  Private
 */
router.post('/add', authenticate, async (req, res) => {
    try {
        const entries = Array.isArray(req.body) ? req.body : [req.body];

        const newEntries = entries.map(({ service, username, password }) => {
            const hashed = hashPassword(password);
            return {
                userId: req.user._id,
                service,
                username,
                password: hashed,
                rawPassword: password // TEMPORARY: for ML suggestions only
            };
        });

        await Password.insertMany(newEntries);
        res.status(201).send("Passwords saved");
    } catch (err) {
        console.error("Bulk Add Error:", err);
        res.status(500).send("Error saving passwords");
    }
});

/**
 * @route   POST /api/passwords/login-service
 * @desc    Verify a saved password for a specific service
 * @access  Private
 */
router.post('/login-service', authenticate, async (req, res) => {
    try {
        const { service, password } = req.body;

        const entry = await Password.findOne({ userId: req.user._id, service });
        if (!entry) return res.status(404).send("Service not found");

        const isMatch = verifyPassword(password, entry.password);
        if (!isMatch) return res.status(401).send("Incorrect service password");

        res.send("Service login successful");
    } catch (err) {
        console.error("Login Service Error:", err);
        res.status(500).send("Error logging in to service");
    }
});

/**
 * @route   DELETE /api/passwords/delete
 * @desc    Delete a password entry for a specific service
 * @access  Private
 */
router.delete('/delete', authenticate, async (req, res) => {
    try {
        const { service } = req.body;
        const result = await Password.findOneAndDelete({ userId: req.user._id, service });
        if (!result) return res.status(404).send("Service not found");

        res.send("Password deleted");
    } catch (err) {
        console.error("Delete Error:", err);
        res.status(500).send("Error deleting password");
    }
});

/**
 * @route   DELETE /api/passwords/deregister
 * @desc    Delete user account and all associated passwords
 * @access  Private
 */
router.delete('/deregister', authenticate, async (req, res) => {
    try {
        await Password.deleteMany({ userId: req.user._id });
        await User.findByIdAndDelete(req.user._id);

        res.send("User and all data deleted");
    } catch (err) {
        console.error("Deregistration Error:", err);
        res.status(500).send("Error deregistering user");
    }
});

/**
 * @route   GET /api/passwords/suggest
 * @desc    Generate password suggestions based on user history
 * @access  Private
 */
router.get('/suggest', authenticate, async (req, res) => {
    try {
        const suggestions = await suggestPasswords(req.user._id);
        res.json({ suggestions });
    } catch (err) {
        console.error("Suggest Error:", err);
        res.status(500).send("Error generating password suggestions");
    }
});

module.exports = router;
