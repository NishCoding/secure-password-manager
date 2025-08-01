const Password = require('../models/Password');

/**
 * Tokenizes a given password by removing special characters
 * and splitting into meaningful fragments.
 * 
 * @param {string} password - Raw password input
 * @returns {string[]} - Array of tokenized words
 */
function tokenize(password) {
    return password
        .replace(/[^a-zA-Z0-9]/g, ' ')
        .split(/\s+/)
        .filter(Boolean);
}

/**
 * Generates a list of suggested password variations based on a token.
 * 
 * @param {string} base - The base token from raw password
 * @returns {string[]} - Array of variations
 */
function generateVariations(base) {
    return [
        base,
        base + "@123",
        base + "#2025",
        base.charAt(0).toUpperCase() + base.slice(1),
        base + Math.floor(Math.random() * 10000),
        base + "!",
        base + "@" + new Date().getFullYear(),
        base + "$",
        base.slice(0, 3) + "Secure",
        "My" + base.charAt(0).toUpperCase() + base.slice(1)
    ];
}

/**
 * Suggests new passwords for a user based on historical password tokens.
 * 
 * @param {string} userId - The MongoDB ObjectId of the user
 * @returns {Promise<string[]>} - Array of password suggestions
 */
async function suggestPasswords(userId) {
    try {
        const entries = await Password.find({ userId });

        const tokens = new Set();

        entries.forEach(entry => {
            if (!entry.rawPassword) return;

            const fragments = tokenize(entry.rawPassword);
            fragments.forEach(fragment => {
                const token = fragment.toLowerCase();
                if (token.length >= 4 && token.length <= 10) {
                    tokens.add(token);
                }
            });
        });

        const suggestions = new Set();
        tokens.forEach(token => {
            generateVariations(token).forEach(variant => suggestions.add(variant));
        });

        return Array.from(suggestions).slice(0, 10); // Return top 10 unique suggestions
    } catch (err) {
        console.error("ML Suggestion Error:", err);
        return [];
    }
}

module.exports = { suggestPasswords };
