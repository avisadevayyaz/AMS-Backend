import jwt from 'jsonwebtoken';
import dotenv from "dotenv";
dotenv.config();


const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '15m';
// const JWT_EXPIRES_IN =  '2m';

const JWT_REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || '7d';

export const generateToken = (userId, role, email, tokenType = 'access') => {
    const expiresIn = tokenType === 'refresh' ? JWT_REFRESH_EXPIRES_IN : JWT_EXPIRES_IN;
    
    return jwt.sign(
        {
            userId,
            role,
            email,
            tokenType
        },
        JWT_SECRET,
        { expiresIn }
    );
};

export const generateAccessToken = (userId, role, email) => {
    return generateToken(userId, role, email, 'access');
};

export const generateRefreshToken = (userId, role, email) => {
    return generateToken(userId, role, email, 'refresh');
};

export const verifyToken = (token) => {
    try {
        return jwt.verify(token, JWT_SECRET);
    } catch (error) {
        throw new Error('Invalid token');
    }
};

export const decodeToken = (token) => {
    try {
        return jwt.decode(token);
    } catch (error) {
        return null;
    }
};
