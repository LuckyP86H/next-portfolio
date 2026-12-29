import { ArrowLeft } from 'lucide-react';
import Button from '@components/ui/Button';
import { basePath } from '@content/site';

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-7xl flex-col items-start gap-5 px-4 py-24 sm:px-6">
      <p className="text-sm text-chic-muted" aria-hidden>
        <span className="text-chic-green">visitor@portfolio</span>:
        <span className="text-chic-cyan">~</span>$ cd that-page
      </p>
      <h1 className="text-3xl font-bold sm:text-4xl">
        404 <span className="text-chic-cyan">Page not found</span>
      </h1>
      <p className="text-sm text-chic-muted">The link may be old, or the address mistyped.</p>
      <Button href={`${basePath}/`}>
        <ArrowLeft className="h-4 w-4" aria-hidden />
        Back to the portfolio
      </Button>
    </div>
  );
}
