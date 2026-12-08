
import mongoose, { Schema } from "mongoose";

export const SYLLABUS_SUBJECTS = [
    "DSA",
    "DBMS",
    "OS",
    "CN",
    "OOPS",
] as const;

export type SyllabusSubject =
    (typeof SYLLABUS_SUBJECTS)[number];

export interface ISyllabusTopic {
    topicNumber: number;
    name: string;
    timeRequired: number;
    link: string;
}

export interface ISyllabusSection {
    sectionNumber: number;
    name: string;
    undersectionNumber?: number;
    topics: ISyllabusTopic[];
}

export interface ISyllabus {
    subject: SyllabusSubject;
    sections: ISyllabusSection[];
}

const topicSchema = new Schema<ISyllabusTopic>({
    topicNumber: {
        type: Number,
        required: true,
    },

    name: {
        type: String,
        required: true,
        trim: true,
        minlength: 2,
        maxlength: 150,
    },

    timeRequired: {
        type: Number,
        required: true,
        min: 1,
    },

    link: {
        type: String,
        required: true,
    },
});

const sectionSchema = new Schema<ISyllabusSection>({
    sectionNumber: {
        type: Number,
        required: true,
    },

    name: {
        type: String,
        required: true,
        trim: true,
        minlength: 2,
        maxlength: 150,
    },

    undersectionNumber: {
        type: Number,
        min: 1,
    },

    topics: {
        type: [topicSchema],
        default: [],
    },
});

const syllabusSchema = new Schema<ISyllabus>(
    {
        subject: {
            type: String,
            required: true,
            enum: SYLLABUS_SUBJECTS,
            unique: true,
        },

        sections: {
            type: [sectionSchema],
            default: [],
            validate: {
                validator: (sections: ISyllabusSection[]) =>
                    sections.length <= 5,

                message:
                    "A subject cannot have more than 5 sections.",
            },
        },
    },
    {
        timestamps: true,
    }
);

export const Syllabus = mongoose.model<ISyllabus>(
    "Syllabus",
    syllabusSchema
);
