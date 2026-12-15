
import pool from "../config/database.js";
import bcrypt from "bcrypt";

export const registerUser = async ({ username, email, password }) => {
  const normalizedUsername = username.trim().toLowerCase();
  const normalizedEmail = email.trim().toLowerCase();

  const passwordHash = await bcrypt.hash(password, 12);

  try {
    const result = await pool.query(
      `INSERT INTO users (username, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, username, email, created_at`,
      [normalizedUsername, normalizedEmail, passwordHash]
    );

    return result.rows[0];

  } catch (error) {

    if (error.code === "23505") {
      if (error.constraint === "users_email_key") {
        const err = new Error("Email is already registered");
        err.statusCode = 409;
        throw err;
      }

      if (error.constraint === "users_username_key") {
        const err = new Error("Username is already taken");
        err.statusCode = 409;
        throw err;
      }
    }

    throw error;
  }
};

export const loginUser = async ({ email, password }) => {
  const normalizedEmail = email.trim().toLowerCase();

  const result = await pool.query(
    `SELECT id, username, email, password_hash
     FROM users
     WHERE email = $1`,
    [normalizedEmail]
  );

  const user = result.rows[0];

  if (!user) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  const isPasswordValid = await bcrypt.compare(
    password,
    user.password_hash
  );

  if (!isPasswordValid) {
    const error = new Error("Invalid email or password");
    error.statusCode = 401;
    throw error;
  }

  return {
    id: user.id,
    username: user.username,
    email: user.email,
  };
};
