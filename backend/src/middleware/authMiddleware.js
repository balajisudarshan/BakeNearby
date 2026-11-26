const { jwtVerify } = require('jose');
require('dotenv').config();

const getSecretKey = () => {
    const secret = process.env.BETTER_AUTH_SECRET || process.env.JWT_SECRET || 'dev_secret_fallback';
    return new TextEncoder().encode(secret);
};

const verifyToken = async (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer')) {
        return res.status(401).json({ error: "Access denied. No token provided." });
    }

    const token = authHeader.replace(/^Bearer\s+/i, '').trim();

    try {
        const { payload } = await jwtVerify(token, getSecretKey());
        req.user = { id: payload.userId, ...payload };
        next();
    } catch (error) {
        return res.status(401).json({ error: "Invalid or expired token." });
    }
};

module.exports = { verifyToken };
