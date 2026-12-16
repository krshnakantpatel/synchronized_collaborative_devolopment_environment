import { z } from "zod";
import { 
  createRoom,
  joinRoom, 
  getMyRooms, 
  getRoomDetails, 
  closeRoom,
  updateMemberRole,
  removeMember,
  leaveRoom
} from "../services/room.service.js";

const createRoomSchema = z.object({
  name: z.string().trim().min(1).max(100),
});

export const createRoomController = async (req, res) => {
  try {
    const validation = createRoomSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid room name",
      });
    }

    const room = await createRoom({
      name: validation.data.name,
      ownerId: req.user.id,
    });

    return res.status(201).json({
      success: true,
      message: "Room created successfully",
      room,
    });

  } catch (error) {
    console.error("Create room error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to create room",
    });
  }
};


const joinRoomSchema = z.object({
  joinCode: z.string()
    .trim()
    .length(12)
    .regex(/^[A-Za-z0-9_-]+$/),
});

export const joinRoomController = async (req, res) => {
  try {
    const validation = joinRoomSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid invitation code format",
      });
    }

    const room = await joinRoom({
      joinCode: validation.data.joinCode,
      userId: req.user.id,
    });

    return res.status(200).json({
      success: true,
      message: "Joined room successfully",
      room,
    });

  } catch (error) {
    console.error("Join room error:", error.message);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode
        ? error.message
        : "Failed to join room",
    });
  }
};

export const getMyRoomsController = async (req, res) => {
  try {
    const rooms = await getMyRooms(req.user.id);

    return res.status(200).json({
      success: true,
      count: rooms.length,
      rooms,
    });
  } catch (error) {
    console.error("Get my rooms error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch rooms",
    });
  }
};

export const getRoomDetailsController = async (req, res) => {
  try {
    const room = await getRoomDetails({
      roomId: req.params.roomId,
      userId: req.user.id,
    });

    return res.status(200).json({
      success: true,
      room,
    });
  } catch (error) {
    console.error("Get room details error:", error.message);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode
        ? error.message
        : "Failed to fetch room details",
    });
  }
};

export const closeRoomController = async (req, res) => {
  try {
    const room = await closeRoom({
      roomId: req.params.roomId,
      userId: req.user.id,
    });

    return res.status(200).json({
      success: true,
      message: "Room closed successfully",
      room,
    });
  } catch (error) {
    console.error("Close room error:", error.message);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode
        ? error.message
        : "Failed to close room",
    });
  }
};

const updateMemberRoleSchema = z.object({
  role: z.enum(["editor", "viewer"]),
});

export const updateMemberRoleController = async (req, res) => {
  try {
    const validation = updateMemberRoleSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Role must be either editor or viewer",
      });
    }

    const member = await updateMemberRole({
      roomId: req.params.roomId,
      ownerId: req.user.id,
      memberId: req.params.memberId,
      role: validation.data.role,
    });

    return res.status(200).json({
      success: true,
      message: "Member role updated successfully",
      member,
    });
  } catch (error) {
    console.error("Update member role error:", error.message);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode
        ? error.message
        : "Failed to update member role",
    });
  }
};

export const removeMemberController = async (req, res) => {
  try {
    const member = await removeMember({
      roomId: req.params.roomId,
      ownerId: req.user.id,
      memberId: req.params.memberId,
    });

    return res.status(200).json({
      success: true,
      message: "Member removed successfully",
      member,
    });
  } catch (error) {
    console.error("Remove member error:", error.message);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode
        ? error.message
        : "Failed to remove member",
    });
  }
};

export const leaveRoomController = async (req, res) => {
  try {
    const result = await leaveRoom({
      roomId: req.params.roomId,
      userId: req.user.id,
    });

    return res.status(200).json({
      success: true,
      message: "You have left the room successfully",
      userId: result.user_id,
    });
  } catch (error) {
    console.error("Leave room error:", error.message);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.statusCode
        ? error.message
        : "Failed to leave room",
    });
  }
};