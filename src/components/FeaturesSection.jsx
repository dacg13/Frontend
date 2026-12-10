import { ArrowUpRight } from 'lucide-react';
import { FEATURES } from '../data/picmedData';

export function FeaturesSection() {
  return (
    <section id="features" className="features-band">
      <div className="wrapper-nr">
        <div className="headline-row reveal-block">
          <h2 className="h2-editorial h2-editorial--dark">
            Capabilities
          </h2>
          <span className="view-link" style={{ borderBottom: 'none', color: 'var(--text-muted)' }}>
            Prescription understanding · Organization · Clarity
          </span>
        </div>

        <div className="press-list">
          {FEATURES.map((feat) => (
            <article key={feat.id} className="press-row reveal-block">
              <div>
                <div className="press-row-eyebrow">
                  {feat.id} · {feat.eyebrow}
                </div>
                <div className="press-row-title">{feat.title}</div>
              </div>
              <div className="press-row-desc">{feat.description}</div>
              <div className="press-row-arrow" aria-hidden="true">
                <ArrowUpRight size={20} strokeWidth={1.75} />
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
