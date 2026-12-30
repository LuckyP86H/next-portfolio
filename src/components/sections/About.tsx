import { Headphones, Utensils } from 'lucide-react';
import Shuttle from '@components/ui/Shuttle';
import { aboutMeParagraphs } from '@content/about-me';
import { site } from '@content/site';

export default function About() {
  return (
    <section id="about" data-testid="section-about" className="section" aria-labelledby="about-title">
      <div className="wrap grid gap-2xl lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-6">
          <h2 id="about-title">About</h2>
          {/* Badminton, food, podcasts: the pictures repeat the second paragraph, so they are
              hidden from screen readers. */}
          <div className="offclock mt-xl flex items-end gap-xl" aria-hidden>
            <Shuttle className="h-16 w-16" />
            <Utensils className="h-14 w-14" strokeWidth={1.5} />
            <span className="flex items-end gap-sm">
              <Headphones className="h-14 w-14" strokeWidth={1.5} />
              <span className="levels">
                <i />
                <i />
                <i />
                <i />
              </span>
            </span>
          </div>
          <div className="mt-lg space-y-md text-lead">
            {aboutMeParagraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>

        <dl id="profile" className="min-w-0 self-end border-t-bar border-rule-2 lg:col-span-6">
          <div className="grid gap-x-md border-b border-rule py-md sm:grid-cols-[8rem_minmax(0,1fr)]">
            <dt className="text-sm text-muted">Education</dt>
            <dd>
              <ul className="space-y-xs">
                {site.education.map((degree) => (
                  <li key={degree}>{degree}</li>
                ))}
              </ul>
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
