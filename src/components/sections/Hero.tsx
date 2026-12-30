import Court from '@components/sections/Court';
import Button from '@components/ui/Button';
import EmailLink from '@components/ui/EmailLink';
import { site } from '@content/site';

export default function Hero() {
  return (
    <section id="top" data-testid="section-hero" className="on-court">
      <div className="wrap grid items-center gap-xl py-xl lg:min-h-[calc(100dvh-var(--header-height))] lg:grid-cols-2 xl:gap-2xl">
        <div className="min-w-0">
          <h1>
            <span className="block">Hi, I&apos;m {site.name.split(' ')[0]}.</span> Let&apos;s rally.
          </h1>
          <p className="mt-lg max-w-[38ch] text-lead">
            {site.role}. Off the clock: badminton, good food and podcasts.
          </p>
          <div className="mt-xl flex flex-wrap gap-sm">
            <Button href="#work" variant="quiet">
              See the work
            </Button>
            <EmailLink className="btn">Email me</EmailLink>
          </div>
        </div>
        <Court />
      </div>
    </section>
  );
}
