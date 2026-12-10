import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { DEMO_PRESCRIPTIONS } from '../data/picmedData';
import { DigitalPrescriptionCard } from './DigitalPrescriptionCard';

export function SolutionSection() {
  const [activeId, setActiveId] = useState(DEMO_PRESCRIPTIONS[0].id);
  const current = DEMO_PRESCRIPTIONS.find((p) => p.id === activeId) || DEMO_PRESCRIPTIONS[0];

  return (
    <section id="solution" className="solution-band">
      <div className="wrapper-nr">
        <div className="solution-split">
          <div className="solution-left-sticky reveal-block">
            <h2 className="h2-editorial h2-editorial--dark">
              Paper slip to <em>organized routine.</em>
            </h2>
            <p className="solution-desc">
              Every prescription card cleanly structures the medicine name, morning, afternoon, and
              night dosages, pill count per day, treatment duration, and total tablet quantity.
            </p>

            <div className="solution-tabs" role="tablist" aria-label="Sample prescription schedules">
              {DEMO_PRESCRIPTIONS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={item.id === activeId}
                  className={`solution-tab ${item.id === activeId ? 'is-active' : ''}`}
                  onClick={() => setActiveId(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="solution-right-stack reveal-block">
            <div className="raw-slip-bar">
              <div>
                <div className="raw-slip-meta">
                  {current.rawHandwriting.clinic} · {current.rawHandwriting.date}
                </div>
                <div className="raw-slip-script">
                  {current.rawHandwriting.line1} — {current.rawHandwriting.line2}
                </div>
              </div>
              <div className="view-link" style={{ borderBottom: 'none', color: 'var(--sage)' }}>
                <span>Translated</span>
                <ArrowRight size={14} strokeWidth={2} />
              </div>
            </div>

            <DigitalPrescriptionCard prescription={current} />
          </div>
        </div>
      </div>
    </section>
  );
}
