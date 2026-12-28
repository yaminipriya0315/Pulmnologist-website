import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { LungMark } from './LungMark.jsx';

export function Footer({ profile }) {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', marginBottom: '0.9rem' }}>
              <div
                style={{
                  width: 38,
                  height: 38,
                  borderRadius: 11,
                  background: 'rgba(255,255,255,0.12)',
                  display: 'grid',
                  placeItems: 'center',
                  color: '#fff',
                }}
              >
                <LungMark size={20} />
              </div>
              <div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', color: '#fff', fontWeight: 700 }}>
                  {profile?.clinicName || 'RespiroCare'}
                </div>
                <div style={{ fontSize: '0.78rem', opacity: 0.78 }}>{profile?.name}</div>
              </div>
            </div>
            <p style={{ fontSize: '0.9rem', margin: '0 0 1rem', maxWidth: 320 }}>
              Compassionate, evidence-based pulmonology and respiratory care designed around every patient’s lasting comfort and lung health.
            </p>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.82rem', color: '#9edfd8' }}>
              <ShieldCheck size={16} />
              Patient Consent & Safety First Practice
            </div>
          </div>

          <div>
            <h4 className="footer-heading">Explore Clinic</h4>
            <ul className="footer-links">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/about">About {profile?.shortName || 'Doctor'}</Link></li>
              <li><Link to="/why-choose-us">Why Choose Us</Link></li>
              <li><Link to="/specializations">Respiratory Specializations</Link></li>
              <li><Link to="/testimonials">Patient Experience Videos</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="footer-heading">Patient Actions</h4>
            <ul className="footer-links">
              <li><Link to="/book">Request Appointment</Link></li>
              <li><Link to="/book#status-check">Check Request Status</Link></li>
              <li><Link to="/contact">Submit an Enquiry</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="footer-heading">Clinic Details</h4>
            <div style={{ display: 'grid', gap: '0.65rem', fontSize: '0.88rem' }}>
              <div style={{ display: 'flex', gap: '0.55rem' }}>
                <MapPin size={16} style={{ flexShrink: 0, marginTop: 3 }} />
                <span>{profile?.address}, {profile?.city}</span>
              </div>
              <div style={{ display: 'flex', gap: '0.55rem' }}>
                <Phone size={16} style={{ flexShrink: 0, marginTop: 3 }} />
                <span>{profile?.phone}</span>
              </div>
              <div style={{ display: 'flex', gap: '0.55rem' }}>
                <Mail size={16} style={{ flexShrink: 0, marginTop: 3 }} />
                <span>{profile?.email}</span>
              </div>
              <div style={{ display: 'flex', gap: '0.55rem' }}>
                <Clock size={16} style={{ flexShrink: 0, marginTop: 3 }} />
                <span>{profile?.consultationHours}</span>
              </div>
            </div>
          </div>
        </div>

        <div
          style={{
            paddingTop: '1.4rem',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            gap: '0.75rem',
            fontSize: '0.82rem',
            opacity: 0.72,
          }}
        >
          <span>© {new Date().getFullYear()} {profile?.clinicName} · {profile?.name}. All rights reserved.</span>
          <span>Online appointment requests require administrator review prior to slot confirmation.</span>
        </div>
      </div>
    </footer>
  );
}
