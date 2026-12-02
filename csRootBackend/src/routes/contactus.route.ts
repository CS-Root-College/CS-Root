import { Router } from "express";
import verifyJWT from "../middlewares/auth.middleware";
import { createContact, deleteContact, getAllContacts, getContactById } from "../controllers/contactUs.controller";
import { adminOnly } from "../middlewares/admin.middleware";

const router = Router();

router.post("/create-contact", createContact);
router.get("/get-all-contacts", verifyJWT, adminOnly, getAllContacts);
router.get("/get-contact/:id", verifyJWT, adminOnly, getContactById);
router.delete("/delete-contact/:id", verifyJWT, adminOnly, deleteContact);

export default router;