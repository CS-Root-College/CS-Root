import { useEffect, useState } from "react";

const API_BASE = `${import.meta.env.VITE_PUBLIC_BACKEND}/syllabus`;

const SUBJECTS = ["DSA", "DBMS", "OS", "CN", "OOPS"] as const;

type Subject = (typeof SUBJECTS)[number];

interface Topic {
    topicNumber: number;
    name: string;
    timeRequired: number;
    link: string;
}

interface Section {
    sectionNumber: number;
    name: string;
    undersectionNumber?: number;
    topics: Topic[];
}

interface Syllabus {
    subject: Subject;
    sections: Section[];
}

function getData<T>(json: any): T {
    return json?.data?.data ?? json?.data ?? json;
}

export default function SyllabusPage() {
    const [syllabuses, setSyllabuses] = useState<Syllabus[]>([]);
    const [selectedSubject, setSelectedSubject] = useState<Subject>("DSA");
    const [syllabus, setSyllabus] = useState<Syllabus | null>(null);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const [expandedSections, setExpandedSections] = useState<number[]>([]);
    const [addingTopicSection, setAddingTopicSection] = useState<number | null>(null);
    const [editingTopic, setEditingTopic] = useState<{
        sectionNumber: number;
        topicNumber: number;
    } | null>(null);

    const [newTopicName, setNewTopicName] = useState("");
    const [newTopicTime, setNewTopicTime] = useState(30);

    const [editName, setEditName] = useState("");
    const [editTime, setEditTime] = useState(30);

    const [addingSection, setAddingSection] = useState(false);
    const [newSectionName, setNewSectionName] = useState("");

    async function request<T>(url: string, options?: RequestInit): Promise<T> {
        const response = await fetch(url, {
            ...options,
            credentials: "include",
            headers: {
                "Content-Type": "application/json",
                ...options?.headers,
            },
        });

        const json = await response.json().catch(() => ({}));

        if (!response.ok) {
            throw new Error(json.message || json.error || "Something went wrong");
        }

        return getData<T>(json);
    }

    async function loadSubjects() {
        try {
            const data = await request<Syllabus[]>(API_BASE);
            setSyllabuses(Array.isArray(data) ? data : []);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Unable to load subjects");
        }
    }

    async function loadSubject(subject: Subject) {
        try {
            setLoading(true);
            setError("");
            setSelectedSubject(subject);

            const data = await request<Syllabus>(`${API_BASE}/${subject}`);

            setSyllabus(data);
            setExpandedSections(data.sections?.length ? [data.sections[0].sectionNumber] : []);
            setAddingTopicSection(null);
            setEditingTopic(null);
            setAddingSection(false);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Unable to load syllabus");
            setSyllabus(null);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        loadSubjects();
        loadSubject("DSA");
    }, []);

    function toggleSection(sectionNumber: number) {
        setExpandedSections((current) =>
            current.includes(sectionNumber)
                ? current.filter((number) => number !== sectionNumber)
                : [...current, sectionNumber]
        );
    }

    function openAddTopic() {
        if (!syllabus?.sections.length) {
            setAddingSection(true);
            return;
        }

        const sectionNumber = syllabus.sections[0].sectionNumber;

        setExpandedSections((current) =>
            current.includes(sectionNumber) ? current : [...current, sectionNumber]
        );

        setAddingTopicSection(sectionNumber);
        setNewTopicName("");
        setNewTopicTime(30);
    }

    async function addSection() {
        if (!newSectionName.trim()) return;

        try {
            setSaving(true);
            setError("");

            await request(`${API_BASE}/${selectedSubject}/sections`, {
                method: "POST",
                body: JSON.stringify({
                    name: newSectionName.trim(),
                }),
            });

            setNewSectionName("");
            setAddingSection(false);

            await loadSubject(selectedSubject);
            await loadSubjects();
        } catch (err) {
            setError(err instanceof Error ? err.message : "Unable to add section");
        } finally {
            setSaving(false);
        }
    }

    async function addTopic(sectionNumber: number) {
        if (!newTopicName.trim() || newTopicTime < 1) return;

        try {
            setSaving(true);
            setError("");

            await request(
                `${API_BASE}/${selectedSubject}/sections/${sectionNumber}/topics`,
                {
                    method: "POST",
                    body: JSON.stringify({
                        name: newTopicName.trim(),
                        timeRequired: Number(newTopicTime),
                    }),
                }
            );

            setNewTopicName("");
            setNewTopicTime(30);
            setAddingTopicSection(null);

            await loadSubject(selectedSubject);
            await loadSubjects();
        } catch (err) {
            setError(err instanceof Error ? err.message : "Unable to add topic");
        } finally {
            setSaving(false);
        }
    }

    function startEditing(topic: Topic, sectionNumber: number) {
        setEditingTopic({
            sectionNumber,
            topicNumber: topic.topicNumber,
        });

        setEditName(topic.name);
        setEditTime(topic.timeRequired);
    }

    async function updateTopic() {
        if (!editingTopic || !editName.trim() || editTime < 1) return;

        try {
            setSaving(true);
            setError("");

            await request(
                `${API_BASE}/${selectedSubject}/sections/${editingTopic.sectionNumber}/topics/${editingTopic.topicNumber}`,
                {
                    method: "PATCH",
                    body: JSON.stringify({
                        name: editName.trim(),
                        timeRequired: Number(editTime),
                    }),
                }
            );

            setEditingTopic(null);

            await loadSubject(selectedSubject);
            await loadSubjects();
        } catch (err) {
            setError(err instanceof Error ? err.message : "Unable to update topic");
        } finally {
            setSaving(false);
        }
    }

    const totalTopics =
        syllabus?.sections.reduce(
            (total, section) => total + section.topics.length,
            0
        ) ?? 0;

    const totalMinutes =
        syllabus?.sections.reduce(
            (total, section) =>
                total +
                section.topics.reduce(
                    (sum, topic) => sum + topic.timeRequired,
                    0
                ),
            0
        ) ?? 0;

    return (
        <main className="min-h-screen bg-[#050505] px-4 py-8 text-white sm:px-6 lg:px-10">
            <div className="mx-auto max-w-7xl">
                <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                    <div>
                        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-blue-500/20 bg-blue-500/10 px-3 py-1 text-xs font-medium text-blue-400">
                            <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
                            CS ROOT / LEARNING
                        </div>

                        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                            Subject <span className="text-blue-500">Syllabus</span>
                        </h1>

                        <p className="mt-2 max-w-xl text-sm text-zinc-500 sm:text-base">
                            Explore topics, manage your syllabus, and prepare smarter.
                        </p>
                    </div>

                    <div className="flex gap-3">
                        <div className="rounded-xl border border-white/10 bg-[#0c0c0c] px-4 py-3">
                            <p className="text-xs text-zinc-500">Topics</p>
                            <p className="mt-1 text-xl font-semibold">{totalTopics}</p>
                        </div>

                        <div className="rounded-xl border border-white/10 bg-[#0c0c0c] px-4 py-3">
                            <p className="text-xs text-zinc-500">Study time</p>
                            <p className="mt-1 text-xl font-semibold">
                                {Math.floor(totalMinutes / 60)}h {totalMinutes % 60}m
                            </p>
                        </div>
                    </div>
                </div>

                <section className="mb-8">
                    <div className="mb-4 flex items-center justify-between">
                        <h2 className="text-sm font-semibold text-zinc-300">
                            Choose a subject
                        </h2>
                        <span className="text-xs text-zinc-600">5 subjects</span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                        {SUBJECTS.map((subject) => {
                            const active = selectedSubject === subject;
                            const subjectData = syllabuses.find(
                                (item) => item.subject === subject
                            );

                            const subjectTopics =
                                subjectData?.sections.reduce(
                                    (sum, section) => sum + section.topics.length,
                                    0
                                ) ?? 0;

                            return (
                                <button
                                    key={subject}
                                    onClick={() => loadSubject(subject)}
                                    className={`group rounded-2xl border p-4 text-left transition-all duration-200 ${
                                        active
                                            ? "border-blue-500/50 bg-blue-500/[0.08] shadow-[0_0_30px_rgba(59,130,246,0.08)]"
                                            : "border-white/[0.08] bg-[#0b0b0b] hover:border-white/20 hover:bg-[#101010]"
                                    }`}
                                >
                                    <div className="mb-5 flex items-center justify-between">
                                        <span
                                            className={`flex h-9 w-9 items-center justify-center rounded-xl text-sm font-bold ${
                                                active
                                                    ? "bg-blue-500 text-white"
                                                    : "bg-white/[0.06] text-zinc-400 group-hover:text-white"
                                            }`}
                                        >
                                            {subject.slice(0, 1)}
                                        </span>

                                        <span
                                            className={`text-xs ${
                                                active
                                                    ? "text-blue-400"
                                                    : "text-zinc-600"
                                            }`}
                                        >
                                            {subjectData?.sections.length ?? 0} sections
                                        </span>
                                    </div>

                                    <h3
                                        className={`font-semibold ${
                                            active ? "text-white" : "text-zinc-300"
                                        }`}
                                    >
                                        {subject}
                                    </h3>

                                    <p className="mt-1 text-xs text-zinc-600">
                                        {subjectTopics} topics
                                    </p>
                                </button>
                            );
                        })}
                    </div>
                </section>

                <section className="rounded-2xl border border-white/[0.08] bg-[#0a0a0a]">
                    <div className="flex flex-col justify-between gap-4 border-b border-white/[0.07] p-5 sm:flex-row sm:items-center sm:p-6">
                        <div>
                            <p className="text-xs font-medium uppercase tracking-widest text-blue-400">
                                Selected subject
                            </p>

                            <h2 className="mt-1 text-2xl font-bold">
                                {selectedSubject}
                            </h2>

                            <p className="mt-1 text-sm text-zinc-500">
                                {syllabus?.sections.length ?? 0} sections · {totalTopics} topics
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-2">
                            <button
                                onClick={openAddTopic}
                                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-500"
                            >
                                + Add Topic
                            </button>

                            <button
                                onClick={() => setAddingSection(true)}
                                disabled={(syllabus?.sections.length ?? 0) >= 5}
                                className="rounded-lg border border-white/10 px-4 py-2 text-sm text-zinc-400 transition hover:border-blue-500/40 hover:text-blue-400 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                + Add Section
                            </button>

                            <button
                                onClick={() => loadSubject(selectedSubject)}
                                className="rounded-lg border border-white/10 px-4 py-2 text-sm text-zinc-400 transition hover:border-blue-500/40 hover:text-blue-400"
                            >
                                Refresh
                            </button>
                        </div>
                    </div>

                    <div className="p-4 sm:p-6">
                        {error && (
                            <div className="mb-5 rounded-xl border border-red-500/20 bg-red-500/[0.06] px-4 py-3 text-sm text-red-400">
                                {error}
                            </div>
                        )}

                        {addingSection && (
                            <div className="mb-5 rounded-xl border border-blue-500/20 bg-blue-500/[0.04] p-4">
                                <h3 className="mb-3 text-sm font-semibold text-zinc-200">
                                    Add section
                                </h3>

                                <input
                                    value={newSectionName}
                                    onChange={(e) => setNewSectionName(e.target.value)}
                                    placeholder="Enter section name"
                                    className="w-full rounded-lg border border-white/10 bg-black px-3 py-2.5 text-sm outline-none focus:border-blue-500/50"
                                />

                                <div className="mt-3 flex justify-end gap-2">
                                    <button
                                        onClick={() => setAddingSection(false)}
                                        className="rounded-lg px-3 py-2 text-sm text-zinc-500 hover:text-white"
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        disabled={saving || !newSectionName.trim()}
                                        onClick={addSection}
                                        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-500 disabled:opacity-50"
                                    >
                                        {saving ? "Adding..." : "Create Section"}
                                    </button>
                                </div>
                            </div>
                        )}

                        {loading ? (
                            <div className="space-y-3">
                                {[1, 2, 3].map((item) => (
                                    <div
                                        key={item}
                                        className="h-20 animate-pulse rounded-xl bg-white/[0.04]"
                                    />
                                ))}
                            </div>
                        ) : !syllabus || syllabus.sections.length === 0 ? (
                            <div className="rounded-xl border border-dashed border-white/10 py-16 text-center">
                                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-500/10 text-blue-400">
                                    <span className="text-xl">+</span>
                                </div>

                                <h3 className="font-semibold text-zinc-200">
                                    No sections yet
                                </h3>

                                <p className="mt-2 text-sm text-zinc-500">
                                    Create a section first, then add topics to it.
                                </p>

                                <button
                                    onClick={() => setAddingSection(true)}
                                    className="mt-5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-500"
                                >
                                    + Create Section
                                </button>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {syllabus.sections.map((section) => {
                                    const expanded = expandedSections.includes(
                                        section.sectionNumber
                                    );

                                    return (
                                        <div
                                            key={section.sectionNumber}
                                            className="overflow-hidden rounded-xl border border-white/[0.07] bg-[#0e0e0e]"
                                        >
                                            <button
                                                onClick={() =>
                                                    toggleSection(section.sectionNumber)
                                                }
                                                className="flex w-full items-center justify-between gap-4 p-4 text-left transition hover:bg-white/[0.02] sm:p-5"
                                            >
                                                <div className="flex items-center gap-4">
                                                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-blue-500/20 bg-blue-500/[0.08] text-sm font-semibold text-blue-400">
                                                        {String(section.sectionNumber).padStart(2, "0")}
                                                    </span>

                                                    <div>
                                                        <h3 className="font-semibold text-zinc-200">
                                                            {section.name}
                                                        </h3>

                                                        <p className="mt-1 text-xs text-zinc-600">
                                                            {section.topics.length} topics
                                                        </p>
                                                    </div>
                                                </div>

                                                <span
                                                    className={`text-zinc-500 transition-transform ${
                                                        expanded ? "rotate-180" : ""
                                                    }`}
                                                >
                                                    <svg
                                                        viewBox="0 0 24 24"
                                                        fill="none"
                                                        className="h-5 w-5"
                                                        stroke="currentColor"
                                                        strokeWidth="1.8"
                                                    >
                                                        <path d="m6 9 6 6 6-6" />
                                                    </svg>
                                                </span>
                                            </button>

                                            {expanded && (
                                                <div className="border-t border-white/[0.06] px-3 pb-3 sm:px-5">
                                                    {section.topics.length === 0 && (
                                                        <p className="py-5 text-center text-sm text-zinc-600">
                                                            No topics in this section yet.
                                                        </p>
                                                    )}

                                                    {section.topics.map((topic) => {
                                                        const isEditing =
                                                            editingTopic?.sectionNumber === section.sectionNumber &&
                                                            editingTopic?.topicNumber === topic.topicNumber;

                                                        return (
                                                            <div
                                                                key={topic.topicNumber}
                                                                className="border-b border-white/[0.05] py-4 last:border-b-0"
                                                            >
                                                                {isEditing ? (
                                                                    <div className="space-y-3">
                                                                        <input
                                                                            value={editName}
                                                                            onChange={(e) => setEditName(e.target.value)}
                                                                            placeholder="Topic name"
                                                                            className="w-full rounded-lg border border-white/10 bg-black px-3 py-2.5 text-sm outline-none focus:border-blue-500/50"
                                                                        />

                                                                        <div className="flex flex-wrap items-center gap-3">
                                                                            <input
                                                                                type="number"
                                                                                min={1}
                                                                                value={editTime}
                                                                                onChange={(e) => setEditTime(Number(e.target.value))}
                                                                                className="w-28 rounded-lg border border-white/10 bg-black px-3 py-2 text-sm outline-none focus:border-blue-500/50"
                                                                            />

                                                                            <span className="text-xs text-zinc-600">
                                                                                minutes
                                                                            </span>

                                                                            <div className="ml-auto flex gap-2">
                                                                                <button
                                                                                    onClick={() => setEditingTopic(null)}
                                                                                    className="rounded-lg px-3 py-2 text-sm text-zinc-500 hover:text-white"
                                                                                >
                                                                                    Cancel
                                                                                </button>

                                                                                <button
                                                                                    disabled={saving}
                                                                                    onClick={updateTopic}
                                                                                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-500 disabled:opacity-50"
                                                                                >
                                                                                    {saving ? "Saving..." : "Save"}
                                                                                </button>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                ) : (
                                                                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                                                                        <div className="flex items-start gap-3">
                                                                            <span className="mt-0.5 text-xs tabular-nums text-zinc-600">
                                                                                {String(topic.topicNumber).padStart(2, "0")}
                                                                            </span>

                                                                            <div>
                                                                                <h4 className="text-sm font-medium text-zinc-300">
                                                                                    {topic.name}
                                                                                </h4>

                                                                                <p className="mt-1 text-xs text-zinc-600">
                                                                                    {topic.timeRequired} min
                                                                                </p>
                                                                            </div>
                                                                        </div>

                                                                        <div className="flex items-center gap-2 pl-6 sm:pl-0">
                                                                            <a
                                                                                href={topic.link}
                                                                                target="_blank"
                                                                                rel="noreferrer"
                                                                                className="rounded-lg border border-white/[0.08] px-3 py-1.5 text-xs text-zinc-500 transition hover:border-blue-500/30 hover:text-blue-400"
                                                                            >
                                                                                Open notes ↗
                                                                            </a>

                                                                            <button
                                                                                onClick={() =>
                                                                                    startEditing(topic, section.sectionNumber)
                                                                                }
                                                                                className="rounded-lg border border-white/[0.08] px-3 py-1.5 text-xs text-zinc-500 transition hover:border-white/20 hover:text-white"
                                                                            >
                                                                                Edit
                                                                            </button>
                                                                        </div>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        );
                                                    })}

                                                    {addingTopicSection === section.sectionNumber ? (
                                                        <div className="mt-3 space-y-3 rounded-xl border border-blue-500/20 bg-blue-500/[0.04] p-4">
                                                            <input
                                                                value={newTopicName}
                                                                onChange={(e) => setNewTopicName(e.target.value)}
                                                                placeholder="Enter topic name"
                                                                className="w-full rounded-lg border border-white/10 bg-black px-3 py-2.5 text-sm outline-none focus:border-blue-500/50"
                                                            />

                                                            <div className="flex flex-wrap items-center gap-3">
                                                                <input
                                                                    type="number"
                                                                    min={1}
                                                                    value={newTopicTime}
                                                                    onChange={(e) => setNewTopicTime(Number(e.target.value))}
                                                                    className="w-28 rounded-lg border border-white/10 bg-black px-3 py-2 text-sm outline-none focus:border-blue-500/50"
                                                                />

                                                                <span className="text-xs text-zinc-600">
                                                                    minutes
                                                                </span>

                                                                <div className="ml-auto flex gap-2">
                                                                    <button
                                                                        onClick={() => setAddingTopicSection(null)}
                                                                        className="rounded-lg px-3 py-2 text-sm text-zinc-500 hover:text-white"
                                                                    >
                                                                        Cancel
                                                                    </button>

                                                                    <button
                                                                        disabled={saving || !newTopicName.trim()}
                                                                        onClick={() => addTopic(section.sectionNumber)}
                                                                        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-500 disabled:opacity-50"
                                                                    >
                                                                        {saving ? "Adding..." : "Add Topic"}
                                                                    </button>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    ) : (
                                                        <button
                                                            onClick={() => {
                                                                setAddingTopicSection(section.sectionNumber);
                                                                setNewTopicName("");
                                                                setNewTopicTime(30);
                                                            }}
                                                            className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-white/[0.1] py-3 text-sm text-zinc-500 transition hover:border-blue-500/30 hover:bg-blue-500/[0.03] hover:text-blue-400"
                                                        >
                                                            <span className="text-lg leading-none">+</span>
                                                            Add topic
                                                        </button>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </section>

                <p className="mt-6 text-center text-xs text-zinc-700">
                    CS ROOT · Learn, Practice, Code & Challenge
                </p>
            </div>
        </main>
    );
}