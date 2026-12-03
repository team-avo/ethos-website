'use client';

import { useState } from 'react';
import { StarIcon } from '@/components/icons';
import { testimonials } from '@/data/testimonials';

/** Each slide is 85% wide, so the neighbours peek in at both sides. */
const SLIDE_WIDTH = 85;

/** Port of the live theme's testimonials carousel: dots only, no auto-play, 500ms slide. */
export function Testimonials() {
  const [current, setCurrent] = useState(0);
  return (
    <section
      data-label="front-page/testimonials"
      className="bg-primary desktop:py-28 bg-cover bg-center py-20"
      style={{
        backgroundImage: "url('/images/wp/2026/11/What-people-aresaying-about-ethos.png')",
      }}
    >
      <div className="mb-12 px-6 text-center">
        <h2 className="text-4xl font-semibold text-white">What are people saying about Ethos</h2>
      </div>
      <div data-label="carousel/default" className="relative overflow-visible">
        <div className="relative w-full overflow-hidden">
          <div
            className="flex transition-transform duration-500 ease-out"
            style={{ transform: `translateX(calc(-${current * SLIDE_WIDTH}% + 7.5%))` }}
          >
            {testimonials.map((t) => (
              <div key={t.author} className="shrink-0 pr-6" style={{ width: `${SLIDE_WIDTH}%` }}>
                <div
                  data-label="card/testimonial"
                  className="bg-card flex flex-col rounded-2xl p-8"
                >
                  <figure className="mb-4 flex grow flex-col">
                    <blockquote className="text-muted text-base">{t.quote}</blockquote>
                    <figcaption className="mt-6 text-sm font-semibold tracking-wide text-white uppercase">
                      {`— ${t.author}`}
                    </figcaption>
                  </figure>
                  <div className="flex gap-1" role="img" aria-label={`${t.stars} out of 5 stars`}>
                    {Array.from({ length: t.stars }, (_, i) => (
                      <StarIcon key={i} className="text-star size-5" />
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-6 flex justify-center gap-2">
          {testimonials.map((t, i) => (
            <button
              key={t.author}
              type="button"
              onClick={() => setCurrent(i)}
              aria-label={`Go to slide ${i + 1}`}
              className={`focus-visible:ring-highlight focus-visible:ring-offset-primary h-2.5 w-2.5 rounded-full border transition duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
                current === i ? 'bg-highlight border-highlight' : 'border-subtle bg-transparent'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
