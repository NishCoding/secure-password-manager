const crypto = require('crypto');

function hashPassword(password) {
    return crypto.createHash('sha256').update(password).digest('hex');
}

function verifyPassword(plain, hashed) {
    const hash = hashPassword(plain);
    return hash === hashed;
}

module.exports = { hashPassword, verifyPassword };
