import { useCallback, useEffect, useState } from "react";
import axios from "axios";

type Contact = {
    _id: string;
    fullname: string;
    email: string;
    subject: string;
    message: string;
    createdAt: string;
};

type Pagination = {
    totalContacts: number;
    currentPage: number;
    totalPages: number;
    limit: number;
};

const API = import.meta.env.VITE_PUBLIC_BACKEND;

const GetAllContacts = () => {
    const [contacts, setContacts] = useState<Contact[]>([]);
    const [pagination, setPagination] = useState<Pagination>({
        totalContacts: 0,
        currentPage: 1,
        totalPages: 1,
        limit: 10,
    });

    const [loading, setLoading] = useState(true);
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [error, setError] = useState("");

    const getAllContacts = useCallback(async (page: number = 1) => {
        try {
            setLoading(true);
            setError("");

            const response = await axios.get(
                `${API}/contacts/get-all-contacts`,
                {
                    params: {
                        page,
                        limit: 10,
                    },
                    withCredentials: true,
                }
            );

            const data = response.data.data;

            setContacts(data.contacts);
            setPagination(data.pagination);
        } catch (error) {
            setError(
                axios.isAxiosError(error)
                    ? error.response?.data?.message ||
                      "Unable to load contact messages."
                    : "Something went wrong."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    const handleDelete = async (id: string) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this contact message?"
        );

        if (!confirmed) return;

        try {
            setDeletingId(id);
            setError("");

            await axios.delete(
                `${API}/contacts/delete-contact/${id}`,
                {
                    withCredentials: true,
                }
            );

            const updatedContacts = contacts.filter(
                (contact) => contact._id !== id
            );

            setContacts(updatedContacts);

            const remainingContacts =
                pagination.totalContacts - 1;

            const totalPages = Math.max(
                Math.ceil(remainingContacts / pagination.limit),
                1
            );

            const currentPage =
                updatedContacts.length === 0 &&
                pagination.currentPage > 1
                    ? pagination.currentPage - 1
                    : pagination.currentPage;

            setPagination((previous) => ({
                ...previous,
                totalContacts: remainingContacts,
                totalPages,
                currentPage,
            }));

            if (updatedContacts.length === 0 && currentPage !== pagination.currentPage) {
                await getAllContacts(currentPage);
            }
        } catch (error) {
            setError(
                axios.isAxiosError(error)
                    ? error.response?.data?.message ||
                      "Unable to delete contact message."
                    : "Something went wrong."
            );
        } finally {
            setDeletingId(null);
        }
    };

    useEffect(() => {
        getAllContacts(pagination.currentPage);
    }, [getAllContacts, pagination.currentPage]);

    return (
        <main className="min-h-screen bg-[#080B12] px-4 py-10 text-white sm:px-6 lg:px-8">
            <div className="mx-auto max-w-7xl">
                <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <p className="text-sm font-medium text-[#7FA1FF]">
                            CS Root Admin
                        </p>

                        <h1 className="mt-2 text-3xl font-bold">
                            Contact Messages
                        </h1>

                        <p className="mt-2 text-sm text-slate-400">
                            Manage messages submitted through the contact form.
                        </p>
                    </div>

                    <button
                        onClick={() => getAllContacts(pagination.currentPage)}
                        disabled={loading}
                        className="rounded-lg border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm transition hover:bg-white/[0.08] disabled:opacity-50"
                    >
                        {loading ? "Loading..." : "Refresh"}
                    </button>
                </div>

                <div className="mb-6 rounded-xl border border-white/10 bg-[#0D111B] p-5">
                    <p className="text-sm text-slate-400">
                        Total messages
                    </p>

                    <p className="mt-2 text-3xl font-semibold">
                        {pagination.totalContacts}
                    </p>
                </div>

                {error && (
                    <div className="mb-6 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                        {error}
                    </div>
                )}

                {loading ? (
                    <div className="rounded-xl border border-white/10 bg-[#0D111B] p-10 text-center text-slate-400">
                        Loading contact messages...
                    </div>
                ) : contacts.length === 0 ? (
                    <div className="rounded-xl border border-white/10 bg-[#0D111B] p-10 text-center">
                        <h2 className="text-lg font-semibold">
                            No contact messages
                        </h2>

                        <p className="mt-2 text-sm text-slate-400">
                            Messages submitted through your contact form will
                            appear here.
                        </p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {contacts.map((contact) => (
                            <article
                                key={contact._id}
                                className="rounded-xl border border-white/10 bg-[#0D111B] p-5 sm:p-6"
                            >
                                <div className="flex flex-wrap items-start justify-between gap-4">
                                    <div className="min-w-0">
                                        <h2 className="break-words text-lg font-semibold">
                                            {contact.subject}
                                        </h2>

                                        <p className="mt-2 text-sm text-slate-400">
                                            {contact.fullname}
                                        </p>

                                        <a
                                            href={`mailto:${contact.email}`}
                                            className="mt-1 inline-block break-all text-sm text-[#7FA1FF] transition hover:text-white"
                                        >
                                            {contact.email}
                                        </a>
                                    </div>

                                    <button
                                        onClick={() => handleDelete(contact._id)}
                                        disabled={deletingId === contact._id}
                                        className="shrink-0 rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-2 text-sm font-medium text-red-400 transition hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        {deletingId === contact._id
                                            ? "Deleting..."
                                            : "Delete"}
                                    </button>
                                </div>

                                <div className="mt-5 rounded-lg border border-white/5 bg-[#080B12] p-4">
                                    <p className="whitespace-pre-wrap break-words text-sm leading-7 text-slate-300">
                                        {contact.message}
                                    </p>
                                </div>

                                <p className="mt-4 text-xs text-slate-500">
                                    Received:{" "}
                                    {new Date(contact.createdAt).toLocaleString()}
                                </p>
                            </article>
                        ))}
                    </div>
                )}

                {!loading && pagination.totalPages > 1 && (
                    <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
                        <p className="text-sm text-slate-400">
                            Page {pagination.currentPage} of {pagination.totalPages}
                        </p>

                        <div className="flex items-center gap-3">
                            <button
                                disabled={pagination.currentPage <= 1}
                                onClick={() =>
                                    getAllContacts(pagination.currentPage - 1)
                                }
                                className="rounded-lg border border-white/10 bg-white/[0.04] px-4 py-2 text-sm transition hover:bg-white/[0.08] disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                Previous
                            </button>

                            <button
                                disabled={
                                    pagination.currentPage >= pagination.totalPages
                                }
                                onClick={() =>
                                    getAllContacts(pagination.currentPage + 1)
                                }
                                className="rounded-lg border border-white/10 bg-white/[0.04] px-4 py-2 text-sm transition hover:bg-white/[0.08] disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                Next
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </main>
    );
};

export default GetAllContacts;