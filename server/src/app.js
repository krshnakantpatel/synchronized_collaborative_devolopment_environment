import express from "express";
import pool from "./config/database.js";
import cors from "cors";
import cookieParser from "cookie-parser";

import authRoutes from "./routes/auth.routes.js";
import roomRoutes from "./routes/room.routes.js";

const app = express();

app.use(cors({
    origin : process.env.CLIENT_URL,
    credentials : true,
}));
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());

app.use("/api/auth" , authRoutes);
app.use("/api/rooms", roomRoutes);

app.get("/api/health", async (req, res) => {
    try{
        await pool.query("SELECT 1");

        res.status(200).json({
            success : true,
            message : "Database connection is healthy",
            database : "connected",
        });
    } catch (error) {
        console.error("Database connection error: ", error.message);

        res.status(503).json({
            success : false,
            message : "Database connection unavailable",
        });
    }
});

export default app;