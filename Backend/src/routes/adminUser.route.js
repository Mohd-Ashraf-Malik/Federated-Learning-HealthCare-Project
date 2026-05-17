import { Router } from "express";
import {
  getDoctors,
  getUsers,
  updateUserStatus
} from "../controllers/adminUserController.js";
import { requireAdmin, verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

router.use(verifyJWT);
router.use(requireAdmin);

router.route("/doctors").get(getDoctors);
router.route("/users").get(getUsers);
router.route("/users/:userId").patch(updateUserStatus);

export default router;