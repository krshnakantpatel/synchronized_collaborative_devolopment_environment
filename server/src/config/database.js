import pg from "pg";
import dotenv from "dotenv";

dotenv.config();

const {Pool} = pg;

if(!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is missing in the environment variables");
}

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000,
});

pool.on("error" , (error) => {
    console.error("Unexpected database pool error: " , error.message);
});

export default pool;