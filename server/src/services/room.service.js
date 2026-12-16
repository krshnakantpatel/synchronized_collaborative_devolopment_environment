import pool from "../config/database.js";
import crypto from "node:crypto";

export const createRoom = async ({ name, ownerId }) => {
  const client = await pool.connect();

  const joinCode = crypto
    .randomBytes(9)
    .toString("base64url")
    .toUpperCase();

  const joinCodeHash = crypto
    .createHash("sha256")
    .update(joinCode)
    .digest("hex");

  try {
    await client.query("BEGIN");

    const roomResult = await client.query(
      `INSERT INTO rooms (name, owner_id, join_code_hash)
       VALUES ($1, $2, $3)
       RETURNING id, name, owner_id, is_active, created_at`,
      [name, ownerId, joinCodeHash]
    );

    const room = roomResult.rows[0];

    await client.query(
      `INSERT INTO room_members (room_id, user_id, role)
       VALUES ($1, $2, $3)`,
      [room.id, ownerId, "owner"]
    );

    await client.query("COMMIT");

    return {
      ...room,
      joinCode,
    };

  } catch (error) {
    await client.query("ROLLBACK");
    throw error;

  } finally {
    client.release();
  }
};


export const joinRoom = async ({ joinCode, userId }) => {
  const client = await pool.connect();

  const normalizedCode = joinCode.trim().toUpperCase();

  const joinCodeHash = crypto
    .createHash("sha256")
    .update(normalizedCode)
    .digest("hex");

  try {
    await client.query("BEGIN");

    // Find an active room and lock it during this transaction.
    const roomResult = await client.query(
      `SELECT id, name, owner_id, is_active
       FROM rooms
       WHERE join_code_hash = $1 AND is_active = TRUE
       FOR UPDATE`,
      [joinCodeHash]
    );

    if (roomResult.rows.length === 0) {
      const error = new Error("Invalid or inactive invitation code");
      error.statusCode = 404;
      throw error;
    }

    const room = roomResult.rows[0];

    const memberResult = await client.query(
      `INSERT INTO room_members (room_id, user_id, role)
       VALUES ($1, $2, 'viewer')
       RETURNING role, joined_at`,
      [room.id, userId]
    );

    await client.query("COMMIT");

    return {
      id: room.id,
      name: room.name,
      owner_id: room.owner_id,
      role: memberResult.rows[0].role,
      joined_at: memberResult.rows[0].joined_at,
    };

  } catch (error) {
    await client.query("ROLLBACK");

    if (error.code === "23505") {
      const conflictError = new Error("You are already a member of this room");
      conflictError.statusCode = 409;
      throw conflictError;
    }

    throw error;

  } finally {
    client.release();
  }
};

export const getMyRooms = async (userId) => {
  const result = await pool.query(
    `SELECT
       r.id,
       r.name,
       r.owner_id,
       r.created_at,
       rm.role,
       rm.joined_at
     FROM room_members rm
     INNER JOIN rooms r ON r.id = rm.room_id
     WHERE rm.user_id = $1
       AND r.is_active = TRUE
     ORDER BY rm.joined_at DESC`,
    [userId]
  );

  return result.rows;
};

export const getRoomDetails = async ({ roomId, userId }) => {
  // Verify that the room exists, is active, and the user is a member.
  const roomResult = await pool.query(
    `SELECT
       r.id,
       r.name,
       r.owner_id,
       r.created_at,
       r.updated_at,
       rm.role AS current_user_role
     FROM rooms r
     INNER JOIN room_members rm ON rm.room_id = r.id
     WHERE r.id = $1
       AND rm.user_id = $2
       AND r.is_active = TRUE`,
    [roomId, userId]
  );

  if (roomResult.rows.length === 0) {
    const error = new Error("Room not found or access denied");
    error.statusCode = 404;
    throw error;
  }

  const room = roomResult.rows[0];

  const membersResult = await pool.query(
    `SELECT
       u.id,
       u.username,
       rm.role,
       rm.joined_at
     FROM room_members rm
     INNER JOIN users u ON u.id = rm.user_id
     WHERE rm.room_id = $1
     ORDER BY
       CASE rm.role
         WHEN 'owner' THEN 1
         WHEN 'editor' THEN 2
         WHEN 'viewer' THEN 3
       END,
       rm.joined_at ASC`,
    [roomId]
  );

  return {
    ...room,
    members: membersResult.rows,
  };
};

export const closeRoom = async ({ roomId, userId }) => {
  const result = await pool.query(
    `UPDATE rooms
     SET is_active = FALSE,
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $1
       AND owner_id = $2
       AND is_active = TRUE
     RETURNING id, name, is_active, updated_at`,
    [roomId, userId]
  );

  if (result.rows.length === 0) {
    const error = new Error(
      "Room not found, already closed, or you are not the owner"
    );
    error.statusCode = 404;
    throw error;
  }

  return result.rows[0];
};

export const updateMemberRole = async ({
  roomId,
  ownerId,
  memberId,
  role,
}) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Verify room ownership and lock the room.
    const roomResult = await client.query(
      `SELECT id, owner_id, is_active
       FROM rooms
       WHERE id = $1
       FOR UPDATE`,
      [roomId]
    );

    if (roomResult.rows.length === 0) {
      const error = new Error("Room not found");
      error.statusCode = 404;
      throw error;
    }

    const room = roomResult.rows[0];

    if (room.owner_id !== ownerId) {
      const error = new Error("Only the room owner can update member roles");
      error.statusCode = 403;
      throw error;
    }

    if (!room.is_active) {
      const error = new Error("Cannot update members of a closed room");
      error.statusCode = 409;
      throw error;
    }

    // Check whether the target user is a member.
    const memberResult = await client.query(
      `SELECT role
       FROM room_members
       WHERE room_id = $1 AND user_id = $2`,
      [roomId, memberId]
    );

    if (memberResult.rows.length === 0) {
      const error = new Error("Member not found in this room");
      error.statusCode = 404;
      throw error;
    }

    if (memberResult.rows[0].role === "owner") {
      const error = new Error("Cannot change the owner's role");
      error.statusCode = 400;
      throw error;
    }

    const updateResult = await client.query(
      `UPDATE room_members
       SET role = $1
       WHERE room_id = $2 AND user_id = $3
       RETURNING user_id, role`,
      [role, roomId, memberId]
    );

    await client.query("COMMIT");

    return updateResult.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const removeMember = async ({
  roomId,
  ownerId,
  memberId,
}) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const roomResult = await client.query(
      `SELECT id, owner_id, is_active
       FROM rooms
       WHERE id = $1
       FOR UPDATE`,
      [roomId]
    );

    if (roomResult.rows.length === 0) {
      const error = new Error("Room not found");
      error.statusCode = 404;
      throw error;
    }

    const room = roomResult.rows[0];

    if (room.owner_id !== ownerId) {
      const error = new Error("Only the room owner can remove members");
      error.statusCode = 403;
      throw error;
    }

    if (!room.is_active) {
      const error = new Error("Cannot remove members from a closed room");
      error.statusCode = 409;
      throw error;
    }

    const memberResult = await client.query(
      `DELETE FROM room_members
       WHERE room_id = $1
         AND user_id = $2
         AND role <> 'owner'
       RETURNING user_id`,
      [roomId, memberId]
    );

    if (memberResult.rows.length === 0) {
      const error = new Error("Member not found or cannot be removed");
      error.statusCode = 404;
      throw error;
    }

    await client.query("COMMIT");

    return memberResult.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const leaveRoom = async ({ roomId, userId }) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Lock the room to prevent concurrent membership changes.
    const roomResult = await client.query(
      `SELECT id, owner_id, is_active
       FROM rooms
       WHERE id = $1
       FOR UPDATE`,
      [roomId]
    );

    if (roomResult.rows.length === 0) {
      const error = new Error("Room not found");
      error.statusCode = 404;
      throw error;
    }

    const room = roomResult.rows[0];

    if (!room.is_active) {
      const error = new Error("This room is already closed");
      error.statusCode = 409;
      throw error;
    }

    if (room.owner_id === userId) {
      const error = new Error(
        "Room owner cannot leave. Close the room instead."
      );
      error.statusCode = 403;
      throw error;
    }

    const result = await client.query(
      `DELETE FROM room_members
       WHERE room_id = $1
         AND user_id = $2
       RETURNING user_id`,
      [roomId, userId]
    );

    if (result.rows.length === 0) {
      const error = new Error("You are not a member of this room");
      error.statusCode = 404;
      throw error;
    }

    await client.query("COMMIT");

    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};