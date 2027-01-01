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

export default function PrivacyPage() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-10 sm:px-8 sm:py-14">
      <h1 className="text-4xl font-semibold sm:text-5xl">Privacy</h1>
      <p className="mt-4 text-xl text-muted">Short, because we collect nothing ourselves.</p>
      {sections.map(({ title, text }) => (
        <section key={title} className="mt-10">
          <h2 className="text-3xl font-semibold">{title}</h2>
          <p className="mt-2 text-lg leading-relaxed text-muted">{text}</p>
        </section>
      ))}
    </main>
  );
}
