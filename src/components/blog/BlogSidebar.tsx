type Link = { label: string; href: string };

const group = 'wp-block-group is-layout-flow wp-block-group-is-layout-flow';

export function BlogSidebar({
  sidebar,
}: {
  sidebar: { recent: Link[]; categories: Link[] };
}) {
  return (
    <aside role="complementary" className="w-full desktop:w-80 shrink-0">
      <section className="widget widget_block">
        <div className={group}>
          <h2 className="wp-block-heading">Recent Posts</h2>
          <ul className="wp-block-latest-posts__list wp-block-latest-posts">
            {sidebar.recent.map((link) => (
              <li key={link.href}>
                <a className="wp-block-latest-posts__post-title" href={link.href}>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className="widget widget_block">
        <div className={group}>
          <h2 className="wp-block-heading">Categories</h2>
          <ul className="wp-block-categories-list wp-block-categories">
            {sidebar.categories.map((link) => (
              <li key={link.href} className="cat-item">
                <a href={link.href}>{link.label}</a>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </aside>
  );
}
