import "dotenv/config";
import { createServer } from "node:http";
import app from "./app.js";
import pool from "./config/database.js";
import initializeServer from "./sockets/socket.server.js";

const PORT = process.env.PORT;

const httpServer = createServer(app);

const io = initializeServer(httpServer);

const startServer = async () => {
    try{
        await pool.query("SELECT 1");

        console.log("Neon postgresSql connected successfully");

        httpServer.listen(PORT , () => {
            console.log(`Server is running on port : ${PORT}`);
        })
    } catch(error) {
        console.error("Failed to start server : " , error.message);
        await pool.end();
        process.exit(1);
    }
}

startServer();
