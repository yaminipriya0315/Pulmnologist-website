import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  Phone,
  Send,
} from 'lucide-react';
import { api } from '../api/client.js';

export function ContactEnquirySection({ profile }) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: 'Consultation & Diagnostics Enquiry',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setSubmitting(true);
    try {
      const res = await api.submitEnquiry(form);
      setSuccessMsg(res.message);
      setForm({
        name: '',
        email: '',
        phone: '',
        subject: 'Consultation & Diagnostics Enquiry',
        message: '',
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="section-pad" id="contact">
      <div className="container">
        <div className="section-header">
          <span className="eyebrow-pill">
            <span className="eyebrow-dot" />
            Contact &amp; Clinic Enquiries
          </span>
          <h2 className="section-title">Have a Question About Lung Care or Reports?</h2>
          <p className="section-subtitle">
            Send your enquiry directly to our clinic team for preparation instructions, referral coordination, or consultation timings.
          </p>
        </div>

        <div className="contact-grid">
          <div className="contact-info-card">
            <h3 className="serif-title" style={{ margin: '0 0 1.25rem', fontSize: '1.6rem' }}>
              {profile?.clinicName || 'RespiroCare'} Clinic
            </h3>

            <div style={{ display: 'grid', gap: '1.15rem', fontSize: '0.94rem' }}>
              <div style={{ display: 'flex', gap: '0.85rem' }}>
                <div className="spec-nav-icon">
                  <MapPin size={19} />
                </div>
                <div>
                  <div style={{ fontWeight: 700, color: 'var(--teal-950)' }}>Clinic Location</div>
                  <div style={{ color: 'var(--ink-600)' }}>
                    {profile?.address}
                    <br />
                    {profile?.city}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.85rem' }}>
                <div className="spec-nav-icon">
                  <Phone size={19} />
                </div>
                <div>
                  <div style={{ fontWeight: 700, color: 'var(--teal-950)' }}>Direct Helpline</div>
                  <div style={{ color: 'var(--ink-600)' }}>{profile?.phone}</div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.85rem' }}>
                <div className="spec-nav-icon">
                  <Mail size={19} />
                </div>
                <div>
                  <div style={{ fontWeight: 700, color: 'var(--teal-950)' }}>Clinic Email</div>
                  <div style={{ color: 'var(--ink-600)' }}>{profile?.email}</div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.85rem' }}>
                <div className="spec-nav-icon">
                  <Clock size={19} />
                </div>
                <div>
                  <div style={{ fontWeight: 700, color: 'var(--teal-950)' }}>Consultation Hours</div>
                  <div style={{ color: 'var(--ink-600)' }}>{profile?.consultationHours}</div>
                </div>
              </div>
            </div>

            <div className="emergency-box">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 700, marginBottom: '0.3rem' }}>
                <AlertTriangle size={16} />
                Respiratory Emergency Guidance
              </div>
              {profile?.emergencyNote}
            </div>
          </div>

          <div className="contact-form-card">
            <h3 className="serif-title" style={{ margin: '0 0 0.4rem', fontSize: '1.6rem' }}>
              Send an Enquiry
            </h3>
            <p style={{ margin: '0 0 1.35rem', color: 'var(--ink-600)', fontSize: '0.92rem' }}>
              Our coordinator reviews enquiries daily and responds with clear next steps.
            </p>

            {successMsg && (
              <div
                style={{
                  padding: '0.95rem 1.1rem',
                  borderRadius: '12px',
                  background: 'var(--emerald-100)',
                  color: 'var(--emerald-700)',
                  fontSize: '0.9rem',
                  fontWeight: 600,
                  marginBottom: '1.25rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                }}
              >
                <CheckCircle2 size={18} />
                {successMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1rem' }}>
              <div>
                <label className="field-label" htmlFor="enq-name">Your Full Name *</label>
                <input
                  id="enq-name"
                  type="text"
                  required
                  className="field-input"
                  placeholder="Enter your name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </div>

              <div className="quick-booking-grid">
                <div>
                  <label className="field-label" htmlFor="enq-email">Email Address *</label>
                  <input
                    id="enq-email"
                    type="email"
                    required
                    className="field-input"
                    placeholder="name@example.com"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                </div>
                <div>
                  <label className="field-label" htmlFor="enq-phone">Phone Number</label>
                  <input
                    id="enq-phone"
                    type="tel"
                    className="field-input"
                    placeholder="+91 98xxx xxxxx"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  />
                </div>
              </div>

              <div>
                <label className="field-label" htmlFor="enq-subject">Enquiry Topic</label>
                <select
                  id="enq-subject"
                  className="field-select"
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                >
                  <option value="Consultation & Diagnostics Enquiry">Consultation &amp; Diagnostics Enquiry</option>
                  <option value="Spirometry / Sleep Test Preparation">Spirometry / Sleep Test Preparation</option>
                  <option value="Doctor Referral">Doctor Referral</option>
                  <option value="Report Follow-up Question">Report Follow-up Question</option>
                  <option value="Other Clinic Question">Other Clinic Question</option>
                </select>
              </div>

              <div>
                <label className="field-label" htmlFor="enq-message">Message *</label>
                <textarea
                  id="enq-message"
                  rows={4}
                  required
                  className="field-textarea"
                  placeholder="How can Dr. Rostova's team assist you?"
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                />
              </div>

              {error && <p style={{ color: 'var(--rose-700)', margin: 0, fontSize: '0.88rem' }}>{error}</p>}

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  <Send size={16} />
                  {submitting ? 'Sending...' : 'Submit Enquiry'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
