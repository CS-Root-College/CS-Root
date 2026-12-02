
import {
  ArrowUpRight,
  BookOpen,
  Code2,
  Database,
  GraduationCap,
  Laptop,
  Mail,
  Network,
  Server,
  Terminal,
  User,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";

const team = [
  { name: "Mohd Saif", email: "mohdsaif18500@gmail.com", initials: "MS" },
  { name: "Mohammad Arif", email: "arifnajmul2006@gmail.com", initials: "MA" },
  { name: "Arish Ahmed", email: "arishahmad0912@gmail.com", initials: "AA" },
  { name: "Mohammad Zaki", email: "mohdzaki9759@gmail.com", initials: "MZ" },
  { name: "Gaurav", email: "gauravkumarsagar57@gmail.com", initials: "G" },
];

const features = [
  {
    number: "01",
    title: "Learn",
    description:
      "Explore study notes, articles, roadmaps and resources for core Computer Science subjects.",
    icon: BookOpen,
  },
  {
    number: "02",
    title: "Practice",
    description:
      "Build your understanding through MCQs, theory questions and subject-wise practice.",
    icon: GraduationCap,
  },
  {
    number: "03",
    title: "Code",
    description:
      "Solve programming problems, test your solutions and use the online compiler.",
    icon: Terminal,
  },
  {
    number: "04",
    title: "Challenge",
    description:
      "Challenge your friends, solve questions and compare your scores.",
    icon: Users,
  },
];

const subjects = [
  { name: "Data Structures & Algorithms", short: "DSA", icon: Code2 },
  { name: "Object-Oriented Programming", short: "OOP", icon: Laptop },
  { name: "Database Management Systems", short: "DBMS", icon: Database },
  { name: "Computer Networks", short: "CN", icon: Network },
  { name: "Operating Systems", short: "OS", icon: Server },
];

const languages = ["C", "C++", "Java", "JavaScript", "Python"];

const futurePlans = [
  "Coding contests",
  "Advanced leaderboards",
  "Discussion forum",
  "Performance analytics",
  "AI-based hints",
];

export default function AboutUs() {
  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-12 text-white sm:px-8 lg:py-16">
      {/* Intro */}
      <section className="grid gap-10 border-b border-white/10 pb-14 md:grid-cols-[1.2fr_0.8fr] md:items-end">
        <div>
          <p className="mb-4 text-sm font-medium text-[#7FA1FF]">
            ABOUT CS ROOT
          </p>

          <h1 className="max-w-3xl text-4xl font-semibold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            Learn.
            <span className="text-[#7FA1FF]"> Practice.</span>
            <br />
            Code. Challenge.
          </h1>

          <p className="mt-6 max-w-2xl text-base leading-7 text-zinc-400">
            CS Root is a Computer Science learning and practice platform
            designed to help students strengthen their programming skills
            and understand core Computer Science subjects.
          </p>

          <a
            href="https://csroot.in"
            target="_blank"
            rel="noreferrer"
            className="mt-7 inline-flex items-center gap-2 rounded-lg bg-[#537FFB] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#6B91FF]"
          >
            Explore CS Root
            <ArrowUpRight size={16} />
          </a>
        </div>

        <div className="border-l border-white/10 pl-6 md:pl-8">
          <p className="text-sm leading-7 text-zinc-400">
            We bring learning resources, subject-wise practice, coding tools
            and friendly challenges together in one place.
          </p>

          <div className="mt-6 flex flex-wrap gap-2">
            {["Learn", "Practice", "Code", "Challenge"].map((item) => (
              <span
                key={item}
                className="rounded-md border border-white/10 px-3 py-1.5 text-xs text-zinc-300"
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Purpose */}
      <section className="grid gap-6 py-14 md:grid-cols-[0.7fr_1.3fr] md:gap-16">
        <div>
          <p className="text-sm font-medium text-[#7FA1FF]">OUR PURPOSE</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
            Make learning practical.
          </h2>
        </div>

        <div className="space-y-4 text-sm leading-7 text-zinc-400 sm:text-base">
          <p>
            Computer Science is best understood when concepts are put into
            practice. CS Root helps students move from studying a topic to
            solving questions and writing code.
          </p>
          <p>
            Our goal is to make Computer Science learning more practical,
            interactive and accessible for students.
          </p>
        </div>
      </section>

      {/* Features */}
      <section className="border-t border-white/10 py-14">
        <div className="mb-8">
          <p className="text-sm font-medium text-[#7FA1FF]">THE PLATFORM</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
            Everything in one place.
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => {
            const Icon = feature.icon;

            return (
              <article
                key={feature.number}
                className="rounded-xl border border-white/10 bg-white/[0.025] p-5 transition-colors hover:border-[#537FFB]/40"
              >
                <div className="flex items-center justify-between">
                  <span className="grid h-10 w-10 place-items-center rounded-lg bg-[#537FFB]/10 text-[#7FA1FF]">
                    <Icon size={19} />
                  </span>
                  <span className="text-xs text-zinc-600">
                    {feature.number}
                  </span>
                </div>

                <h3 className="mt-6 text-lg font-medium">{feature.title}</h3>
                <p className="mt-2 text-sm leading-6 text-zinc-400">
                  {feature.description}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      {/* Subjects */}
      <section className="border-t border-white/10 py-14">
        <div className="max-w-2xl">
          <p className="text-sm font-medium text-[#7FA1FF]">CORE SUBJECTS</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
            Build your foundation.
          </h2>
          <p className="mt-4 text-sm leading-7 text-zinc-400">
            Explore fundamental Computer Science subjects through learning
            resources and practice questions.
          </p>
        </div>

        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {subjects.map((subject) => {
            const Icon = subject.icon;

            return (
              <div
                key={subject.short}
                className="flex items-center gap-4 rounded-lg border border-white/10 p-4"
              >
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-[#537FFB]/10 text-[#7FA1FF]">
                  <Icon size={19} />
                </span>

                <div>
                  <p className="text-sm font-medium text-zinc-200">
                    {subject.short}
                  </p>
                  <p className="mt-1 text-xs leading-5 text-zinc-500">
                    {subject.name}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Compiler */}
      <section className="border-t border-white/10 py-14">
        <div className="rounded-xl border border-white/10 bg-white/[0.025] p-6 sm:p-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
            <div className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-[#537FFB]/10 text-[#7FA1FF]">
              <Terminal size={25} />
            </div>

            <div className="flex-1">
              <p className="text-sm font-medium text-[#7FA1FF]">
                ONLINE COMPILER
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight">
                Write and run code in your browser.
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-zinc-400">
                Use the integrated compiler to write, execute and test programs
                without setting up a local development environment.
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                {languages.map((language) => (
                  <span
                    key={language}
                    className="rounded-md border border-white/10 px-3 py-1.5 text-xs text-zinc-400"
                  >
                    {language}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Resources and upcoming */}
      <section className="grid gap-10 border-t border-white/10 py-14 md:grid-cols-2">
        <div>
          <p className="text-sm font-medium text-[#7FA1FF]">LEARNING RESOURCES</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight">
            Study at your own pace.
          </h2>
          <p className="mt-4 text-sm leading-7 text-zinc-400">
            Use study notes, Computer Science articles, subject-wise resources
            and learning roadmaps to understand concepts and revise what
            you have learned.
          </p>
        </div>

        <div>
          <p className="text-sm font-medium text-[#7FA1FF]">COMING NEXT</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight">
            More ways to improve.
          </h2>
          <div className="mt-5 flex flex-wrap gap-2">
            {futurePlans.map((plan) => (
              <span
                key={plan}
                className="rounded-md border border-white/10 px-3 py-2 text-xs text-zinc-400"
              >
                {plan}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section id="our-team" className="border-t border-white/10 py-14">
        <div className="mb-8">
          <p className="text-sm font-medium text-[#7FA1FF]">OUR TEAM</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
            The people behind CS Root.
          </h2>
          <p className="mt-4 max-w-xl text-sm leading-7 text-zinc-400">
            A team working together to build and improve the CS Root platform.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {team.map((member) => (
            <article
              key={member.name}
              className="flex items-center gap-4 rounded-lg border border-white/10 p-4 transition-colors hover:border-[#537FFB]/40"
            >
              <div className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-[#537FFB]/10 text-sm font-semibold text-[#7FA1FF]">
                {member.initials}
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-medium text-zinc-200">
                  {member.name}
                </h3>
                <a
                  href={`mailto:${member.email}`}
                  className="mt-1 inline-flex max-w-full items-center gap-1.5 text-xs text-zinc-500 transition hover:text-[#7FA1FF]"
                >
                  <Mail size={13} className="shrink-0" />
                  <span className="truncate">{member.email}</span>
                </a>
              </div>

              <ArrowUpRight size={15} className="shrink-0 text-zinc-600" />
            </article>
          ))}
        </div>
      </section>

      {/* Contact */}
      <section className="border-t border-white/10 pt-14">
        <div className="flex flex-col gap-6 rounded-xl border border-white/10 bg-white/[0.025] p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div>
            <p className="text-sm font-medium text-[#7FA1FF]">CONTACT US</p>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight">
              Have a question or suggestion?
            </h2>
            <p className="mt-3 text-sm leading-6 text-zinc-400">
              We’d love to hear your feedback about CS Root.
            </p>
            <p className="mt-2 text-sm text-zinc-300">
              csrootjmi@gmail.com
            </p>
          </div>

          <Link
            to="/contact"
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-[#537FFB] px-5 text-sm font-medium text-white transition hover:bg-[#6B91FF]"
            >
            <User size={16} />
            Contact Us
            <ArrowUpRight size={15} />
           </Link>
        </div>
      </section>
    </div>
  );
}
