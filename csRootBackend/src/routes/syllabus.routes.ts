import { Router } from "express";

import {
    createSyllabus,
    getAllSyllabus,
    getSyllabusBySubject,
    createSection,
    updateSection,
    deleteSection,
    createTopic,
    updateTopic,
    deleteTopic,
} from "../controllers/syllabus.controller";
import { adminOnly } from "../middlewares/admin.middleware";
import verifyJWT from "../middlewares/auth.middleware";

const router = Router();

router.use(verifyJWT);
router.use(adminOnly);

router.post("/", createSyllabus);
router.get("/", getAllSyllabus);
router.get("/:subject", getSyllabusBySubject);

router.post("/:subject/sections", createSection);
router.patch("/:subject/sections/:sectionNumber", updateSection);
router.delete("/:subject/sections/:sectionNumber", deleteSection);

router.post("/:subject/sections/:sectionNumber/topics", createTopic);
router.patch(
    "/:subject/sections/:sectionNumber/topics/:topicNumber",
    updateTopic
);
router.delete(
    "/:subject/sections/:sectionNumber/topics/:topicNumber",
    deleteTopic
);

export default router;