import React from 'react';
import { Award, CheckCircle2, GraduationCap, Stethoscope } from 'lucide-react';

export function AboutDoctorSection({ profile }) {
  if (!profile) return null;

  return (
    <section className="section-pad about-section" id="about">
      <div className="container">
        <div className="about-grid">
          <div>
            <div className="about-photo-frame">
              <img
                src={profile.aboutImage || '/images/doctor-about.jpg'}
                alt={`${profile.name} reviewing chest diagnostics`}
              />
              <div
                style={{
                  position: 'absolute',
                  top: '1.1rem',
                  left: '1.1rem',
                  background: 'rgba(9, 44, 48, 0.88)',
                  color: '#fff',
                  padding: '0.55rem 0.95rem',
                  borderRadius: '999px',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                }}
              >
                <Stethoscope size={15} />
                {profile.experienceYears} Years Clinical Practice
              </div>
            </div>

            <div className="expertise-tags">
              {(profile.areasOfExpertise || []).map((area, i) => (
                <span key={i} className="expertise-tag">
                  {area}
                </span>
              ))}
            </div>
          </div>

          <div>
            <span className="eyebrow-pill">
              <span className="eyebrow-dot" />
              About the Specialist · Personal Branding
            </span>
            <h2 className="section-title">
              About {profile.name}
            </h2>
            <p style={{ color: 'var(--ink-700)', fontSize: '1.02rem', margin: 0 }}>
              {profile.aboutSummary}
            </p>

            {profile.brandingQuote && (
              <blockquote className="branding-quote-box">
                “{profile.brandingQuote}”
              </blockquote>
            )}

            <h3 style={{ fontSize: '1rem', color: 'var(--teal-950)', margin: '1.5rem 0 0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <GraduationCap size={18} color="var(--teal-700)" />
              Qualifications &amp; Fellowships
            </h3>

            <div className="qual-grid">
              {(profile.qualifications || []).map((q, idx) => (
                <div key={q.id || idx} className="qual-card">
                  <span className="qual-year">{q.year}</span>
                  <div>
                    <div style={{ fontWeight: 700, color: 'var(--teal-950)', fontSize: '0.96rem' }}>
                      {q.title}
                    </div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--ink-600)' }}>
                      {q.institution}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <h3 style={{ fontSize: '1rem', color: 'var(--teal-950)', margin: '1.6rem 0 0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Award size={18} color="var(--coral-600)" />
              Clinical Achievements &amp; Recognition
            </h3>
            <div style={{ display: 'grid', gap: '0.55rem' }}>
              {(profile.achievements || []).map((ach, idx) => (
                <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.55rem', fontSize: '0.93rem', color: 'var(--ink-700)' }}>
                  <CheckCircle2 size={17} color="var(--teal-700)" style={{ flexShrink: 0, marginTop: 3 }} />
                  <span>{ach}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
