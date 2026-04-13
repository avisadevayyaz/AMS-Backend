import { generateToken, verifyToken } from '../config/jwt.js';

export const refreshToken = async (token) => {
    console.log("token...", token);
    try {
        const decoded = verifyToken(token);
        const newToken = generateToken(decoded.userId, decoded.role, decoded.email);
        return { token: newToken };
    } catch (error) {
        throw error;
    }
};

export const validateToken = async (token) => {
    try {
        verifyToken(token);
        return true;
    } catch (error) {
        return false;
    }
};

