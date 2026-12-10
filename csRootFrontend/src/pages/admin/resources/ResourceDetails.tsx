import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";

import { generateHTML } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import Link from "@tiptap/extension-link";

import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  Hash,
  Loader2,
  UserRound,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

const API_URL = import.meta.env.VITE_PUBLIC_BACKEND || "";

interface Resource {
  _id: string;
  title: string;
  slug: string;
  description: string;
  subject: string;
  tags: string[];
  content: any;
  createdAt: string;
  updatedAt: string;
  createdBy: {
    _id: string;
    username: string;
  };
}

interface SubjectContentItem {
  _id: string;
  title: string;
  slug: string;
  description?: string;
  subject?: string;
}

interface HeadingItem {
  id: string;
  text: string;
  level: number;
}

const extensions = [
  StarterKit,
  Image.configure({
    inline: false,
    allowBase64: false,
  }),
  Link.configure({
    openOnClick: true,
    HTMLAttributes: {
      target: "_blank",
      rel: "noopener noreferrer",
    },
  }),
];

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

const ResourceDetails = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();

  const [resource, setResource] = useState<Resource | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [subjectItems, setSubjectItems] = useState<SubjectContentItem[]>([]);
  const [subjectLoading, setSubjectLoading] = useState(false);
  const [headings, setHeadings] = useState<HeadingItem[]>([]);
  const [progress, setProgress] = useState(0);

  const fetchResource = async () => {
    if (!slug) {
      setError("Invalid resource.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await axios.get(
        `${API_URL}/resources/${encodeURIComponent(slug)}`,
        {
          withCredentials: true,
        }
      );

      setResource(response.data.data);
    } catch (err: any) {
      console.error("Resource fetch error:", err);

      setError(
        err?.response?.data?.message ||
          err?.response?.data?.error ||
          "Unable to load this resource."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResource();
  }, [slug]);

  useEffect(() => {
    if (!resource?.subject) {
      setSubjectItems([]);
      return;
    }

    let active = true;

    const fetchSubjectContents = async () => {
      setSubjectLoading(true);
      try {
        const res = await axios.get(`${API_URL}/resources`, {
          params: { subject: resource.subject },
          withCredentials: true,
        });

        if (!active) return;

        const rawList = Array.isArray(res.data?.data)
          ? res.data.data
          : Array.isArray(res.data?.resources)
          ? res.data.resources
          : Array.isArray(res.data)
          ? res.data
          : [];

        setSubjectItems(rawList);
      } catch (err) {
        if (active) {
          setSubjectItems([]);
        }
      } finally {
        if (active) {
          setSubjectLoading(false);
        }
      }
    };

    fetchSubjectContents();

    return () => {
      active = false;
    };
  }, [resource?.subject]);

  const htmlContent = (() => {
    if (!resource?.content) return "";

    try {
      return generateHTML(resource.content, extensions);
    } catch (error) {
      console.error("Tiptap rendering error:", error);
      return "<p>Unable to render resource content.</p>";
    }
  })();

  useEffect(() => {
    const container = document.querySelector(".resource-content");
    if (!container) {
      setHeadings([]);
      return;
    }

    const elements = Array.from(
      container.querySelectorAll("h1, h2, h3")
    ) as HTMLElement[];

    const extracted = elements.map((el, idx) => {
      const id = el.id || `section-${idx}`;
      el.id = id;
      return {
        id,
        text: el.textContent?.trim() || `Section ${idx + 1}`,
        level: Number(el.tagName.replace("H", "")) || 2,
      };
    });

    setHeadings(extracted);
  }, [htmlContent]);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setProgress(0);
        return;
      }
      const pct = Math.min(
        100,
        Math.max(0, Math.round((scrollTop / docHeight) * 100))
      );
      setProgress(pct);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, [htmlContent]);

  const scrollToSection = (id: string) => {
    if (!id) return;
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleOpenContent = (targetSlug: string) => {
    if (!targetSlug) return;
    navigate(`/resources/${encodeURIComponent(targetSlug)}`);
  };

  return (
    <main className="min-h-screen bg-[#07080c] text-[#e6e6eb]">
      <div className="grid min-h-screen grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)_260px]">
        <aside className="border-b border-white/[0.06] bg-[#090a0f] p-5 lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto lg:border-r lg:border-b-0">
          <button
            onClick={() => navigate(-1)}
            className="mb-6 inline-flex items-center gap-2 rounded-lg border border-white/[0.07] bg-white/[0.02] px-3 py-2 text-xs text-zinc-400 transition hover:border-white/15 hover:text-white"
          >
            <ArrowLeft size={14} />
            Back
          </button>

          {loading ? (
            <p className="font-serif text-lg tracking-wide text-zinc-200">
              Loading...
            </p>
          ) : (
            <div className="space-y-6">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-500">
                  {resource?.subject
                    ? `${resource.subject} CONTENT`
                    : "SUBJECT CONTENT"}
                </p>

                {subjectLoading ? (
                  <p className="mt-3 text-xs text-zinc-500">
                    Loading subject content...
                  </p>
                ) : subjectItems.length > 0 ? (
                  <div className="mt-3 space-y-2">
                    {subjectItems.map((item, idx) => {
                      const isCurrent = item.slug === resource?.slug;
                      return (
                        <button
                          key={item._id || item.slug}
                          type="button"
                          onClick={() => handleOpenContent(item.slug)}
                          className={`w-full rounded-lg border px-3.5 py-2.5 text-left transition ${
                            isCurrent
                              ? "border-violet-500/30 bg-violet-500/10 text-white"
                              : "border-white/[0.07] bg-[#0d0f16] text-zinc-300 hover:border-white/15 hover:text-white"
                          }`}
                        >
                          <p className="font-serif text-xs font-medium">
                            {idx + 1}. {item.title}
                          </p>
                          {item.description && (
                            <p className="mt-1 line-clamp-2 text-[11px] text-zinc-500">
                              {item.description}
                            </p>
                          )}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <p className="mt-3 font-serif italic text-xs text-zinc-600">
                    No subject content found
                  </p>
                )}
              </div>
            </div>
          )}
        </aside>

        <section
          className="min-w-0 px-5 py-8 sm:px-8 lg:px-12"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(255,255,255,0.025) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.025) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        >
          <div className="mx-auto max-w-4xl">
            {loading && (
              <div className="flex min-h-[55vh] flex-col items-center justify-center">
                <Loader2
                  size={34}
                  className="animate-spin text-violet-400"
                />
                <p className="mt-4 font-serif italic text-sm text-zinc-400">
                  Loading learning material...
                </p>
              </div>
            )}

            {!loading && error && (
              <div className="flex min-h-[45vh] flex-col items-center justify-center rounded-2xl border border-white/[0.06] bg-[#0b0c12]/80 p-8 text-center">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-red-500/10 text-red-400">
                  <AlertCircle size={22} />
                </div>

                <p className="font-serif italic text-base text-zinc-400">
                  {error}
                </p>

                <button
                  onClick={fetchResource}
                  className="mt-6 inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-4 py-2 text-xs text-zinc-300 transition hover:bg-white/[0.07]"
                >
                  <RefreshCw size={14} />
                  Retry
                </button>
              </div>
            )}

            {!loading && !error && resource && (
              <>
                <header className="mb-8 border-b border-white/[0.07] pb-8">
                  <div className="mb-4 flex flex-wrap items-center gap-3">
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-violet-500/20 bg-violet-500/10 px-3 py-1 text-xs text-violet-300">
                      <BookOpen size={13} />
                      {resource.subject}
                    </span>

                    <span className="text-xs text-zinc-500">
                      CS Root Resource
                    </span>
                  </div>

                  <h1 className="font-serif text-3xl font-semibold leading-tight text-white sm:text-4xl">
                    {resource.title}
                  </h1>

                  {resource.description && (
                    <p className="mt-4 text-sm leading-7 text-zinc-400 sm:text-base">
                      {resource.description}
                    </p>
                  )}

                  <div className="mt-6 flex flex-wrap items-center gap-5 text-xs text-zinc-500">
                    <span className="inline-flex items-center gap-2">
                      <UserRound size={14} className="text-zinc-400" />
                      {resource.createdBy?.username || "Unknown author"}
                    </span>

                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDays size={14} />
                      {formatDate(resource.createdAt)}
                    </span>
                  </div>

                  {resource.tags?.length > 0 && (
                    <div className="mt-5 flex flex-wrap gap-2">
                      {resource.tags.map((tag: string, index: number) => (
                        <span
                          key={`${tag}-${index}`}
                          className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.06] bg-white/[0.02] px-2.5 py-1 text-xs text-zinc-400"
                        >
                          <Hash size={11} className="text-violet-400" />
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </header>

                <article className="rounded-2xl border border-white/[0.06] bg-[#0c0d13]/90 px-5 py-7 sm:px-8 sm:py-10">
                  <div
                    className="resource-content"
                    dangerouslySetInnerHTML={{
                      __html: htmlContent,
                    }}
                  />
                </article>

                <footer className="mt-8 flex flex-col justify-between gap-4 rounded-2xl border border-white/[0.06] bg-[#0c0d13]/80 p-5 sm:flex-row sm:items-center">
                  <div>
                    <p className="font-serif text-base text-white">
                      Keep learning. Keep growing.
                    </p>
                    <p className="mt-1 text-xs text-zinc-500">
                      CS Root • {resource.subject}
                    </p>
                  </div>

                  <button
                    onClick={() => navigate(-1)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-4 py-2 text-xs text-zinc-300 transition hover:bg-white/[0.07]"
                  >
                    Explore more
                    <ArrowUpRight size={14} />
                  </button>
                </footer>
              </>
            )}
          </div>
        </section>

        <aside className="border-t border-white/[0.06] bg-[#090a0f] p-5 lg:border-l lg:border-t-0">
          <div className="space-y-6 lg:sticky lg:top-6">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-500">
                IN THIS PAGE
              </p>

              {headings.length > 0 ? (
                <ul className="mt-3 space-y-1.5">
                  {headings.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => scrollToSection(item.id)}
                        className={`block w-full rounded-md px-2 py-1 text-left text-xs text-zinc-400 transition hover:bg-white/[0.03] hover:text-white ${
                          item.level > 1 ? "pl-4" : ""
                        }`}
                      >
                        {item.text}
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 font-serif italic text-xs text-zinc-600">
                  No sections in this page
                </p>
              )}
            </div>

            {resource?.tags && resource.tags.length > 0 && (
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-500">
                  PAGE TOPICS
                </p>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {resource.tags.map((tag: string, index: number) => (
                    <span
                      key={`${tag}-${index}`}
                      className="rounded-md border border-white/[0.06] bg-white/[0.02] px-2 py-1 text-[11px] text-zinc-400"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-500">
                YOUR PROGRESS
              </p>

              <p className="mt-2 font-serif italic text-xs text-zinc-400">
                Reading progress
              </p>

              <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-white/[0.08]">
                <div
                  className="h-full bg-zinc-300 transition-all duration-150"
                  style={{ width: `${progress}%` }}
                />
              </div>

              <p className="mt-2 font-serif text-xs text-zinc-300">
                {progress}% completed
              </p>
            </div>

            <div
              id="resource-sidebar-ad"
              className="flex min-h-[180px] flex-col items-center justify-center rounded-xl border border-dashed border-white/[0.08] bg-[#0d0f16] p-4 text-center"
            >
              <span className="text-[10px] uppercase tracking-[0.16em] text-zinc-500">
                ADVERTISEMENT
              </span>
              <p className="mt-1.5 text-[11px] text-zinc-600">
                Ad Slot (300x250 / Responsive)
              </p>
            </div>
          </div>
        </aside>
      </div>

      <style>{`
        .resource-content {
          color: #d4d4d8;
          font-size: 16px;
          line-height: 1.85;
          overflow-wrap: break-word;
        }

        .resource-content > *:first-child {
          margin-top: 0;
        }

        .resource-content > *:last-child {
          margin-bottom: 0;
        }

        .resource-content p {
          margin: 1.25rem 0;
          color: #d4d4d8;
        }

        .resource-content h1 {
          font-size: 2.1rem;
          font-weight: 700;
          line-height: 1.25;
          color: #fafafa;
          margin: 2.25rem 0 1.15rem;
        }

        .resource-content h2 {
          font-size: 1.7rem;
          font-weight: 700;
          line-height: 1.3;
          color: #fafafa;
          margin: 2.25rem 0 1.15rem;
        }

        .resource-content h3 {
          font-size: 1.35rem;
          font-weight: 600;
          color: #f4f4f5;
          margin: 1.85rem 0 0.9rem;
        }

        .resource-content h4,
        .resource-content h5,
        .resource-content h6 {
          font-weight: 600;
          color: #f4f4f5;
          margin: 1.6rem 0 0.85rem;
        }

        .resource-content ul {
          list-style: disc;
          padding-left: 1.75rem;
          margin: 1.25rem 0;
        }

        .resource-content ol {
          list-style: decimal;
          padding-left: 1.75rem;
          margin: 1.25rem 0;
        }

        .resource-content li {
          margin: 0.5rem 0;
          padding-left: 0.35rem;
        }

        .resource-content li::marker {
          color: #a78bfa;
        }

        .resource-content blockquote {
          border-left: 3px solid #8b5cf6;
          padding: 1rem 1.5rem;
          margin: 1.75rem 0;
          background: rgba(139,92,246,0.05);
          border-radius: 0 1rem 1rem 0;
          color: #a1a1aa;
        }

        .resource-content blockquote p {
          margin: 0;
        }

        .resource-content hr {
          border: none;
          height: 1px;
          background: rgba(255,255,255,0.08);
          margin: 2.25rem 0;
        }

        .resource-content a {
          color: #a78bfa;
          text-decoration: underline;
          text-decoration-color: rgba(167,139,250,0.4);
          text-underline-offset: 4px;
          transition: 0.2s;
        }

        .resource-content a:hover {
          color: #c4b5fd;
          text-decoration-color: #c4b5fd;
        }

        .resource-content strong {
          color: #fafafa;
          font-weight: 700;
        }

        .resource-content em {
          color: #e4e4e7;
        }

        .resource-content code {
          font-family: monospace;
          background: rgba(139,92,246,0.1);
          border: 1px solid rgba(139,92,246,0.12);
          color: #c4b5fd;
          padding: 0.2rem 0.45rem;
          border-radius: 0.4rem;
          font-size: 0.9em;
        }

        .resource-content pre {
          overflow-x: auto;
          margin: 1.75rem 0;
          padding: 1.5rem;
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 1rem;
          background: #090a0e;
        }

        .resource-content pre code {
          background: transparent;
          border: none;
          padding: 0;
          color: #d4d4d8;
          font-size: 14px;
          line-height: 1.7;
        }

        .resource-content img {
          display: block;
          max-width: 100%;
          width: auto;
          height: auto;
          margin: 2rem auto;
          border-radius: 1rem;
          border: 1px solid rgba(255,255,255,0.08);
          object-fit: contain;
        }

        .resource-content img[src=""] {
          display: none;
        }

        .resource-content table {
          width: 100%;
          border-collapse: collapse;
          margin: 1.75rem 0;
          overflow-x: auto;
        }

        .resource-content th,
        .resource-content td {
          border: 1px solid rgba(255,255,255,0.08);
          padding: 0.75rem 1rem;
          text-align: left;
        }

        .resource-content th {
          background: rgba(139,92,246,0.08);
          color: #fafafa;
        }

        .resource-content td {
          color: #d4d4d8;
        }

        @media (max-width: 640px) {
          .resource-content {
            font-size: 15px;
          }

          .resource-content h1 {
            font-size: 1.8rem;
          }

          .resource-content h2 {
            font-size: 1.5rem;
          }

          .resource-content h3 {
            font-size: 1.25rem;
          }

          .resource-content pre {
            padding: 1rem;
          }
        }
      `}</style>
    </main>
  );
};

export default ResourceDetails;