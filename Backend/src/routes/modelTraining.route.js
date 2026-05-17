import { Router } from "express";
import {
  createModelVersion,
  createTrainingJob,
  getModelVersions,
  getTrainingJobs,
  updateModelVersion,
  updateTrainingJob
} from "../controllers/modelTrainingController.js";
import { requireAdmin, verifyJWT } from "../middlewares/auth.middleware.js";

const router = Router();

router.use(verifyJWT);
router.use(requireAdmin);

router.route("/jobs")
  .get(getTrainingJobs)
  .post(createTrainingJob);

router.route("/jobs/:jobId")
  .patch(updateTrainingJob);

router.route("/versions")
  .get(getModelVersions)
  .post(createModelVersion);

router.route("/versions/:versionId")
  .patch(updateModelVersion);

export default router;