
import axios from "axios";
import { useState, type FormEvent, type ChangeEvent } from "react";

type ContactFormData = {
    fullname: string;
    email: string;
    subject: string;
    message: string;
};

const initialForm: ContactFormData = {
    fullname: "",
    email: "",
    subject: "",
    message: "",
};

const ContactUs = () => {
    const [formData, setFormData] =
        useState<ContactFormData>(initialForm);

    const [loading, setLoading] = useState(false);

    const [status, setStatus] = useState<{
        type: "success" | "error";
        message: string;
    } | null>(null);

    const handleChange = (
        e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value,
        });
    };

    const handleSubmit = async (
        e: FormEvent<HTMLFormElement>
    ) => {
        e.preventDefault();
        setStatus(null);

        const fullname = formData.fullname.trim();
        const email = formData.email.trim();
        const subject = formData.subject.trim();
        const message = formData.message.trim();

        if (!fullname || !email || !subject || !message) {
            setStatus({
                type: "error",
                message: "Please fill in all the fields.",
            });
            return;
        }

        try {
            setLoading(true);

            await axios.post(
                `${import.meta.env.VITE_PUBLIC_BACKEND}/contacts/create-contact`,
                {
                    fullname,
                    email,
                    subject,
                    message,
                },
                {
                    withCredentials: true,
                }
            );

            setStatus({
                type: "success",
                message: "Your message has been sent successfully!",
            });

            setFormData(initialForm);
        } catch (error) {
            setStatus({
                type: "error",
                message: axios.isAxiosError(error)
                    ? error.response?.data?.message ||
                      "Failed to submit your message. Please try again."
                    : "Something went wrong. Please try again.",
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="min-h-screen bg-[#080B12] px-4 py-16 text-white sm:px-6 lg:px-8">
            <div className="mx-auto max-w-6xl">
                <div className="mb-14 text-center">
                    <span className="mb-4 inline-flex rounded-full border border-[#537FFB]/30 bg-[#537FFB]/10 px-4 py-2 text-sm font-medium text-[#7FA1FF]">
                        Contact CS Root
                    </span>

                    <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
                        Let's talk
                    </h1>

                    <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-slate-400 sm:text-lg">
                        Have a question, found an issue, or want to share an
                        idea? Send us a message and we'll get back to you.
                    </p>
                </div>

                <div className="grid overflow-hidden rounded-2xl border border-white/10 bg-[#0D111B] lg:grid-cols-[0.85fr_1.15fr]">
                    <section className="flex flex-col justify-between border-b border-white/10 bg-gradient-to-br from-[#111A2D] to-[#0D111B] p-7 sm:p-10 lg:border-b-0 lg:border-r">
                        <div>
                            <h2 className="text-2xl font-semibold">
                                Get in touch
                            </h2>

                            <p className="mt-4 leading-7 text-slate-400">
                                CS Root is built to help students learn,
                                practice, and grow in computer science.
                                We value your feedback and suggestions.
                            </p>

                            <div className="mt-10 space-y-6">
                                <div>
                                    <p className="text-sm text-slate-500">
                                        Email us
                                    </p>

                                    <a
                                        href="mailto:csrootjmi@gmail.com"
                                        className="mt-2 inline-block text-[#7FA1FF] transition hover:text-white"
                                    >
                                        csrootjmi@gmail.com
                                    </a>
                                </div>

                                <div>
                                    <p className="text-sm text-slate-500">
                                        What can you contact us about?
                                    </p>

                                    <ul className="mt-3 space-y-2 text-sm text-slate-300">
                                        <li>• Questions about CS Root</li>
                                        <li>• Technical issues</li>
                                        <li>• Suggestions and feedback</li>
                                        <li>• Collaboration and other queries</li>
                                    </ul>
                                </div>
                            </div>
                        </div>

                        <div className="mt-12 rounded-xl border border-white/10 bg-white/[0.03] p-5">
                            <p className="text-sm leading-6 text-slate-400">
                                Your message is sent privately to the CS Root
                                team. Please don't include passwords or other
                                sensitive information.
                            </p>
                        </div>
                    </section>

                    <section className="p-6 sm:p-10">
                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div>
                                <label
                                    htmlFor="fullname"
                                    className="mb-2 block text-sm font-medium text-slate-300"
                                >
                                    Full name
                                </label>

                                <input
                                    id="fullname"
                                    name="fullname"
                                    type="text"
                                    autoComplete="name"
                                    maxLength={100}
                                    value={formData.fullname}
                                    onChange={handleChange}
                                    placeholder="Enter your full name"
                                    required
                                    className="w-full rounded-xl border border-white/10 bg-[#080B12] px-4 py-3 text-white outline-none transition placeholder:text-slate-600 focus:border-[#537FFB] focus:ring-2 focus:ring-[#537FFB]/20"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="email"
                                    className="mb-2 block text-sm font-medium text-slate-300"
                                >
                                    Email address
                                </label>

                                <input
                                    id="email"
                                    name="email"
                                    type="email"
                                    autoComplete="email"
                                    maxLength={254}
                                    value={formData.email}
                                    onChange={handleChange}
                                    placeholder="you@example.com"
                                    required
                                    className="w-full rounded-xl border border-white/10 bg-[#080B12] px-4 py-3 text-white outline-none transition placeholder:text-slate-600 focus:border-[#537FFB] focus:ring-2 focus:ring-[#537FFB]/20"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="subject"
                                    className="mb-2 block text-sm font-medium text-slate-300"
                                >
                                    Subject
                                </label>

                                <input
                                    id="subject"
                                    name="subject"
                                    type="text"
                                    maxLength={150}
                                    value={formData.subject}
                                    onChange={handleChange}
                                    placeholder="What is this regarding?"
                                    required
                                    className="w-full rounded-xl border border-white/10 bg-[#080B12] px-4 py-3 text-white outline-none transition placeholder:text-slate-600 focus:border-[#537FFB] focus:ring-2 focus:ring-[#537FFB]/20"
                                />
                            </div>

                            <div>
                                <label
                                    htmlFor="message"
                                    className="mb-2 block text-sm font-medium text-slate-300"
                                >
                                    Message
                                </label>

                                <textarea
                                    id="message"
                                    name="message"
                                    rows={6}
                                    maxLength={5000}
                                    value={formData.message}
                                    onChange={handleChange}
                                    placeholder="Write your message here..."
                                    required
                                    className="w-full resize-y rounded-xl border border-white/10 bg-[#080B12] px-4 py-3 text-white outline-none transition placeholder:text-slate-600 focus:border-[#537FFB] focus:ring-2 focus:ring-[#537FFB]/20"
                                />

                                <p className="mt-2 text-right text-xs text-slate-500">
                                    {formData.message.length}/5000
                                </p>
                            </div>

                            {status && (
                                <div
                                    role="status"
                                    className={`rounded-xl border px-4 py-3 text-sm ${
                                        status.type === "success"
                                            ? "border-green-500/20 bg-green-500/10 text-green-400"
                                            : "border-red-500/20 bg-red-500/10 text-red-400"
                                    }`}
                                >
                                    {status.message}
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={loading}
                                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#537FFB] px-5 py-3.5 font-semibold text-white transition hover:bg-[#416DE8] disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {loading ? "Sending message..." : "Send message"}

                                {!loading && (
                                    <span aria-hidden="true">→</span>
                                )}
                            </button>

                            <p className="text-center text-xs leading-5 text-slate-500">
                                By submitting this form, you agree to contact
                                CS Root regarding your message.
                            </p>
                        </form>
                    </section>
                </div>
            </div>
        </main>
    );
};

export default ContactUs;