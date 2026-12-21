import Link from "next/link";

const studios = [
  {
    name: "Northlight Loft",
    tag: "Photo",
    meta: "Daylight cyc wall · 4,200 sq ft · Brooklyn",
  },
  {
    name: "Reverb Hall",
    tag: "Audio",
    meta: "Live room + isolation booth · Los Angeles",
  },
  {
    name: "Frame 24",
    tag: "Film",
    meta: "Blackout stage · 32ft grid · Atlanta",
  },
  {
    name: "Paper Moon",
    tag: "Photo",
    meta: "Set construction + props · Chicago",
  },
  {
    name: "Analog Bench",
    tag: "Post",
    meta: "Color suite + edit bays · Austin",
  },
  {
    name: "Signal Farm",
    tag: "Audio",
    meta: "Dolby-ready mix room · Nashville",
  },
];

export default function HomePage() {
  return (
    <>
      <header className="site-header">
        <div className="container site-header__inner">
          <Link className="brand" href="/">
            studiospace
          </Link>
          <nav className="nav" aria-label="Primary">
            <a href="#studios">Studios</a>
            <a href="#studios">How it works</a>
            <a href="#studios">List your space</a>
          </nav>
        </div>
      </header>

      <main>
        <section className="hero container">
          <p className="hero__eyebrow">Curated creative &amp; production studios</p>
          <h1 className="hero__title">
            Find the space
            <br />
            your work deserves.
          </h1>
          <p className="hero__lead">
            StudioSpace is a curated marketplace for photo, film, and audio studios —
            vetted spaces, transparent pricing, and booking that stays out of your way.
          </p>
        </section>

        <section className="section container" id="studios">
          <h2 className="section__title">Featured studios</h2>
          <div className="card-grid">
            {studios.map((studio) => (
              <article className="card" key={studio.name}>
                <span className="card__tag">{studio.tag}</span>
                <h3 className="card__name">{studio.name}</h3>
                <p className="card__meta">{studio.meta}</p>
              </article>
            ))}
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container site-footer__inner">
          <span>© {new Date().getFullYear()} StudioSpace</span>
          <span>Built with Next.js + Express</span>
        </div>
      </footer>
    </>
  );
}
