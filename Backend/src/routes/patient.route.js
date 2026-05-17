import { Router } from "express";
import {
    createPatient,
    deletePatient,
    getPatientById,
    getPatients,
    updatePatient
} from "../controllers/patientController.js";
import { authorizeRoles, verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

router.use(verifyJWT);

router.route("/")
.post(authorizeRoles("ADMIN"),createPatient)
.get(authorizeRoles("ADMIN","DOCTOR"),getPatients);

router.route("/:patientId")
.get(authorizeRoles("ADMIN","DOCTOR"),getPatientById)
.patch(authorizeRoles("ADMIN"),updatePatient)
.delete(authorizeRoles("ADMIN"),deletePatient);

export default router;