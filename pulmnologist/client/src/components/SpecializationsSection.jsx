import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Activity,
  CalendarPlus,
  Check,
  ChevronRight,
  Microscope,
  Moon,
  ShieldPlus,
  Stethoscope,
  Wind,
} from 'lucide-react';
import { LungMark } from './LungMark.jsx';

const ICON_MAP = {
  Wind,
  Lungs: LungMark,
  ShieldPlus,
  Microscope,
  Moon,
  Stethoscope,
  Activity,
};

export function SpecializationsSection({ specializations = [], initialSlug = '' }) {
  const navigate = useNavigate();
  const [selectedId, setSelectedId] = useState(specializations[0]?.id || '');

  useEffect(() => {
    if (!specializations.length) return;
    if (initialSlug) {
      const matched = specializations.find(
        (s) => s.slug === initialSlug || s.name.toLowerCase() === initialSlug.toLowerCase()
      );
      if (matched) {
        setSelectedId(matched.id);
        return;
      }
    }
    if (!specializations.some((s) => s.id === selectedId)) {
      setSelectedId(specializations[0].id);
    }
  }, [specializations, initialSlug, selectedId]);

  const active = specializations.find((s) => s.id === selectedId) || specializations[0];
  if (!active) return null;

  const ActiveIcon = ICON_MAP[active.icon] || Stethoscope;

  return (
    <section className="section-pad specializations-section" id="specializations">
      <div className="container">
        <div className="section-header">
          <span className="eyebrow-pill">
            <span className="eyebrow-dot" />
            Specialized Respiratory Care
          </span>
          <h2 className="section-title">
            Clear Answers for Every Lung &amp; Airway Condition
          </h2>
          <p className="section-subtitle">
            Select any respiratory condition from the side navigation bar to explore symptoms, diagnostics, and personalized care in patient-friendly language.
          </p>
        </div>

        <div className="spec-explorer-layout">
          {/* Dedicated Side Navigation Bar */}
          <aside className="spec-sidebar-nav" aria-label="Specializations side navigation">
            <div className="spec-sidebar-head">
              <LungMark size={17} />
              <span>Conditions Menu</span>
            </div>
            <nav className="spec-sidebar-links" role="tablist" aria-orientation="vertical">
              {specializations.map((spec) => {
                const IconComp = ICON_MAP[spec.icon] || Stethoscope;
                const isSelected = spec.id === active.id;
                return (
                  <button
                    key={spec.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    className={`spec-sidebar-item ${isSelected ? 'active' : ''}`}
                    onClick={() => setSelectedId(spec.id)}
                  >
                    <span className="spec-sidebar-accent" />
                    <span className="spec-nav-icon">
                      <IconComp size={19} />
                    </span>
                    <span className="spec-sidebar-label-wrap">
                      <span className="spec-nav-title">{spec.name}</span>
                      <span className="spec-nav-cat">{spec.category}</span>
                    </span>
                    <ChevronRight size={16} className="spec-sidebar-chevron" />
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* Content Panel */}
          <div className="spec-detail-panel" key={active.id}>
            <div className="spec-detail-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div
                  style={{
                    width: 54,
                    height: 54,
                    borderRadius: 16,
                    background: 'var(--bg-mist)',
                    color: 'var(--teal-800)',
                    display: 'grid',
                    placeItems: 'center',
                  }}
                >
                  <ActiveIcon size={26} />
                </div>
                <div>
                  <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--teal-700)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    {active.category}
                  </span>
                  <h3 className="serif-title" style={{ margin: '0.2rem 0 0', fontSize: '1.9rem' }}>
                    {active.name}
                  </h3>
                </div>
              </div>

              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => navigate(`/book?spec=${encodeURIComponent(active.name)}`)}
              >
                <CalendarPlus size={16} />
                Consult on {active.name}
              </button>
            </div>

            <p style={{ marginTop: '1.25rem', fontSize: '1.02rem', color: 'var(--ink-700)' }}>
              {active.overview || active.shortDesc}
            </p>

            <div className="spec-detail-grid">
              <div className="spec-info-box">
                <h4>
                  <Activity size={16} color="var(--coral-600)" />
                  Common Signs &amp; Symptoms
                </h4>
                <ul className="spec-symptom-list">
                  {(active.symptoms || []).map((sym, idx) => (
                    <li key={idx}>{sym}</li>
                  ))}
                </ul>
              </div>

              <div className="spec-info-box">
                <h4>
                  <Microscope size={16} color="var(--teal-700)" />
                  How We Evaluate &amp; Diagnose
                </h4>
                <p style={{ margin: 0, fontSize: '0.92rem', color: 'var(--ink-700)' }}>
                  {active.diagnostics}
                </p>
              </div>
            </div>

            <div
              style={{
                marginTop: '1.25rem',
                padding: '1.15rem 1.3rem',
                borderRadius: '14px',
                background: 'var(--bg-mist-soft)',
                border: '1px solid rgba(14, 68, 74, 0.14)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, color: 'var(--teal-900)', marginBottom: '0.35rem', fontSize: '0.93rem' }}>
                <Check size={17} />
                Personalized Treatment Approach
              </div>
              <p style={{ margin: 0, fontSize: '0.93rem', color: 'var(--ink-700)' }}>
                {active.treatmentApproach}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
