import { basePath } from '@content/site';

/**
 * A project's cover, from public/assets/images/covers/<id>.webp. All of them are 3:1 line art on the
 * same navy, so any number of them read as one set. The project's title always stands beside it, so
 * a screen reader has nothing to gain from it.
 */
export default function Cover({
  id,
  className = '',
  loading = 'lazy',
}: {
  id: string;
  className?: string;
  loading?: 'lazy' | 'eager';
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- static export has no image server
    <img
      src={`${basePath}/assets/images/covers/${id}.webp`}
      alt=""
      width={1200}
      height={400}
      loading={loading}
      // The aspect ratio is spelled out, so the space is held before a lazy cover arrives.
      className={`block aspect-[3/1] h-auto w-full rounded [filter:var(--filter-cover)] ${className}`}
    />
  );
}
