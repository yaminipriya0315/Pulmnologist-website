import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Search,
  User,
} from 'lucide-react';
import { api } from '../api/client.js';

const TIME_SLOTS = [
  '09:30 AM',
  '10:30 AM',
  '11:30 AM',
  '02:00 PM',
  '03:30 PM',
  '04:30 PM',
  '05:30 PM',
];

function buildUpcomingDates() {
  const dates = [];
  const cursor = new Date();
  let added = 0;
  while (added < 10) {
    cursor.setDate(cursor.getDate() + 1);
    // Skip Sunday (clinic open Mon - Sat)
    if (cursor.getDay() === 0) continue;
    dates.push({
      iso: cursor.toISOString().slice(0, 10),
      dayName: cursor.toLocaleDateString('en-US', { weekday: 'short' }),
      label: cursor.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    });
    added++;
  }
  return dates;
}

export function ThreeStepBookingPortal({ specializations = [], preselectedSpec = '' }) {
  const upcomingDates = useMemo(() => buildUpcomingDates(), []);
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    patientName: '',
    phone: '',
    email: '',
    specialization: preselectedSpec || specializations[0]?.name || 'Asthma',
    preferredDate: upcomingDates[0]?.iso || '',
    preferredTime: TIME_SLOTS[1],
    reason: '',
  });

  useEffect(() => {
    if (preselectedSpec) {
      setForm((prev) => ({ ...prev, specialization: preselectedSpec }));
    } else if (!form.specialization && specializations[0]?.name) {
      setForm((prev) => ({ ...prev, specialization: specializations[0].name }));
    }
  }, [preselectedSpec, specializations]);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedReceipt, setSubmittedReceipt] = useState(null);

  // Reference status lookup
  const [lookupCode, setLookupCode] = useState('');
  const [lookupResult, setLookupResult] = useState(null);
  const [lookupError, setLookupError] = useState('');
  const [lookingUp, setLookingUp] = useState(false);

  function goToStep2(e) {
    e.preventDefault();
    if (!form.patientName.trim() || !form.phone.trim()) {
      setError('Please enter both patient full name and contact phone number.');
      return;
    }
    setError('');
    setStep(2);
  }

  function goToStep3() {
    if (!form.preferredDate || !form.preferredTime) {
      setError('Please select a preferred date and time slot.');
      return;
    }
    setError('');
    setStep(3);
  }

  async function handleFinalSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await api.submitAppointment(form);
      setSubmittedReceipt(res);
      setLookupCode(res.appointment?.referenceCode || '');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleStatusLookup(e) {
    e.preventDefault();
    if (!lookupCode.trim()) return;
    setLookingUp(true);
    setLookupError('');
    setLookupResult(null);
    try {
      const res = await api.checkAppointmentStatus(lookupCode.trim());
      setLookupResult(res);
    } catch (err) {
      setLookupError(err.message);
    } finally {
      setLookingUp(false);
    }
  }

  function resetPortal() {
    setSubmittedReceipt(null);
    setStep(1);
    setForm({
      patientName: '',
      phone: '',
      email: '',
      specialization: specializations[0]?.name || 'Asthma',
      preferredDate: upcomingDates[0]?.iso || '',
      preferredTime: TIME_SLOTS[1],
      reason: '',
    });
  }

  return (
    <section className="section-pad" id="booking-portal">
      <div className="container">
        <div className="section-header center">
          <span className="eyebrow-pill">
            <span className="eyebrow-dot" />
            Patient Booking Portal
          </span>
          <h2 className="section-title">Request Your Respiratory Consultation</h2>
          <p className="section-subtitle">
            Complete the 3-step request below. Every request is personally reviewed by our clinic coordinator to confirm the ideal consultation slot.
          </p>
        </div>

        <div className="booking-portal-shell">
          <div className="booking-sidebar">
            <div>
              <div style={{ fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--teal-300)', fontWeight: 700 }}>
                3-Step Request Flow
              </div>
              <h3 className="serif-title" style={{ color: '#ffffff', fontSize: '1.65rem', margin: '0.4rem 0 0' }}>
                Book an Appointment
              </h3>

              <div className="stepper-list">
                <div className={`stepper-item ${step === 1 ? 'active' : step > 1 || submittedReceipt ? 'done' : ''}`}>
                  <div className="stepper-num">{step > 1 || submittedReceipt ? <Check size={16} /> : '1'}</div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.94rem' }}>Patient Info</div>
                    <div style={{ fontSize: '0.78rem', opacity: 0.78 }}>Contact &amp; condition focus</div>
                  </div>
                </div>
                <div className={`stepper-item ${step === 2 ? 'active' : step > 2 || submittedReceipt ? 'done' : ''}`}>
                  <div className="stepper-num">{step > 2 || submittedReceipt ? <Check size={16} /> : '2'}</div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.94rem' }}>Date &amp; Time</div>
                    <div style={{ fontSize: '0.78rem', opacity: 0.78 }}>Preferred clinic window</div>
                  </div>
                </div>
                <div className={`stepper-item ${step === 3 && !submittedReceipt ? 'active' : submittedReceipt ? 'done' : ''}`}>
                  <div className="stepper-num">{submittedReceipt ? <Check size={16} /> : '3'}</div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.94rem' }}>Reason for Visit</div>
                    <div style={{ fontSize: '0.78rem', opacity: 0.78 }}>Review &amp; submit request</div>
                  </div>
                </div>
              </div>
            </div>

            <div
              style={{
                padding: '1rem',
                borderRadius: '14px',
                background: 'rgba(255,255,255,0.08)',
                border: '1px solid rgba(255,255,255,0.14)',
                fontSize: '0.84rem',
                lineHeight: 1.5,
              }}
            >
              <strong style={{ display: 'block', marginBottom: '0.25rem', color: '#9edfd8' }}>
                Admin Review Policy
              </strong>
              Submission places your request in our clinic review queue. Your appointment is confirmed only after administrator verification.
            </div>
          </div>

          <div className="booking-main">
            {submittedReceipt ? (
              <div style={{ paddingBlock: '0.5rem' }}>
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.45rem 0.9rem',
                    borderRadius: '999px',
                    background: 'var(--amber-100)',
                    color: 'var(--amber-700)',
                    fontWeight: 700,
                    fontSize: '0.84rem',
                  }}
                >
                  <Clock size={15} />
                  Status: Pending Admin Review (Not Yet Confirmed)
                </div>

                <h3 className="serif-title" style={{ fontSize: '1.9rem', margin: '1rem 0 0.5rem' }}>
                  Thank You, {submittedReceipt.appointment?.patientName}
                </h3>
                <p style={{ color: 'var(--ink-600)', margin: '0 0 1.35rem' }}>
                  {submittedReceipt.message}
                </p>

                <div
                  style={{
                    background: 'var(--bg-canvas)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: '16px',
                    padding: '1.25rem',
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
                    gap: '1rem',
                    marginBottom: '1.5rem',
                  }}
                >
                  <div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--ink-400)', fontWeight: 700 }}>REFERENCE CODE</div>
                    <div style={{ fontWeight: 800, color: 'var(--teal-900)', fontSize: '1.08rem' }}>
                      {submittedReceipt.appointment?.referenceCode}
                    </div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--ink-400)', fontWeight: 700 }}>SPECIALIZATION</div>
                    <div style={{ fontWeight: 600 }}>{submittedReceipt.appointment?.specialization}</div>
                  </div>
                  <div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--ink-400)', fontWeight: 700 }}>PREFERRED SLOT</div>
                    <div style={{ fontWeight: 600 }}>
                      {submittedReceipt.appointment?.preferredDate} · {submittedReceipt.appointment?.preferredTime}
                    </div>
                  </div>
                </div>

                <button type="button" className="btn btn-primary" onClick={resetPortal}>
                  Submit Another Appointment Request
                </button>
              </div>
            ) : (
              <>
                <div className="review-notice-banner">
                  <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                  <div>
                    <strong>Important:</strong> Submitting an appointment request does <strong>not</strong> constitute automatic confirmation. Our clinic admin reviews every request and follows up to confirm your consultation slot.
                  </div>
                </div>

                {step === 1 && (
                  <form onSubmit={goToStep2} style={{ display: 'grid', gap: '1rem' }}>
                    <h3 style={{ margin: 0, fontSize: '1.25rem', color: 'var(--teal-950)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <User size={19} color="var(--teal-700)" />
                      Step 1: Patient Contact Information
                    </h3>

                    <div className="quick-booking-grid">
                      <div>
                        <label className="field-label" htmlFor="bp-name">Patient Full Name *</label>
                        <input
                          id="bp-name"
                          type="text"
                          required
                          className="field-input"
                          placeholder="e.g., Priya Nair"
                          value={form.patientName}
                          onChange={(e) => setForm({ ...form, patientName: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="field-label" htmlFor="bp-phone">Phone Number *</label>
                        <input
                          id="bp-phone"
                          type="tel"
                          required
                          className="field-input"
                          placeholder="+91 98xxx xxxxx"
                          value={form.phone}
                          onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        />
                      </div>
                    </div>

                    <div className="quick-booking-grid">
                      <div>
                        <label className="field-label" htmlFor="bp-email">Email Address (Optional)</label>
                        <input
                          id="bp-email"
                          type="email"
                          className="field-input"
                          placeholder="you@example.com"
                          value={form.email}
                          onChange={(e) => setForm({ ...form, email: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="field-label" htmlFor="bp-spec">Condition / Specialization</label>
                        <select
                          id="bp-spec"
                          className="field-select"
                          value={form.specialization}
                          onChange={(e) => setForm({ ...form, specialization: e.target.value })}
                        >
                          {specializations.map((s) => (
                            <option key={s.id} value={s.name}>{s.name}</option>
                          ))}
                          <option value="General Pulmonology Consultation">General Pulmonology Consultation</option>
                        </select>
                      </div>
                    </div>

                    {error && <p style={{ color: 'var(--rose-700)', margin: 0, fontSize: '0.88rem' }}>{error}</p>}

                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
                      <button type="submit" className="btn btn-primary">
                        Continue to Date &amp; Time
                      </button>
                    </div>
                  </form>
                )}

                {step === 2 && (
                  <div style={{ display: 'grid', gap: '1.1rem' }}>
                    <h3 style={{ margin: 0, fontSize: '1.25rem', color: 'var(--teal-950)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <Calendar size={19} color="var(--teal-700)" />
                      Step 2: Select Preferred Date &amp; Time
                    </h3>

                    <div>
                      <span className="field-label">Upcoming Clinic Days (Mon – Sat)</span>
                      <div className="date-chip-grid">
                        {upcomingDates.map((d) => (
                          <button
                            key={d.iso}
                            type="button"
                            className={`date-chip ${form.preferredDate === d.iso ? 'active' : ''}`}
                            onClick={() => setForm({ ...form, preferredDate: d.iso })}
                          >
                            <span>{d.dayName}</span>
                            {d.label}
                          </button>
                        ))}
                      </div>
                      <div style={{ marginTop: '0.5rem' }}>
                        <label className="field-label" htmlFor="bp-custom-date">Or Pick Another Date</label>
                        <input
                          id="bp-custom-date"
                          type="date"
                          min={new Date().toISOString().slice(0, 10)}
                          className="field-input"
                          style={{ maxWidth: 230 }}
                          value={form.preferredDate}
                          onChange={(e) => setForm({ ...form, preferredDate: e.target.value })}
                        />
                      </div>
                    </div>

                    <div>
                      <span className="field-label">Preferred Consultation Window</span>
                      <div className="time-chip-grid">
                        {TIME_SLOTS.map((slot) => (
                          <button
                            key={slot}
                            type="button"
                            className={`time-chip ${form.preferredTime === slot ? 'active' : ''}`}
                            onClick={() => setForm({ ...form, preferredTime: slot })}
                          >
                            {slot}
                          </button>
                        ))}
                      </div>
                    </div>

                    {error && <p style={{ color: 'var(--rose-700)', margin: 0, fontSize: '0.88rem' }}>{error}</p>}

                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem' }}>
                      <button type="button" className="btn btn-secondary" onClick={() => setStep(1)}>
                        Back
                      </button>
                      <button type="button" className="btn btn-primary" onClick={goToStep3}>
                        Continue to Reason for Visit
                      </button>
                    </div>
                  </div>
                )}

                {step === 3 && (
                  <form onSubmit={handleFinalSubmit} style={{ display: 'grid', gap: '1.1rem' }}>
                    <h3 style={{ margin: 0, fontSize: '1.25rem', color: 'var(--teal-950)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <CheckCircle2 size={19} color="var(--teal-700)" />
                      Step 3: Reason for Visit &amp; Request Review
                    </h3>

                    <div>
                      <label className="field-label" htmlFor="bp-reason">
                        Symptoms, Prior Reports, or Reason for Consultation
                      </label>
                      <textarea
                        id="bp-reason"
                        rows={4}
                        className="field-textarea"
                        placeholder="Briefly describe breathing symptoms, duration, current inhalers, or diagnostic test requests..."
                        value={form.reason}
                        onChange={(e) => setForm({ ...form, reason: e.target.value })}
                      />
                    </div>

                    <div
                      style={{
                        background: 'var(--bg-canvas)',
                        border: '1px solid var(--border-subtle)',
                        borderRadius: '14px',
                        padding: '1rem 1.2rem',
                        fontSize: '0.9rem',
                        display: 'grid',
                        gap: '0.35rem',
                      }}
                    >
                      <div><strong>Patient:</strong> {form.patientName} ({form.phone})</div>
                      <div><strong>Specialization:</strong> {form.specialization}</div>
                      <div><strong>Preferred Date &amp; Time:</strong> {form.preferredDate} at {form.preferredTime}</div>
                    </div>

                    {error && <p style={{ color: 'var(--rose-700)', margin: 0, fontSize: '0.88rem' }}>{error}</p>}

                    <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
                      <button type="button" className="btn btn-secondary" onClick={() => setStep(2)}>
                        Back
                      </button>
                      <button type="submit" className="btn btn-primary" disabled={submitting}>
                        {submitting ? 'Submitting Request...' : 'Submit Appointment Request'}
                      </button>
                    </div>
                  </form>
                )}
              </>
            )}

            {/* Status Lookup Bar */}
            <div
              id="status-check"
              style={{
                marginTop: '2rem',
                paddingTop: '1.5rem',
                borderTop: '1px solid var(--border-subtle)',
              }}
            >
              <form
                onSubmit={handleStatusLookup}
                style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.65rem' }}
              >
                <span style={{ fontSize: '0.86rem', fontWeight: 700, color: 'var(--teal-950)' }}>
                  Track Existing Request:
                </span>
                <input
                  type="text"
                  className="field-input"
                  style={{ maxWidth: 210, padding: '0.52rem 0.8rem' }}
                  placeholder="Enter code (e.g. REQ-2612-841)"
                  value={lookupCode}
                  onChange={(e) => setLookupCode(e.target.value)}
                />
                <button type="submit" className="btn btn-secondary btn-sm" disabled={lookingUp}>
                  <Search size={14} />
                  {lookingUp ? 'Checking...' : 'Check Status'}
                </button>
              </form>

              {lookupError && (
                <p style={{ color: 'var(--rose-700)', fontSize: '0.84rem', margin: '0.6rem 0 0' }}>
                  {lookupError}
                </p>
              )}

              {lookupResult && (
                <div
                  style={{
                    marginTop: '0.85rem',
                    padding: '0.9rem 1rem',
                    borderRadius: '12px',
                    background: 'var(--bg-mist-soft)',
                    border: '1px solid var(--border-subtle)',
                    fontSize: '0.88rem',
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.75rem',
                  }}
                >
                  <div>
                    <strong>{lookupResult.referenceCode}</strong> · {lookupResult.patientName} ({lookupResult.specialization}) —{' '}
                    {lookupResult.preferredDate} at {lookupResult.preferredTime}
                    {lookupResult.adminNote && (
                      <div style={{ color: 'var(--ink-600)', marginTop: '0.25rem' }}>
                        Clinic Note: {lookupResult.adminNote}
                      </div>
                    )}
                  </div>
                  <span className={`status-badge status-${lookupResult.status}`}>
                    {lookupResult.status === 'pending' ? 'Pending Review' : lookupResult.status}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
