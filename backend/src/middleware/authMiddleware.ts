
import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

type UserRole = "customer" | "driver" | "admin";

// ADD USER INFORMATION TO EXPRESS REQUEST
declare global {
    namespace Express {
        interface Request {
            user?: {
                userId: number;
                role: UserRole;
            };
        }
    }
}

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET || (process.env.NODE_ENV === "production" && JWT_SECRET.length < 32)) {
    throw new Error("Set JWT_SECRET; use at least 32 characters in production.");
}

// VERIFY LOGIN TOKEN
export const authenticateToken = (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            message: "Authentication token is required"
        });
    }

    const token = authHeader.slice(7).trim();

    try {
        const decoded = jwt.verify(token, JWT_SECRET);

        if (typeof decoded === "string") {
            return res.status(401).json({
                message: "Invalid authentication token"
            });
        }

        const userId = decoded.userId;
        const role = decoded.role;

        if (
            typeof userId !== "number" ||
            !Number.isInteger(userId) ||
            userId <= 0 ||
            typeof role !== "string" ||
            !["customer", "driver", "admin"].includes(role)
        ) {
            return res.status(401).json({
                message: "Invalid authentication token"
            });
        }

        req.user = {
            userId,
            role: role as UserRole
        };

        next();

    } catch {
        return res.status(401).json({
            message: "Invalid or expired authentication token"
        });
    }
};

// ALLOW CUSTOMERS ONLY
export const requireCustomer = (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    if (req.user?.role !== "customer") {
        return res.status(403).json({
            message: "Only customers can perform this action"
        });
    }

    next();
};

// ALLOW ADMINISTRATORS ONLY
export const requireAdmin = (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    if (req.user?.role !== "admin") {
        return res.status(403).json({
            message: "Administrator access required"
        });
    }

    next();
};

// ALLOW DRIVERS ONLY
export const requireDriver = (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    if (req.user?.role !== "driver") {
        return res.status(403).json({
            message: "Driver access required"
        });
    }

    next();
};

