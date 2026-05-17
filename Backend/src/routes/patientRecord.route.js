import { Router } from "express";
import {
  createPatientRecord,
  deletePatientRecord,
  getPatientRecordById,
  getPatientRecords,
  updatePatientRecord
} from "../controllers/patientRecordController.js";
import { requireDoctorOrAdmin, verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

router.use(verifyJWT);
router.use(requireDoctorOrAdmin);

router.route("/")
  .get(getPatientRecords)
  .post(createPatientRecord);

router.route("/:recordId")
  .get(getPatientRecordById)
  .patch(updatePatientRecord)
  .delete(deletePatientRecord);

export default router;