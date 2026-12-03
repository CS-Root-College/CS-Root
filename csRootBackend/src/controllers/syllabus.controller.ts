import type { Response } from "express";
import type { AuthenticatedRequest } from "../middlewares/auth.middleware";
import apiError from "../utils/apiError";
import apiResponse from "../utils/apiResponse";
import {
    Syllabus,
    SYLLABUS_SUBJECTS,
    type SyllabusSubject,
    type ISyllabusSection,
} from "../models/syllabus.model";

const adminCheck = (req: AuthenticatedRequest) => {
    if (!req.user || req.user.role !== "admin") {
        throw new apiError(403, "Admin access required!");
    }
};

const getSyllabus = async (subject: string) => {
    const syllabus = await Syllabus.findOne({
        subject: subject.toUpperCase() as SyllabusSubject,
    });

    if (!syllabus) {
        throw new apiError(404, "Syllabus not found!");
    }

    return syllabus;
};

const createSlug = (name: string) =>
    name
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-");

const createTopicLink = (
    subject: string,
    sectionNumber: number,
    name: string
) =>
    `https://csroot.in/notes/${subject.toLowerCase()}/${sectionNumber}/${createSlug(name)}`;

const createSyllabus = async (
    req: AuthenticatedRequest,
    res: Response
) => {
    adminCheck(req);

    const { subject } = req.body;
    const subjectName = String(subject).toUpperCase() as SyllabusSubject;

    if (!(SYLLABUS_SUBJECTS as readonly string[]).includes(subjectName)) {
        throw new apiError(400, "Invalid subject!");
    }

    const existing = await Syllabus.findOne({
        subject: subjectName as SyllabusSubject,
    });

    if (existing) {
        throw new apiError(409, "Syllabus already exists!");
    }

    const syllabus = await Syllabus.create({
        subject: subjectName,
        sections: [],
    });

    return res.status(201).json(
        new apiResponse(201, "Syllabus created successfully!", syllabus)
    );
};

const getAllSyllabus = async (
    req: AuthenticatedRequest,
    res: Response
) => {
    adminCheck(req);

    const syllabuses = await Syllabus.find();

    return res.status(200).json(
        new apiResponse(200, "Syllabuses fetched successfully!", syllabuses)
    );
};

const getSyllabusBySubject = async (
    req: AuthenticatedRequest,
    res: Response
) => {
    adminCheck(req);

    const syllabus = await getSyllabus(String(req.params.subject));

    return res.status(200).json(
        new apiResponse(200, "Syllabus fetched successfully!", syllabus)
    );
};

const createSection = async (
    req: AuthenticatedRequest,
    res: Response
) => {
    adminCheck(req);

    const syllabus = await getSyllabus(String(req.params.subject));

    if (syllabus.sections.length >= 5) {
        throw new apiError(400, "A subject cannot have more than 5 sections!");
    }

    const { name, undersectionNumber } = req.body;
    const sectionNumber = syllabus.sections.length + 1;

    syllabus.sections.push({
        sectionNumber,
        name: name.trim(),
        undersectionNumber,
        topics: [],
    });

    await syllabus.save();

    const section = syllabus.sections[syllabus.sections.length - 1];

    return res.status(201).json(
        new apiResponse(201, "Section created successfully!", section)
    );
};

const updateSection = async (
    req: AuthenticatedRequest,
    res: Response
) => {
    adminCheck(req);

    const syllabus = await getSyllabus(String(req.params.subject));
    const sectionNumber = Number(req.params.sectionNumber);

    const section = syllabus.sections.find(
        (item: ISyllabusSection) => item.sectionNumber === sectionNumber
    );

    if (!section) {
        throw new apiError(404, "Section not found!");
    }

    const { name, undersectionNumber } = req.body;

    if (name !== undefined) {
        section.name = name.trim();
    }

    if (undersectionNumber !== undefined) {
        section.undersectionNumber = undersectionNumber;
    }

    await syllabus.save();

    return res.status(200).json(
        new apiResponse(200, "Section updated successfully!", section)
    );
};

const deleteSection = async (
    req: AuthenticatedRequest,
    res: Response
) => {
    adminCheck(req);

    const syllabus = await getSyllabus(String(req.params.subject));
    const sectionNumber = Number(req.params.sectionNumber);

    const index = syllabus.sections.findIndex(
        (item: ISyllabusSection) => item.sectionNumber === sectionNumber
    );

    if (index === -1) {
        throw new apiError(404, "Section not found!");
    }

    syllabus.sections.splice(index, 1);

    syllabus.sections.forEach((section, i) => {
        section.sectionNumber = i + 1;

        if (
            section.undersectionNumber !== undefined &&
            section.undersectionNumber > sectionNumber
        ) {
            section.undersectionNumber -= 1;
        }

        section.topics.forEach((topic) => {
            topic.link = createTopicLink(
                syllabus.subject,
                section.sectionNumber,
                topic.name
            );
        });
    });

    await syllabus.save();

    return res.status(200).json(
        new apiResponse(200, "Section deleted successfully!", null)
    );
};

const createTopic = async (
    req: AuthenticatedRequest,
    res: Response
) => {
    adminCheck(req);

    const syllabus = await getSyllabus(String(req.params.subject));
    const sectionNumber = Number(req.params.sectionNumber);

    const section = syllabus.sections.find(
        (item: ISyllabusSection) => item.sectionNumber === sectionNumber
    );

    if (!section) {
        throw new apiError(404, "Section not found!");
    }

    const { name, timeRequired } = req.body;
    const topicNumber = section.topics.length + 1;

    const link = createTopicLink(
        syllabus.subject,
        sectionNumber,
        name
    );

    section.topics.push({
        topicNumber,
        name: name.trim(),
        timeRequired,
        link,
    });

    await syllabus.save();

    const topic = section.topics[section.topics.length - 1];

    return res.status(201).json(
        new apiResponse(201, "Topic created successfully!", topic)
    );
};

const updateTopic = async (
    req: AuthenticatedRequest,
    res: Response
) => {
    adminCheck(req);

    const syllabus = await getSyllabus(String(req.params.subject));
    const sectionNumber = Number(req.params.sectionNumber);
    const topicNumber = Number(req.params.topicNumber);

    const section = syllabus.sections.find(
        (item: ISyllabusSection) => item.sectionNumber === sectionNumber
    );

    if (!section) {
        throw new apiError(404, "Section not found!");
    }

    const topic = section.topics.find(
        (item) => item.topicNumber === topicNumber
    );

    if (!topic) {
        throw new apiError(404, "Topic not found!");
    }

    const { name, timeRequired } = req.body;

    if (name !== undefined) {
        topic.name = name.trim();
    }

    if (timeRequired !== undefined) {
        topic.timeRequired = timeRequired;
    }

    topic.link = createTopicLink(
        syllabus.subject,
        sectionNumber,
        topic.name
    );

    await syllabus.save();

    return res.status(200).json(
        new apiResponse(200, "Topic updated successfully!", topic)
    );
};

const deleteTopic = async (
    req: AuthenticatedRequest,
    res: Response
) => {
    adminCheck(req);

    const syllabus = await getSyllabus(String(req.params.subject));
    const sectionNumber = Number(req.params.sectionNumber);
    const topicNumber = Number(req.params.topicNumber);

    const section = syllabus.sections.find(
        (item: ISyllabusSection) => item.sectionNumber === sectionNumber
    );

    if (!section) {
        throw new apiError(404, "Section not found!");
    }

    const index = section.topics.findIndex(
        (item) => item.topicNumber === topicNumber
    );

    if (index === -1) {
        throw new apiError(404, "Topic not found!");
    }

    section.topics.splice(index, 1);

    section.topics.forEach((topic, i) => {
        topic.topicNumber = i + 1;
    });

    await syllabus.save();

    return res.status(200).json(
        new apiResponse(200, "Topic deleted successfully!", null)
    );
};

export {
    createSyllabus,
    getAllSyllabus,
    getSyllabusBySubject,
    createSection,
    updateSection,
    deleteSection,
    createTopic,
    updateTopic,
    deleteTopic,
};