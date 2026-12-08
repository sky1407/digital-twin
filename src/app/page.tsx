import { Chat } from "@/components/chat";

export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 py-8 sm:py-12">
      <header className="mb-6">
        <p className="text-sm font-medium tracking-wide text-teal-700 uppercase">Digital twin</p>
        <h1 className="mt-1 text-3xl font-bold sm:text-4xl">Filip Drblík</h1>
        <p className="mt-2 text-slate-600">
          Full-stack developer · TypeScript, React, Next.js. Ask my AI twin anything about my experience and projects
          — it answers only from my CV.
        </p>
        <nav className="mt-3 flex flex-wrap gap-4 text-sm font-medium">
          <a className="text-teal-700 hover:underline" href="https://github.com/sky1407">
            GitHub
          </a>
          <a className="text-teal-700 hover:underline" href="mailto:drblikfilip@gmail.com">
            drblikfilip@gmail.com
          </a>
        </nav>
      </header>
      <Chat />
    </main>
  );
}
