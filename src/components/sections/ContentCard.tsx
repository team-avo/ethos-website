/** Port of the live theme's card/content: a card that lifts and glows on hover. */
export function ContentCard({
  href,
  title,
  body,
  image,
}: {
  href: string;
  title: string;
  body: string;
  image?: { src: string; alt: string };
}) {
  return (
    <a data-label="card/content" href={href} className="group block">
      <div className="bg-card tablet:px-16 tablet:py-8 group-hover:shadow-card group-focus:shadow-card flex h-full flex-col rounded-2xl p-8 transition-[transform,translate,box-shadow] duration-500 ease-in-out group-hover:-translate-y-2 group-focus:-translate-y-2">
        {image && (
          <img
            src={image.src}
            alt={image.alt}
            className="mb-6 h-18 w-auto object-contain object-left"
          />
        )}
        <h3 className="mb-4 text-2xl text-white">{title}</h3>
        <p className="text-muted mb-6 grow text-base">{body}</p>
        <p className="group-hover:text-hover group-focus:text-hover mt-auto text-sm font-semibold text-white transition-colors duration-500 ease-in-out">
          Learn More
        </p>
      </div>
    </a>
  );
}
