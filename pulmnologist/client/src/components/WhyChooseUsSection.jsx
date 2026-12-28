import React from 'react';
import { Activity, HeartHandshake, ShieldCheck, UserCheck } from 'lucide-react';

const PILLAR_ICONS = {
  HeartHandshake,
  Activity,
  UserCheck,
  ShieldCheck,
};

export function WhyChooseUsSection({ items = [] }) {
  return (
    <section className="section-pad why-choose-section" id="why-choose-us">
      <div className="container">
        <div className="section-header center">
          <span className="eyebrow-pill">
            <span className="eyebrow-dot" />
            Why Choose Us
          </span>
          <h2 className="section-title">
            Precision Pulmonology Guided by Empathy
          </h2>
          <p className="section-subtitle">
            From gentle diagnostics to long-term breathing plans, our practice centers on clear communication, safety, and measurable recovery.
          </p>
        </div>

        <div className="pillars-grid">
          {items.map((item) => {
            const Icon = PILLAR_ICONS[item.icon] || ShieldCheck;
            return (
              <div key={item.id} className="pillar-card">
                <div className="pillar-icon">
                  <Icon size={23} />
                </div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
