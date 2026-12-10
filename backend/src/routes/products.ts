
import { Router, Request, Response } from "express";
import pool from "../config/db";
import {
    authenticateToken,
    requireAdmin
} from "../middleware/authMiddleware";

const router = Router();

// GET ACTIVE PRODUCTS - CUSTOMER SHOP
router.get("/", async (_req: Request, res: Response) => {
    try {
        const result = await pool.query(
            `SELECT id, name, category, price
             FROM products
             WHERE is_active = TRUE
             ORDER BY name ASC`
        );

        return res.json(result.rows);
    } catch (error) {
        console.error("Products error:", error);
        return res.status(500).json({
            message: "Unable to retrieve products."
        });
    }
});

// GET ALL PRODUCTS - ADMIN ONLY
router.get(
    "/admin",
    authenticateToken,
    requireAdmin,
    async (_req: Request, res: Response) => {
        try {
            const result = await pool.query(
                `SELECT id, name, category, price, is_active
                 FROM products
                 ORDER BY id DESC`
            );

            return res.json(result.rows);
        } catch (error) {
            console.error("Admin products error:", error);
            return res.status(500).json({
                message: "Unable to retrieve products."
            });
        }
    }
);

// ADD PRODUCT - ADMIN ONLY
router.post(
    "/",
    authenticateToken,
    requireAdmin,
    async (req: Request, res: Response) => {
        const { name, category, price } = req.body;

        if (
            typeof name !== "string" ||
            typeof category !== "string" ||
            !name.trim() ||
            !category.trim() ||
            price === undefined ||
            price === null ||
            price === "" ||
            !Number.isFinite(Number(price)) ||
            Number(price) < 0 ||
            Number(price) > 99999999.99 ||
            name.trim().length > 150 ||
            category.trim().length > 80
        ) {
            return res.status(400).json({
                message: "Enter a valid product name, category and price."
            });
        }

        try {
            const result = await pool.query(
                `INSERT INTO products (name, category, price, is_active)
                 VALUES ($1, $2, $3, TRUE)
                 RETURNING id, name, category, price, is_active`,
                [name.trim(), category.trim(), Number(price).toFixed(2)]
            );

            return res.status(201).json({
                message: "Product added successfully!",
                product: result.rows[0]
            });
        } catch (error) {
            if (
                typeof error === "object" &&
                error !== null &&
                "code" in error &&
                error.code === "23505"
            ) {
                return res.status(409).json({
                    message: "A product with this name and category already exists."
                });
            }
            console.error("Add product error:", error);
            return res.status(500).json({
                message: "Unable to add product. Please try again."
            });
        }
    }
);

// EDIT PRODUCT - ADMIN ONLY
router.put(
    "/:id",
    authenticateToken,
    requireAdmin,
    async (req: Request, res: Response) => {
        const id = Number(req.params.id);
        const { name, category, price } = req.body;

        if (
            !Number.isInteger(id) ||
            id <= 0 ||
            typeof name !== "string" ||
            typeof category !== "string" ||
            !name.trim() ||
            !category.trim() ||
            price === undefined ||
            price === null ||
            price === "" ||
            !Number.isFinite(Number(price)) ||
            Number(price) < 0 ||
            Number(price) > 99999999.99 ||
            name.trim().length > 150 ||
            category.trim().length > 80
        ) {
            return res.status(400).json({
                message: "Enter valid product details."
            });
        }

        try {
            const result = await pool.query(
                `UPDATE products
                 SET name = $1, category = $2, price = $3
                 WHERE id = $4
                 RETURNING id, name, category, price, is_active`,
                [name.trim(), category.trim(), Number(price).toFixed(2), id]
            );

            if (result.rows.length === 0) {
                return res.status(404).json({
                    message: "Product not found."
                });
            }

            return res.json({
                message: "Product updated successfully!",
                product: result.rows[0]
            });
        } catch (error) {
            console.error("Update product error:", error);
            return res.status(500).json({
                message: "Unable to update product."
            });
        }
    }
);

// ACTIVATE / DEACTIVATE PRODUCT - ADMIN ONLY
router.patch(
    "/:id/status",
    authenticateToken,
    requireAdmin,
    async (req: Request, res: Response) => {
        const id = Number(req.params.id);
        const { is_active } = req.body;

        if (
            !Number.isInteger(id) ||
            id <= 0 ||
            typeof is_active !== "boolean"
        ) {
            return res.status(400).json({
                message: "A valid product ID and status are required."
            });
        }

        try {
            const result = await pool.query(
                `UPDATE products
                 SET is_active = $1
                 WHERE id = $2
                 RETURNING id, name, category, price, is_active`,
                [is_active, id]
            );

            if (result.rows.length === 0) {
                return res.status(404).json({
                    message: "Product not found."
                });
            }

            return res.json({
                message: "Product status updated successfully!",
                product: result.rows[0]
            });
        } catch (error) {
            console.error("Product status error:", error);
            return res.status(500).json({
                message: "Unable to update product status."
            });
        }
    }
);

export default router;

