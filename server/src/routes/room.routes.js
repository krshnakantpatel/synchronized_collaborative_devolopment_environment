import express from "express";
import authenticateUser from "../middleware/auth.middleware.js";
import {
  createRoomController,
  joinRoomController,
  getMyRoomsController,
  getRoomDetailsController, 
  closeRoomController,
  updateMemberRoleController,
  removeMemberController,
  leaveRoomController
} from "../controllers/room.controller.js";

const router = express.Router();

router.post("/", authenticateUser, createRoomController);
router.post("/join" , authenticateUser , joinRoomController);
router.get("/myrooms", authenticateUser, getMyRoomsController);
router.get("/:roomId", authenticateUser, getRoomDetailsController);
router.patch("/:roomId/close" , authenticateUser , closeRoomController);
router.patch("/:roomId/members/:memberId/role", authenticateUser, updateMemberRoleController);
router.delete("/:roomId/members/:memberId", authenticateUser, removeMemberController);
router.delete("/:roomId/leave", authenticateUser, leaveRoomController);

export default router;