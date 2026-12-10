import { EDITORIAL_NOTES } from '../data/picmedData';

export function TestimonialsMarquee() {
  const repeated = [...EDITORIAL_NOTES, ...EDITORIAL_NOTES];

  return (
    <section className="marquee-band" aria-label="Perspective quotes">
      <div style={{ padding: '0 28px' }}>
        <h2 className="h2-editorial h2-editorial--dark" style={{ fontSize: 'clamp(36px, 4.2vw, 62px)' }}>
          Why legibility matters
        </h2>
      </div>

      <div className="marquee-viewport">
        <div className="marquee-track">
          {repeated.map((item, idx) => (
            <blockquote key={`${item.author}-${idx}`} className="marquee-item">
              <p className="marquee-quote">{item.quote}</p>
              <footer>
                <div className="marquee-author">{item.author}</div>
                <div className="marquee-role">{item.role}</div>
              </footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}
