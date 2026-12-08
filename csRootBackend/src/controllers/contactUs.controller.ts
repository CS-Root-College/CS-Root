import type { Request, Response } from "express";
import mongoose from "mongoose";
import type { AuthenticatedRequest } from "../middlewares/auth.middleware";
import apiError from "../utils/apiError";
import apiResponse from "../utils/apiResponse";
import { ContactUs } from "../models/contactUs.model";

const createContact = async (req: Request, res: Response) => {
    const { fullname, email, subject, message } = req.body;

    if (
        typeof fullname !== "string" ||
        !fullname.trim()
    ) {
        throw new apiError(400, "Full name is required!");
    }

    if (
        typeof email !== "string" ||
        !email.trim()
    ) {
        throw new apiError(400, "Email is required!");
    }

    if (
        typeof subject !== "string" ||
        !subject.trim()
    ) {
        throw new apiError(400, "Subject is required!");
    }

    if (
        typeof message !== "string" ||
        !message.trim()
    ) {
        throw new apiError(400, "Message is required!");
    }

    const contact = await ContactUs.create({
        fullname: fullname.trim(),
        email: email.trim().toLowerCase(),
        subject: subject.trim(),
        message: message.trim(),
    });

    return res.status(201).json(
        new apiResponse(
            201,
            "Contact form submitted successfully!"
        )
    );
};

const getAllContacts = async (
    req: AuthenticatedRequest,
    res: Response
) => {
    if (!req.user || req.user.role !== "admin") {
        throw new apiError(403, "Admin access required!");
    }

    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(
        Math.max(Number(req.query.limit) || 10, 1),
        100
    );

    const skip = (page - 1) * limit;

    const [contacts, totalContacts] = await Promise.all([
        ContactUs.find()
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .select("-__v"),

        ContactUs.countDocuments(),
    ]);

    return res.status(200).json(
        new apiResponse(
            200,
            "Contact messages fetched successfully!",
            {
                contacts,
                pagination: {
                    totalContacts,
                    currentPage: page,
                    totalPages: Math.ceil(totalContacts / limit),
                    limit,
                },
            }
        )
    );
};

const getContactById = async (
    req: AuthenticatedRequest,
    res: Response
) => {
    if (!req.user || req.user.role !== "admin") {
        throw new apiError(403, "Admin access required!");
    }

    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
        throw new apiError(400, "Invalid contact ID!");
    }

    const contact = await ContactUs.findById(id).select("-__v");

    if (!contact) {
        throw new apiError(404, "Contact message not found!");
    }

    return res.status(200).json(
        new apiResponse(
            200,
            "Contact message fetched successfully!",
            contact
        )
    );
};

const deleteContact = async (
    req: AuthenticatedRequest,
    res: Response
) => {
    if (!req.user || req.user.role !== "admin") {
        throw new apiError(403, "Admin access required!");
    }

    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
        throw new apiError(400, "Invalid contact ID!");
    }

    const contact = await ContactUs.findByIdAndDelete(id);

    if (!contact) {
        throw new apiError(404, "Contact message not found!");
    }

    return res.status(200).json(
        new apiResponse(
            200,
            "Contact message deleted successfully!"
        )
    );
};

export {
    createContact,
    getAllContacts,
    getContactById,
    deleteContact,
};
