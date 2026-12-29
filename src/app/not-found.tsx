import Button from '@components/ui/Button';
import { basePath } from '@content/site';

export default function NotFound() {
  return (
    <div className="wrap section">
      <h1>Page not found</h1>
      <p className="mt-lg text-lead">That one landed out. The link may be old, or the address mistyped.</p>
      <Button href={`${basePath}/`} className="mt-xl">
        Back to the portfolio
      </Button>
    </div>
  );
}
