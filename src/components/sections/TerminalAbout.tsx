import { aboutMeParagraphs } from '@content/about-me';

/** "About me" as terminal output: `cat about.md`, then the paragraphs. */
export default function TerminalAbout() {
  return (
    <div className="space-y-3 p-4 text-sm sm:p-5">
      <p className="text-chic-muted" aria-hidden>
        <span className="text-chic-green">visitor@portfolio</span>:
        <span className="text-chic-cyan">~</span>${' '}
        <span className="whitespace-nowrap text-chic-fg">cat about.md</span>
      </p>
      {aboutMeParagraphs.map((paragraph) => (
        <p key={paragraph} className="leading-relaxed text-chic-fg/90">
          {paragraph}
        </p>
      ))}
    </div>
  );
}
