import { Pool } from "pg";
import dotenv from "dotenv";

dotenv.config();

const databaseUrl = process.env.DATABASE_URL;
const ssl = process.env.DB_SSL === "true"
    ? {
        rejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== "false"
    }
    : undefined;

if (!databaseUrl && (!process.env.DB_HOST || !process.env.DB_NAME || !process.env.DB_USER || !process.env.DB_PASSWORD)) {
    throw new Error("Set DATABASE_URL or all DB_HOST, DB_NAME, DB_USER and DB_PASSWORD values.");
}

const pool = new Pool(databaseUrl
    ? {
        connectionString: databaseUrl,
        ssl,
        connectionTimeoutMillis: 10000
    }
    : {
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT || 5432),
        database: process.env.DB_NAME,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        ssl,
        connectionTimeoutMillis: 10000
    }
);

pool.on("connect", () => {
    console.log("Connected to PostgreSQL database.");
});

pool.on("error", (error) => {
    console.error("Unexpected PostgreSQL pool error:", error);
});

export default pool;