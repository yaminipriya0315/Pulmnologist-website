import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Info,
  Sparkles,
  Stethoscope,
  Users,
  Wind,
  X,
} from 'lucide-react';
import { LungMark } from './LungMark.jsx';

export function HeroSection({ profile, specializations }) {
  const navigate = useNavigate();
  const featured = (specializations || []).filter((s) => s.featured).slice(0, 5);
  const [activePopup, setActivePopup] = useState(null);

  const highlightItems = [
    {
      id: 'experience',
      shortTitle: `${profile?.experienceYears || '15+'} yrs`,
      label: 'Pulmonology Excellence',
      icon: Stethoscope,
      headline: `${profile?.experienceYears || '15+'} Years of Pulmonology Excellence`,
      detail:
        'Over a decade and a half dedicated exclusively to diagnosing and managing complex airway, lung, and sleep-breathing disorders across outpatient and specialized respiratory care settings.',
      points: [
        'Senior Consultant in Pulmonology & Respiratory Medicine',
        'Structured long-term care plans for chronic asthma and COPD',
        'Unhurried 1-on-1 consultations with clear lung education',
      ],
    },
    {
      id: 'patients',
      shortTitle: profile?.patientsHelped || '12,400+',
      label: 'Patients Guided Safely',
      icon: Users,
      headline: `${profile?.patientsHelped || '12,400+'} Patients Guided Safely`,
      detail:
        'Thousands of patients and families supported through accurate diagnostics, personalized inhaler coaching, post-infection recovery, and stigma-free respiratory care.',
      points: [
        'High patient satisfaction with clear recovery roadmaps',
        'Consent-verified recovery stories from real patients',
        'Dedicated follow-up monitoring until breathing stabilizes',
      ],
    },
    {
      id: 'fccp',
      shortTitle: 'FCCP',
      label: 'Fellow, Chest Physicians',
      icon: Award,
      headline: 'FCCP — Fellow of the College of Chest Physicians',
      detail:
        'Internationally recognized fellowship honoring advanced clinical expertise, academic contribution, and leadership in pulmonary, chest, and critical respiratory medicine.',
      points: [
        'American College of Chest Physicians Fellow credential',
        '28+ published clinical papers on airway & lung health',
        'Specialized training in bronchoscopy & sleep medicine',
      ],
    },
  ];

  useEffect(() => {
    if (!activePopup) return;
    function onKeyDown(e) {
      if (e.key === 'Escape') setActivePopup(null);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activePopup]);

  return (
    <section className="hero-section">
      <div className="container">
        <div className="hero-grid-balanced">
          {/* FIRST: Doctor image + Animated lungs visual reveals immediately */}
          <div className="hero-visual-first">
            <div className="hero-lungs-watermark" aria-hidden="true">
              <LungMark size={260} />
            </div>
            <div className="doctor-frame-card hero-portrait-card">
              <div className="doctor-frame-halo" />
              <img
                src={profile?.heroImage || '/images/doctor-hero.jpg'}
                alt={profile?.name || 'Female Pulmonologist Specialist'}
                className="doctor-hero-img hero-img-tall"
              />
              <div className="doctor-floating-badge">
                <div>
                  <h3>{profile?.name || 'Dr. Elena Rostova, MD, FCCP'}</h3>
                  <p>{profile?.designation}</p>
                </div>
                <span className="breath-tag">
                  <Award size={14} />
                  Board Certified
                </span>
              </div>
            </div>
          </div>

          {/* SECOND: Matter / content glides in after the visual */}
          <div className="hero-matter-after">
            <div className="eyebrow-pill">
              <span className="eyebrow-dot" />
              {profile?.clinicTagline || 'Pulmonology & Respiratory Medicine'}
            </div>

            <h1 className="hero-headline hero-headline-beyond">
              Beyond the <em>Breath</em>
            </h1>

            <p className="hero-lead">
              {profile?.heroSubheadline}
            </p>

            {/* Interactive touch/click pop-up triggers for credentials & milestones */}
            <div className="stat-popup-section">
              <div className="stat-popup-hint">
                <Info size={14} />
                Tap any credential badge below to view details
              </div>
              <div className="stat-trigger-row">
                {highlightItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className="stat-trigger-pill"
                      onClick={() => setActivePopup(item)}
                      aria-haspopup="dialog"
                    >
                      <span className="stat-trigger-icon">
                        <Icon size={17} />
                      </span>
                      <span className="stat-trigger-text">
                        <strong>{item.shortTitle}</strong>
                        <small>{item.label}</small>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Featured Specializations Pill Strip */}
        <div className="featured-strip hero-strip-after">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
            <Sparkles size={16} color="var(--teal-700)" />
            <span className="featured-strip-label">Featured Specializations</span>
          </div>
          <div className="featured-pills">
            {featured.map((spec) => (
              <button
                key={spec.id}
                type="button"
                className="spec-pill-chip"
                onClick={() => navigate(`/specializations?topic=${encodeURIComponent(spec.slug)}`)}
              >
                <Wind size={14} />
                {spec.name}
              </button>
            ))}
          </div>
          <Link
            to="/specializations"
            style={{
              fontSize: '0.88rem',
              fontWeight: 700,
              color: 'var(--teal-800)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
            }}
          >
            Explore All Conditions <ArrowRight size={15} />
          </Link>
        </div>
      </div>

      {/* Pop-up modal for tapped credential/milestone */}
      {activePopup && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={activePopup.headline}
          onClick={() => setActivePopup(null)}
        >
          <div
            className="stat-popup-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="stat-popup-modal-head">
              <div className="stat-popup-modal-icon">
                <activePopup.icon size={24} />
              </div>
              <button
                type="button"
                className="stat-popup-close"
                aria-label="Close popup"
                onClick={() => setActivePopup(null)}
              >
                <X size={18} />
              </button>
            </div>

            <span className="eyebrow-pill" style={{ marginBottom: '0.75rem' }}>
              <span className="eyebrow-dot" />
              Clinical Highlight
            </span>
            <h3 className="serif-title" style={{ margin: '0 0 0.7rem', fontSize: '1.7rem' }}>
              {activePopup.headline}
            </h3>
            <p style={{ margin: '0 0 1.2rem', color: 'var(--ink-700)', fontSize: '0.98rem' }}>
              {activePopup.detail}
            </p>
            <ul className="stat-popup-points">
              {activePopup.points.map((pt, idx) => (
                <li key={idx}>{pt}</li>
              ))}
            </ul>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => setActivePopup(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
