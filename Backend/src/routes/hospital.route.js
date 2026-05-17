import { Router } from "express";
import {
  createHospital,
  disableHospital,
  getHospitalById,
  getHospitals,
  updateHospital
} from "../controllers/hospitalController.js";
import { requireAdmin, requireDoctorOrAdmin, verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

router.use(verifyJWT);

router.route("/")
  .get(requireDoctorOrAdmin, getHospitals)
  .post(requireAdmin, createHospital);

router.route("/:hospitalId")
  .get(requireDoctorOrAdmin, getHospitalById)
  .patch(requireAdmin, updateHospital)
  .delete(requireAdmin, disableHospital);

export default router;