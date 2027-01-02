import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Privacy",
  description: "VisualTech has no login, no ads and no tracking. Your progress stays in your browser.",
  path: "/privacy",
});

const sections = [
  { title: "What stays with you", text: "Your browser saves which lessons you finished and when, the path you follow, and your choices for language, speed and questions. None of it is sent to us. Delete the data of this site in your browser, and it is gone." },
  { title: "What we do not do", text: "There is no login, no advertising, no cookie of ours and no tool that follows you." },
  { title: "What our host sees", text: "The site runs on Vercel. Like every web server, it handles technical data such as your IP address and the page you ask for, to send you the page and to stop attacks." },
  { title: "When you give feedback", text: "The feedback links open GitHub. What you write there is public, and the rules of GitHub apply." },
];

const wide = "mx-auto w-full max-w-7xl px-5 sm:px-8";

export default function PrivacyPage() {
  return (
    <main className="flex flex-1 flex-col">
      <div className="border-b border-line bg-soft">
        <div className={`${wide} py-10`}>
          <h1 className="text-4xl font-semibold sm:text-5xl">Privacy</h1>
          <p className="mt-4 text-lg text-muted">Short, because we collect nothing ourselves.</p>
        </div>
      </div>
      <div className={`${wide} grid flex-1 grid-cols-1 content-center gap-x-14 gap-y-10 py-12 lg:grid-cols-2`}>
        {sections.map(({ title, text }) => (
          <section key={title}>
            <h2 className="text-2xl font-semibold">{title}</h2>
            <p className="mt-2 max-w-[60ch] text-lg leading-relaxed text-muted">{text}</p>
          </section>
        ))}
      </div>
    </main>
  );
}
