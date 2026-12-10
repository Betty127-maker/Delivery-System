import "dotenv/config";
import express from "express";
import cors from "cors";
import pool from "./config/db";
import authRoutes from "./routes/auth";
import productsRouter from "./routes/products";
import ordersRouter from "./routes/orders";

const app = express();
const PORT = Number(process.env.PORT || 5000);
const isProduction = process.env.NODE_ENV === "production";
const configuredOrigins = process.env.FRONTEND_ORIGINS
    || (isProduction ? "" : "http://localhost:5173");
const allowedOrigins = configuredOrigins
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

if (isProduction && allowedOrigins.length === 0) {
    throw new Error("FRONTEND_ORIGINS must be set in production.");
}

app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true);
            return;
        }

        callback(null, false);
    }
}));
app.use(express.json({ limit: "1mb" }));

app.use("/api/auth", authRoutes);
app.use("/api/orders", ordersRouter);
app.use("/api/products", productsRouter);

app.get("/", (_req, res) => {
    res.send("Delivery System API is running.");
});

app.get("/health", async (_req, res) => {
    try {
        await pool.query("SELECT 1");
        res.json({ status: "ok" });
    } catch (error) {
        console.error("Health check database connection failed:", error);
        res.status(503).json({ status: "unavailable" });
    }
});

app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
});