import { verifyToken } from '../config/jwt.js';

export const authenticateToken = async (req, res, next) => {
    try {
        const authHeader = req.headers['authorization'];
        const token = authHeader;

        if (!token) {
            return res.status(401).json({ 
                success: false,
                message: 'Authorization token required' 
            });
        }
        
        const decoded = verifyToken(token);
        req.user = {
            userId: decoded.userId,
            role: decoded.role,
            email: decoded.email
        };
        
        next();
    } catch (error) {
        console.log("error in authenticateToken...", error);
        return res.status(403).json({ 
            success: false,
            message: 'Invalid token' 
        });
    }
};

export const requireRole = (roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ 
                success: false,
                message: 'Authentication required' 
            });
        }
        
        if (!roles.includes(req.user.role)) {
            return res.status(403).json({ 
                success: false,
                message: 'Insufficient permissions' 
            });
        }
        
        next();
    };
};

// Require admin role
export const requireAdmin = requireRole(['admin']);

// Require HR or Admin role
export const requireHR = requireRole(['admin', 'hr']);

// Require any authenticated user
export const requireAuth = (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({ 
            success: false,
            message: 'Authentication required' 
        });
    }
    next();
};
