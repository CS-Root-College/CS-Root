
import mongoose, { Document, Schema } from "mongoose";

export interface IContactUs extends Document {
    fullname: string;
    email: string;
    subject: string;
    message: string;
}
0
const contactusSchema = new Schema<IContactUs>(
    {
        fullname: {
            type: String,
            required: true,
            trim: true,
            minlength: 2,
            maxlength: 100,
        },

        email: {
            type: String,
            required: true,
            trim: true,
            lowercase: true,
            maxlength: 254,
        },

        subject: {
            type: String,
            required: true,
            trim: true,
            minlength: 3,
            maxlength: 150,
        },

        message: {
            type: String,
            required: true,
            trim: true,
            minlength: 10,
            maxlength: 5000,
        },
    },
    {
        timestamps: true,
    }
);

export const ContactUs = mongoose.model<IContactUs>(
    "ContactUs",
    contactusSchema
);
