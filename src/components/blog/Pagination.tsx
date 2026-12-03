/** Same markup as WordPress's posts pagination; styled by the live theme's .nav-links. */
export function Pagination({
  basePath,
  current,
  total,
}: {
  /** e.g. "/blog/" or "/post/category/addiction/" */
  basePath: string;
  current: number;
  total: number;
}) {
  if (total < 2) return null;
  const href = (n: number) => (n === 1 ? basePath : `${basePath}page/${n}/`);
  return (
    <nav className="navigation pagination" aria-label="Posts navigation">
      <h2 className="screen-reader-text">Posts navigation</h2>
      <div className="nav-links">
        {current > 1 && (
          <a className="prev page-numbers" href={href(current - 1)}>
            ← Previous
          </a>
        )}
        {Array.from({ length: total }, (_, i) => i + 1).map((n) =>
          n === current ? (
            <span key={n} aria-current="page" className="page-numbers current">
              {n}
            </span>
          ) : (
            <a key={n} className="page-numbers" href={href(n)}>
              {n}
            </a>
          ),
        )}
        {current < total && (
          <a className="next page-numbers" href={href(current + 1)}>
            Next →
          </a>
        )}
      </div>
    </nav>
  );
}
