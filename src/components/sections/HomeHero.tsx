import { FlagshipIcon, PeerSupportIcon, ResidencesIcon } from '@/components/icons';
import { business } from '@/data/business';
import { features } from '@/data/programs';

const icons = {
  flagship: FlagshipIcon,
  'peer-support': PeerSupportIcon,
  residences: ResidencesIcon,
};

/** Port of the live theme's front-page hero, with the three features inside it. */
export function HomeHero() {
  return (
    <section
      data-label="hero/hero"
      className="bg-primary desktop:grid desktop:grid-cols-1 desktop:grid-rows-1 desktop:h-[860px] overflow-hidden"
    >
      <div className="desktop:col-start-1 desktop:row-start-1 desktop:relative desktop:z-10 desktop:py-16 desktop:pl-32 desktop:self-start max-w-[60%] min-w-[50%] py-16 pl-6 text-white">
        <h1 className="desktop:text-7xl text-5xl font-medium tracking-tight">
          <span className="text-highlight">COMMUNITY</span>
          <br />
          IS OUR METHOD
        </h1>
        <p className="desktop:text-2xl mt-8 text-lg">
          Building Character, Sustaining Recovery &amp; Resilience: Your Community Awaits.
        </p>
        <a
          href="/the-ethos-difference/"
          data-label="ui/link"
          className="border-highlight hover:bg-highlight hover:text-primary mt-14 inline-block self-start rounded-full border-2 bg-transparent px-15 py-3 font-semibold text-white transition-[color,background-color] duration-300"
        >
          Learn More
        </a>
      </div>
      <div className="desktop:col-start-1 desktop:row-start-1 desktop:h-full">
        <img
          src={business.heroImage.src}
          alt=""
          aria-hidden="true"
          className="h-full w-full object-cover object-right"
          fetchPriority="high"
          decoding="async"
        />
      </div>
      <div className="desktop:col-start-1 desktop:row-start-1 desktop:relative desktop:z-10 desktop:self-end desktop:px-32 desktop:pb-16 px-6 pb-12">
        <div data-label="front-page/features" className="w-full">
          <div className="desktop:grid-cols-3 grid grid-cols-1 gap-8">
            {features.map((feature) => {
              const Icon = icons[feature.icon];
              return (
                <div key={feature.title} className="flex max-w-[65ch] flex-col">
                  <div className="bg-cta flex size-12 items-center justify-center rounded-full">
                    <Icon />
                  </div>
                  <h3 className="mt-8 text-2xl font-semibold text-white">{feature.title}</h3>
                  <p className="text-muted mt-2 text-base">{feature.body}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

export function HeroVideoSection() {
  return (
    <section data-label="front-page/video">
      <div className="relative aspect-video w-full [&>iframe]:absolute [&>iframe]:inset-0 [&>iframe]:h-full [&>iframe]:w-full">
        <iframe
          title="Website Video - Horizontal"
          src={`https://player.vimeo.com/video/${business.vimeoHeroId}?dnt=1&app_id=122963&muted=1&autoplay=1&title=0&byline=0&portrait=0&loop=1`}
          allow="autoplay; fullscreen; picture-in-picture"
          width="1920"
          height="1080"
          style={{ border: 0 }}
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
    </section>
  );
}
