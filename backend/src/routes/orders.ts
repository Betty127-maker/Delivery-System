
import { Router, Request, Response } from "express";
import pool from "../config/db";

import {
    authenticateToken,
    requireCustomer,
    requireAdmin,
    requireDriver
} from "../middleware/authMiddleware";

const router = Router();

const DELIVERY_FEE_CENTS = 2500;

const allowedTimeSlots = [
    "09:00-11:00",
    "11:00-13:00",
    "13:00-15:00",
    "15:00-17:00"
];

const allowedStatuses = [
    "confirmed",
    "out_for_delivery",
    "delivered",
    "cancelled"
];

// ==================================================
// CUSTOMER: PLACE AN ORDER
// POST /api/orders
// ==================================================

router.post(
    "/",
    authenticateToken,
    requireCustomer,
    async (req: Request, res: Response) => {
        const customerId = req.user!.userId;

        const {
            customer_name,
            contact_number,
            delivery_address,
            delivery_date,
            delivery_time,
            delivery_notes,
            items
        } = req.body;

        if (
            typeof customer_name !== "string" ||
            !customer_name.trim() ||
            typeof contact_number !== "string" ||
            !contact_number.trim() ||
            typeof delivery_address !== "string" ||
            !delivery_address.trim() ||
            typeof delivery_date !== "string" ||
            typeof delivery_time !== "string" ||
            !Array.isArray(items) ||
            items.length === 0
        ) {
            return res.status(400).json({
                message: "Please provide all required delivery details and cart items."
            });
        }

        if (
            customer_name.trim().length > 100 ||
            contact_number.trim().length > 30 ||
            delivery_address.trim().length > 1000
        ) {
            return res.status(400).json({
                message: "Some delivery details are too long."
            });
        }

        if (!/^\d{4}-\d{2}-\d{2}$/.test(delivery_date)) {
            return res.status(400).json({
                message: "Invalid delivery date."
            });
        }

        const parsedDate = new Date(
            `${delivery_date}T00:00:00.000Z`
        );

        if (
            Number.isNaN(parsedDate.getTime()) ||
            parsedDate.toISOString().slice(0, 10) !== delivery_date
        ) {
            return res.status(400).json({
                message: "Invalid delivery date."
            });
        }

        const today = new Date();

        const todayString = [
            today.getFullYear(),
            String(today.getMonth() + 1).padStart(2, "0"),
            String(today.getDate()).padStart(2, "0")
        ].join("-");

        if (delivery_date < todayString) {
            return res.status(400).json({
                message: "Delivery date cannot be in the past."
            });
        }

        if (!allowedTimeSlots.includes(delivery_time)) {
            return res.status(400).json({
                message: "Please choose a valid delivery time slot."
            });
        }

        if (
            delivery_notes !== undefined &&
            (
                typeof delivery_notes !== "string" ||
                delivery_notes.length > 1000
            )
        ) {
            return res.status(400).json({
                message: "Invalid order notes."
            });
        }

        // Validate products and combine duplicate product IDs.
        const quantities = new Map<number, number>();

        for (const item of items) {
            if (
                !item ||
                !Number.isInteger(item.id) ||
                item.id <= 0 ||
                !Number.isInteger(item.quantity) ||
                item.quantity <= 0 ||
                item.quantity > 100
            ) {
                return res.status(400).json({
                    message: "Invalid product or quantity in your cart."
                });
            }

            const newQuantity =
                (quantities.get(item.id) || 0) + item.quantity;

            if (newQuantity > 100) {
                return res.status(400).json({
                    message: "The quantity for a product cannot exceed 100."
                });
            }

            quantities.set(item.id, newQuantity);
        }

        if (quantities.size > 100) {
            return res.status(400).json({
                message: "Your cart contains too many different products."
            });
        }

        const productIds = Array.from(quantities.keys());

        const client = await pool.connect();
        let transactionStarted = false;

        try {
            await client.query("BEGIN");
            transactionStarted = true;

            // Get current product prices from the database.
            const productResult = await client.query(
                `SELECT id, name, price
                 FROM products
                 WHERE id = ANY($1::int[])
                   AND is_active = TRUE
                 FOR SHARE`,
                [productIds]
            );

            if (productResult.rows.length !== productIds.length) {
                await client.query("ROLLBACK");
                transactionStarted = false;

                return res.status(400).json({
                    message: "One or more products are unavailable."
                });
            }

            const productsById = new Map(
                productResult.rows.map((product) => [
                    Number(product.id),
                    product
                ])
            );

            // Calculate product subtotal in cents.
            let subtotalCents = 0;

            const orderItems = productIds.map((id) => {
                const product = productsById.get(id)!;
                const unitPrice = Number(product.price);
                const quantity = quantities.get(id)!;

                if (
                    !Number.isFinite(unitPrice) ||
                    unitPrice < 0
                ) {
                    throw new Error(
                        `Invalid database price for product ${id}`
                    );
                }

                const unitPriceCents = Math.round(
                    unitPrice * 100
                );

                const lineTotalCents =
                    unitPriceCents * quantity;

                subtotalCents += lineTotalCents;

                return {
                    productName: product.name,
                    unitPrice: (
                        unitPriceCents / 100
                    ).toFixed(2),
                    quantity,
                    lineTotal: (
                        lineTotalCents / 100
                    ).toFixed(2)
                };
            });

            // Add the flat R25 delivery fee.
            const deliveryFeeCents = DELIVERY_FEE_CENTS;

            const grandTotalCents =
                subtotalCents + deliveryFeeCents;

            const subtotalAmount = (
                subtotalCents / 100
            ).toFixed(2);

            const deliveryFeeAmount = (
                deliveryFeeCents / 100
            ).toFixed(2);

            const totalAmount = (
                grandTotalCents / 100
            ).toFixed(2);

            // Save order with delivery fee and final total.
            const orderResult = await client.query(
                `INSERT INTO orders (
                    customer_id,
                    customer_name,
                    contact_number,
                    delivery_address,
                    delivery_date,
                    delivery_time,
                    delivery_notes,
                    delivery_fee,
                    total_amount
                )
                VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
                RETURNING
                    id,
                    status,
                    delivery_fee,
                    total_amount,
                    created_at`,
                [
                    customerId,
                    customer_name.trim(),
                    contact_number.trim(),
                    delivery_address.trim(),
                    delivery_date,
                    delivery_time,
                    typeof delivery_notes === "string"
                        ? delivery_notes.trim()
                        : null,
                    deliveryFeeAmount,
                    totalAmount
                ]
            );

            const order = orderResult.rows[0];

            // Save each order item.
            for (const item of orderItems) {
                await client.query(
                    `INSERT INTO order_items (
                        order_id,
                        product_name,
                        unit_price,
                        quantity,
                        line_total
                    )
                    VALUES ($1, $2, $3, $4, $5)`,
                    [
                        order.id,
                        item.productName,
                        item.unitPrice,
                        item.quantity,
                        item.lineTotal
                    ]
                );
            }

            await client.query("COMMIT");
            transactionStarted = false;

            return res.status(201).json({
                message: "Order placed successfully.",
                order: {
                    ...order,
                    subtotal_amount: subtotalAmount,
                    delivery_fee: deliveryFeeAmount,
                    total_amount: totalAmount,
                    items: orderItems
                }
            });

        } catch (error) {
            if (transactionStarted) {
                await client.query("ROLLBACK");
            }

            console.error("Order creation error:", error);

            return res.status(500).json({
                message: "Unable to place your order. Please try again."
            });

        } finally {
            client.release();
        }
    }
);

// ==================================================
// CUSTOMER: VIEW THEIR OWN ORDERS
// GET /api/orders/my-orders
// ==================================================

router.get(
    "/my-orders",
    authenticateToken,
    requireCustomer,
    async (req: Request, res: Response) => {
        try {
            const customerId = req.user!.userId;

            const result = await pool.query(
                `SELECT
                    o.id,
                    o.customer_name,
                    o.delivery_address,
                    TO_CHAR(o.delivery_date, 'YYYY-MM-DD') AS delivery_date,
                    o.delivery_time,
                    o.delivery_fee,
                    o.total_amount,
                    o.status,
                    o.created_at,
                    d.full_name AS driver_name,
                    (
                        SELECT COALESCE(
                            JSON_AGG(
                                JSON_BUILD_OBJECT(
                                    'id', oi.id,
                                    'product_name', oi.product_name,
                                    'unit_price', oi.unit_price,
                                    'quantity', oi.quantity,
                                    'line_total', oi.line_total
                                )
                            ),
                            '[]'::json
                        )
                        FROM order_items oi
                        WHERE oi.order_id = o.id
                    ) AS items
                 FROM orders o
                 LEFT JOIN users d
                    ON d.id = o.assigned_driver_id
                 WHERE o.customer_id = $1
                 ORDER BY o.created_at DESC`,
                [customerId]
            );

            return res.json(result.rows);

        } catch (error) {
            console.error("Customer orders error:", error);

            return res.status(500).json({
                message: "Unable to retrieve your orders."
            });
        }
    }
);

// ==================================================
// ADMIN: VIEW ALL CUSTOMER ORDERS
// GET /api/orders/admin
// ==================================================

router.get(
    "/admin",
    authenticateToken,
    requireAdmin,
    async (_req: Request, res: Response) => {
        try {
            const result = await pool.query(
                `SELECT
                    o.id,
                    o.customer_id,
                    o.customer_name,
                    o.contact_number,
                    o.delivery_address,
                    TO_CHAR(o.delivery_date, 'YYYY-MM-DD') AS delivery_date,
                    o.delivery_time,
                    o.delivery_notes,
                    o.delivery_fee,
                    o.total_amount,
                    o.status,
                    o.assigned_driver_id,
                    d.full_name AS driver_name,
                    o.created_at,
                    (
                        SELECT COALESCE(
                            JSON_AGG(
                                JSON_BUILD_OBJECT(
                                    'id', oi.id,
                                    'product_name', oi.product_name,
                                    'unit_price', oi.unit_price,
                                    'quantity', oi.quantity,
                                    'line_total', oi.line_total
                                )
                            ),
                            '[]'::json
                        )
                        FROM order_items oi
                        WHERE oi.order_id = o.id
                    ) AS items
                 FROM orders o
                 LEFT JOIN users d
                    ON d.id = o.assigned_driver_id
                 ORDER BY o.created_at DESC`
            );

            return res.json(result.rows);

        } catch (error) {
            console.error("Load orders error:", error);

            return res.status(500).json({
                message: "Unable to retrieve orders."
            });
        }
    }
);

// ==================================================
// ADMIN: VIEW ALL REGISTERED DRIVERS
// GET /api/orders/drivers
// ==================================================

router.get(
    "/drivers",
    authenticateToken,
    requireAdmin,
    async (_req: Request, res: Response) => {
        try {
            const result = await pool.query(
                `SELECT id, full_name, email
                 FROM users
                 WHERE role = 'driver'
                 ORDER BY full_name ASC`
            );

            return res.json(result.rows);

        } catch (error) {
            console.error("Load drivers error:", error);

            return res.status(500).json({
                message: "Unable to retrieve drivers."
            });
        }
    }
);

// ==================================================
// ADMIN: ASSIGN A DRIVER TO AN ORDER
// PATCH /api/orders/:id/assign
// ==================================================

router.patch(
    "/:id/assign",
    authenticateToken,
    requireAdmin,
    async (req: Request, res: Response) => {
        const orderId = Number(req.params.id);
        const driverId = req.body.driver_id;

        if (
            !Number.isInteger(orderId) ||
            orderId <= 0 ||
            !Number.isInteger(driverId) ||
            driverId <= 0
        ) {
            return res.status(400).json({
                message: "A valid order ID and driver ID are required."
            });
        }

        const client = await pool.connect();
        let transactionStarted = false;

        try {
            await client.query("BEGIN");
            transactionStarted = true;

            const orderResult = await client.query(
                `SELECT id, status
                 FROM orders
                 WHERE id = $1
                 FOR UPDATE`,
                [orderId]
            );

            if (orderResult.rows.length === 0) {
                await client.query("ROLLBACK");
                transactionStarted = false;

                return res.status(404).json({
                    message: "Order not found."
                });
            }

            if (
                ["delivered", "cancelled"].includes(
                    orderResult.rows[0].status
                )
            ) {
                await client.query("ROLLBACK");
                transactionStarted = false;

                return res.status(400).json({
                    message: "A delivered or cancelled order cannot be assigned."
                });
            }

            const driverResult = await client.query(
                `SELECT id
                 FROM users
                 WHERE id = $1
                   AND role = 'driver'`,
                [driverId]
            );

            if (driverResult.rows.length === 0) {
                await client.query("ROLLBACK");
                transactionStarted = false;

                return res.status(400).json({
                    message: "The selected user is not a driver account."
                });
            }

            const updateResult = await client.query(
                `UPDATE orders
                 SET assigned_driver_id = $1,
                     status = 'assigned'
                 WHERE id = $2
                 RETURNING id, status, assigned_driver_id`,
                [driverId, orderId]
            );

            await client.query("COMMIT");
            transactionStarted = false;

            return res.json({
                message: "Driver assigned successfully.",
                order: updateResult.rows[0]
            });

        } catch (error) {
            if (transactionStarted) {
                await client.query("ROLLBACK");
            }

            console.error("Assign driver error:", error);

            return res.status(500).json({
                message: "Unable to assign the driver."
            });

        } finally {
            client.release();
        }
    }
);

// ==================================================
// ADMIN: UPDATE ORDER STATUS
// PATCH /api/orders/:id/status
// ==================================================

router.patch(
    "/:id/status",
    authenticateToken,
    requireAdmin,
    async (req: Request, res: Response) => {
        const orderId = Number(req.params.id);
        const newStatus = req.body.status;

        if (
            !Number.isInteger(orderId) ||
            orderId <= 0 ||
            typeof newStatus !== "string" ||
            !allowedStatuses.includes(newStatus)
        ) {
            return res.status(400).json({
                message: "Invalid order ID or order status."
            });
        }

        try {
            const currentResult = await pool.query(
                `SELECT id, status, assigned_driver_id
                 FROM orders
                 WHERE id = $1`,
                [orderId]
            );

            if (currentResult.rows.length === 0) {
                return res.status(404).json({
                    message: "Order not found."
                });
            }

            const currentOrder = currentResult.rows[0];

            if (
                ["delivered", "cancelled"].includes(currentOrder.status)
            ) {
                return res.status(400).json({
                    message: "This order is already closed."
                });
            }

            if (
                ["out_for_delivery", "delivered"].includes(newStatus) &&
                !currentOrder.assigned_driver_id
            ) {
                return res.status(400).json({
                    message: "Assign a driver before updating this status."
                });
            }

            const result = await pool.query(
                `UPDATE orders
                 SET status = $1
                 WHERE id = $2
                 RETURNING id, status, assigned_driver_id`,
                [newStatus, orderId]
            );

            return res.json({
                message: "Order status updated successfully.",
                order: result.rows[0]
            });

        } catch (error) {
            console.error("Update order status error:", error);

            return res.status(500).json({
                message: "Unable to update the order status."
            });
        }
    }
);

// ==================================================
// DRIVER: VIEW ONLY THEIR OWN ASSIGNED DELIVERIES
// GET /api/orders/driver
// ==================================================

router.get(
    "/driver",
    authenticateToken,
    requireDriver,
    async (req: Request, res: Response) => {
        try {
            const driverId = req.user!.userId;

            const result = await pool.query(
                `SELECT
                    o.id,
                    o.customer_name,
                    o.contact_number,
                    o.delivery_address,
                    TO_CHAR(o.delivery_date, 'YYYY-MM-DD') AS delivery_date,
                    o.delivery_time,
                    o.delivery_notes,
                    o.delivery_fee,
                    o.total_amount,
                    o.status,
                    o.created_at,
                    (
                        SELECT COALESCE(
                            JSON_AGG(
                                JSON_BUILD_OBJECT(
                                    'id', oi.id,
                                    'product_name', oi.product_name,
                                    'quantity', oi.quantity,
                                    'line_total', oi.line_total
                                )
                            ),
                            '[]'::json
                        )
                        FROM order_items oi
                        WHERE oi.order_id = o.id
                    ) AS items
                 FROM orders o
                 WHERE o.assigned_driver_id = $1
                 ORDER BY o.delivery_date ASC, o.created_at ASC`,
                [driverId]
            );

            return res.json(result.rows);

        } catch (error) {
            console.error("Driver deliveries error:", error);

            return res.status(500).json({
                message: "Unable to retrieve assigned deliveries."
            });
        }
    }
);

// ==================================================
// DRIVER: UPDATE THEIR OWN DELIVERY STATUS
// PATCH /api/orders/:id/driver-status
// ==================================================

router.patch(
    "/:id/driver-status",
    authenticateToken,
    requireDriver,
    async (req: Request, res: Response) => {
        const orderId = Number(req.params.id);
        const newStatus = req.body.status;
        const driverId = req.user!.userId;

        if (
            !Number.isInteger(orderId) ||
            orderId <= 0 ||
            typeof newStatus !== "string" ||
            !["out_for_delivery", "delivered"].includes(newStatus)
        ) {
            return res.status(400).json({
                message: "Invalid order ID or delivery status."
            });
        }

        try {
            const result = await pool.query(
                `UPDATE orders
                 SET status = $1
                 WHERE id = $2
                   AND assigned_driver_id = $3
                   AND (
                        (
                            $1 = 'out_for_delivery'
                            AND status IN ('assigned', 'confirmed')
                        )
                        OR
                        (
                            $1 = 'delivered'
                            AND status = 'out_for_delivery'
                        )
                   )
                 RETURNING id, status`,
                [newStatus, orderId, driverId]
            );

            if (result.rows.length === 0) {
                return res.status(400).json({
                    message: "This delivery cannot be updated. Check its assignment and current status."
                });
            }

            return res.json({
                message: "Delivery status updated successfully.",
                order: result.rows[0]
            });

        } catch (error) {
            console.error("Driver status update error:", error);

            return res.status(500).json({
                message: "Unable to update delivery status."
            });
        }
    }
);

export default router;



