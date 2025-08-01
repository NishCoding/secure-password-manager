const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Password = require('../models/Password');
const authenticate = require('../middleware/authenticate');

// Deregister user
router.delete('/user', authenticate, async (req, res) => {
    await Password.deleteMany({ userId: req.user._id });
    await User.deleteOne({ _id: req.user._id });
    res.send("User and all saved data deleted");
});

module.exports = router;
