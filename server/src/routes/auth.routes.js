import express from "express";
import { register , login , getMe , logout} from "../controllers/auth.controller.js";
import authenticateUser from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/me" , authenticateUser , getMe);
router.post("/register", register);
router.post("/login" , login);
router.post("/logout" , logout);

export default router;
