import KillTestFigure from '@components/sections/KillTestFigure';
import Button from '@components/ui/Button';
import { site } from '@content/site';

export default function Hero() {
  const focus = site.focus.replace(', ', ' and ');
  const city = site.location.split(',')[0];

  return (
    <section
      id="top"
      data-testid="section-hero"
      className="wrap flex flex-col justify-center py-xl lg:min-h-[calc(100dvh-var(--header-height))]"
    >
      <div className="grid items-center gap-xl lg:grid-cols-12 xl:gap-2xl">
        <div className="min-w-0 lg:col-span-5">
          <h1>
            {site.name}, {site.role.toLowerCase()}
          </h1>
          <p className="mt-lg max-w-[34ch] text-lead">
            {focus} at {site.company}, {city}.
          </p>
          <div className="mt-xl flex flex-wrap gap-sm">
            <Button href="#work">Read the case studies</Button>
            <Button href={`mailto:${site.email}`} variant="quiet">
              Email me
            </Button>
          </div>
        </div>
        <div className="min-w-0 lg:col-span-7">
          <KillTestFigure />
        </div>
      </div>
    </section>
  );
}
