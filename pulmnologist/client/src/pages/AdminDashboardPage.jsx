import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  Award,
  BarChart3,
  CalendarCheck2,
  ChevronDown,
  Clock,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Mail,
  MapPin,
  Menu,
  MessageSquare,
  Pencil,
  Phone,
  Plus,
  Save,
  ShieldCheck,
  Stethoscope,
  Trash2,
  Upload,
  UserCircle2,
  Users,
  Video,
  X,
} from 'lucide-react';
import { api } from '../api/client.js';
import { LungMark } from '../components/LungMark.jsx';
import { VisitorGrowthChart } from '../components/VisitorGrowthChart.jsx';
import '../styles/admin.css';

export function AdminDashboardPage({ adminUser, onSiteDataChange }) {
  const navigate = useNavigate();
  const [tab, setTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState('');

  // Responsive mobile sidebar & top-right profile dropdown
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const profileMenuRef = useRef(null);

  const [sessionAdmin, setSessionAdmin] = useState(adminUser || null);
  const [dashboard, setDashboard] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [profile, setProfile] = useState(null);
  const [specializations, setSpecializations] = useState([]);
  const [videos, setVideos] = useState([]);

  const [aptFilter, setAptFilter] = useState('all');
  const [editingAptNotes, setEditingAptNotes] = useState({});
  const [editingEnqNotes, setEditingEnqNotes] = useState({});

  const [newSpec, setNewSpec] = useState({
    name: '',
    category: 'Respiratory Care',
    shortDesc: '',
    overview: '',
    symptomsText: '',
    diagnostics: '',
    treatmentApproach: '',
    featured: true,
  });

  const [newVideo, setNewVideo] = useState({
    patientLabel: '',
    condition: 'Asthma',
    title: '',
    quote: '',
    duration: '01:40',
    thumbnail: '/images/patient-1.jpg',
    videoUrl: '',
    consentVerified: true,
    consentDate: new Date().toISOString().slice(0, 10),
    published: true,
  });

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  }

  async function loadAllAdminData() {
    setLoading(true);
    try {
      const [meRes, dash, aptRes, enqRes, profRes, specRes, vidRes] = await Promise.all([
        api.getAdminMe(),
        api.getAdminDashboard(),
        api.getAdminAppointments(),
        api.getAdminEnquiries(),
        api.getAdminProfile(),
        api.getAdminSpecializations(),
        api.getAdminVideos(),
      ]);
      setSessionAdmin(meRes?.admin || adminUser || null);
      setDashboard(dash);
      setAppointments(aptRes.appointments || []);
      setEnquiries(enqRes.enquiries || []);
      setProfile(profRes.profile);
      setSpecializations(specRes.specializations || []);
      setVideos(vidRes.videos || []);
    } catch (err) {
      if (err.status === 401) {
        await api.adminLogout().catch(() => {});
        navigate('/admin/login', { replace: true });
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAllAdminData();
  }, []);

  // Close profile dropdown on outside click or Escape key
  useEffect(() => {
    function handleOutsideClick(e) {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target)) {
        setProfileMenuOpen(false);
      }
    }
    function handleEscape(e) {
      if (e.key === 'Escape') {
        setProfileMenuOpen(false);
        setMobileNavOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  async function handleLogout() {
    setProfileMenuOpen(false);
    setMobileNavOpen(false);
    await api.adminLogout();
    setSessionAdmin(null);
    navigate('/admin/login', { replace: true });
  }

  function handleNavigateTab(nextTab) {
    setTab(nextTab);
    setProfileMenuOpen(false);
    setMobileNavOpen(false);
    if (nextTab !== 'profile') {
      setIsEditingProfile(false);
    }
  }

  async function handleAppointmentAction(apt, status) {
    try {
      const note = editingAptNotes[apt.id] !== undefined ? editingAptNotes[apt.id] : apt.adminNote;
      const res = await api.updateAppointment(apt.id, { status, adminNote: note });
      setAppointments((prev) => prev.map((a) => (a.id === apt.id ? res.appointment : a)));
      const dash = await api.getAdminDashboard();
      setDashboard(dash);
      showToast(`Appointment ${apt.referenceCode} marked as ${status}.`);
    } catch (err) {
      showToast(err.message);
    }
  }

  async function handleEnquiryAction(enq, status) {
    try {
      const note = editingEnqNotes[enq.id] !== undefined ? editingEnqNotes[enq.id] : enq.adminNote;
      const res = await api.updateEnquiry(enq.id, { status, adminNote: note });
      setEnquiries((prev) => prev.map((e) => (e.id === enq.id ? res.enquiry : e)));
      const dash = await api.getAdminDashboard();
      setDashboard(dash);
      showToast('Enquiry updated.');
    } catch (err) {
      showToast(err.message);
    }
  }

  async function handleProfileSave(e) {
    e.preventDefault();
    try {
      const res = await api.updateAdminProfile(profile);
      setProfile(res.profile);
      setIsEditingProfile(false);
      onSiteDataChange?.();
      showToast('Profile information updated successfully.');
    } catch (err) {
      showToast(err.message);
    }
  }

  async function handleMediaUpload(file, onUrl) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const res = await api.uploadMedia(file.name, reader.result);
        onUrl(res.url);
        showToast('Media uploaded successfully.');
      } catch (err) {
        showToast(err.message);
      }
    };
    reader.readAsDataURL(file);
  }

  async function handleCreateSpec(e) {
    e.preventDefault();
    try {
      const payload = {
        ...newSpec,
        symptoms: newSpec.symptomsText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
      };
      const res = await api.createSpecialization(payload);
      setSpecializations((prev) => [...prev, res.specialization]);
      setNewSpec({
        name: '',
        category: 'Respiratory Care',
        shortDesc: '',
        overview: '',
        symptomsText: '',
        diagnostics: '',
        treatmentApproach: '',
        featured: true,
      });
      onSiteDataChange?.();
      showToast('Specialization added to live site.');
    } catch (err) {
      showToast(err.message);
    }
  }

  async function handleToggleSpecActive(spec) {
    const res = await api.updateSpecialization(spec.id, { active: !spec.active });
    setSpecializations((prev) => prev.map((s) => (s.id === spec.id ? res.specialization : s)));
    onSiteDataChange?.();
    showToast(`${spec.name} visibility updated.`);
  }

  async function handleDeleteSpec(id) {
    await api.deleteSpecialization(id);
    setSpecializations((prev) => prev.filter((s) => s.id !== id));
    onSiteDataChange?.();
    showToast('Specialization removed.');
  }

  async function handleCreateVideo(e) {
    e.preventDefault();
    try {
      const res = await api.createVideo(newVideo);
      setVideos((prev) => [res.video, ...prev]);
      setNewVideo({
        patientLabel: '',
        condition: 'Asthma',
        title: '',
        quote: '',
        duration: '01:40',
        thumbnail: '/images/patient-1.jpg',
        videoUrl: '',
        consentVerified: true,
        consentDate: new Date().toISOString().slice(0, 10),
        published: true,
      });
      onSiteDataChange?.();
      showToast('Patient testimonial video saved.');
    } catch (err) {
      showToast(err.message);
    }
  }

  async function handleToggleVideoField(video, field) {
    const res = await api.updateVideo(video.id, { [field]: !video[field] });
    setVideos((prev) => prev.map((v) => (v.id === video.id ? res.video : v)));
    onSiteDataChange?.();
    showToast('Patient video settings updated.');
  }

  async function handleDeleteVideo(id) {
    await api.deleteVideo(id);
    setVideos((prev) => prev.filter((v) => v.id !== id));
    onSiteDataChange?.();
    showToast('Patient video deleted.');
  }

  if (loading) {
    return (
      <div className="btb-loading-screen">
        <div className="btb-loading-card">
          <div className="btb-kpi-icon-wrap">
            <LungMark size={20} />
          </div>
          <span>Loading Beyond the Breath Admin Dashboard...</span>
        </div>
      </div>
    );
  }

  const filteredAppointments =
    aptFilter === 'all' ? appointments : appointments.filter((a) => a.status === aptFilter);

  // Standalone Doctor Profile section removed from sidebar navigation!
  const navItems = [
    { id: 'overview', label: 'Dashboard', icon: BarChart3 },
    {
      id: 'appointments',
      label: 'Appointments',
      icon: CalendarCheck2,
      badge: dashboard?.stats?.pendingAppointments || 0,
    },
    {
      id: 'enquiries',
      label: 'Enquiries',
      icon: MessageSquare,
      badge: dashboard?.stats?.newEnquiries || 0,
    },
    { id: 'specializations', label: 'Specializations', icon: Stethoscope },
    { id: 'videos', label: 'Patient Videos', icon: Video },
  ];

  const pageMeta = {
    overview: {
      title: 'Dashboard',
      sub: 'Overview of clinic visitors, appointment requests, and patient activity',
    },
    appointments: {
      title: 'Appointments',
      sub: 'Review, confirm, reschedule, or follow up on patient booking requests',
    },
    enquiries: {
      title: 'Enquiries',
      sub: 'Manage incoming patient questions, referrals, and clinic follow-ups',
    },
    specializations: {
      title: 'Specializations',
      sub: 'Update respiratory conditions displayed on the Beyond the Breath website',
    },
    videos: {
      title: 'Patient Videos',
      sub: 'Manage consent-verified patient recovery stories and testimonial videos',
    },
    profile: {
      title: 'Profile Information',
      sub: 'Doctor credentials, contact details, and clinic branding information',
    },
  };

  const activeMeta = pageMeta[tab] || pageMeta.overview;
  const doctorInitials = (profile?.shortName || profile?.name || 'Dr')
    .replace(/[^a-zA-Z\s]/g, '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();

  const loggedInEmail = sessionAdmin?.email || profile?.email || '';

  return (
    <div className="btb-admin-shell">
      {mobileNavOpen && (
        <div
          className="btb-sidebar-backdrop"
          onClick={() => setMobileNavOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Calm Botanical Sidebar — No standalone Doctor Profile item */}
      <aside className={`btb-sidebar ${mobileNavOpen ? 'open' : ''}`}>
        <div>
          <div className="btb-brand-row">
            <div className="btb-brand-mark">
              <LungMark size={22} />
            </div>
            <div>
              <div className="btb-brand-title">Beyond the Breath</div>
              <div className="btb-brand-subtitle">Hospital Admin</div>
            </div>
          </div>

          <div className="btb-nav-section-label">Workspace</div>
          <nav className="btb-nav-list" aria-label="Admin sidebar navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`btb-nav-btn ${tab === item.id ? 'active' : ''}`}
                  onClick={() => handleNavigateTab(item.id)}
                >
                  <span className="btb-nav-btn-left">
                    <Icon size={18} />
                    <span>{item.label}</span>
                  </span>
                  {item.badge > 0 && <span className="btb-nav-badge">{item.badge}</span>}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="btb-sidebar-footer">
          <Link to="/" className="btb-live-link">
            <ExternalLink size={15} />
            View Live Website
          </Link>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="btb-main">
        {/* Top Bar with Top-Right Profile Dropdown */}
        <header className="btb-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', minWidth: 0 }}>
            <button
              type="button"
              className="btb-mobile-menu-btn"
              aria-label="Toggle navigation menu"
              onClick={() => setMobileNavOpen((prev) => !prev)}
            >
              {mobileNavOpen ? <X size={19} /> : <Menu size={19} />}
            </button>
            <div style={{ minWidth: 0 }}>
              <h1 className="btb-topbar-title">{activeMeta.title}</h1>
              <p className="btb-topbar-sub">{activeMeta.sub}</p>
            </div>
          </div>

          {/* Profile Dropdown Menu — EXACTLY 3 options */}
          <div className="btb-profile-dropdown-wrap" ref={profileMenuRef}>
            <button
              type="button"
              className="btb-profile-trigger"
              aria-haspopup="menu"
              aria-expanded={profileMenuOpen}
              onClick={() => setProfileMenuOpen((open) => !open)}
            >
              {profile?.heroImage ? (
                <img
                  src={profile.heroImage}
                  alt={profile.name || 'Doctor profile'}
                  className="btb-avatar-img"
                />
              ) : (
                <span className="btb-avatar-fallback">{doctorInitials}</span>
              )}
              <span className="btb-trigger-meta">
                <span className="btb-trigger-name">{profile?.name || 'Doctor'}</span>
                <span className="btb-trigger-role">
                  {profile?.clinicTagline || 'Pulmonology Specialist'}
                </span>
              </span>
              <ChevronDown
                size={16}
                className={`btb-trigger-chevron ${profileMenuOpen ? 'open' : ''}`}
              />
            </button>

            {profileMenuOpen && (
              <div className="btb-dropdown-menu" role="menu" aria-label="Admin profile menu">
                <div className="btb-dropdown-header">
                  {profile?.heroImage ? (
                    <img
                      src={profile.heroImage}
                      alt={profile.name || 'Doctor'}
                      className="btb-avatar-img"
                    />
                  ) : (
                    <span className="btb-avatar-fallback">{doctorInitials}</span>
                  )}
                  <div style={{ minWidth: 0 }}>
                    <div className="btb-dropdown-header-name">{profile?.name}</div>
                    <div className="btb-dropdown-header-email">{loggedInEmail}</div>
                  </div>
                </div>

                {/* Option 1: Profile Information */}
                <button
                  type="button"
                  role="menuitem"
                  className={`btb-dropdown-item ${tab === 'profile' ? 'active' : ''}`}
                  onClick={() => handleNavigateTab('profile')}
                >
                  <UserCircle2 size={18} color="var(--btb-botanical)" />
                  <span>Profile Information</span>
                </button>

                {/* Option 2: Dashboard */}
                <button
                  type="button"
                  role="menuitem"
                  className={`btb-dropdown-item ${tab === 'overview' ? 'active' : ''}`}
                  onClick={() => handleNavigateTab('overview')}
                >
                  <LayoutDashboard size={18} color="var(--btb-botanical)" />
                  <span>Dashboard</span>
                </button>

                {/* Option 3: Sign Out */}
                <button
                  type="button"
                  role="menuitem"
                  className="btb-dropdown-item danger"
                  onClick={handleLogout}
                >
                  <LogOut size={18} />
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>
        </header>

        <main className="btb-content">
          {toast && <div className="btb-toast" role="status">{toast}</div>}

          {/* ---------------- DASHBOARD OVERVIEW ---------------- */}
          {tab === 'overview' && dashboard && (
            <>
              <div className="btb-welcome-banner">
                <div>
                  <h2 className="btb-welcome-title">
                    Welcome back, {profile?.shortName || profile?.name}
                  </h2>
                  <p className="btb-welcome-desc">
                    You have <strong>{dashboard.stats.pendingAppointments}</strong> appointment requests awaiting review and <strong>{dashboard.stats.newEnquiries}</strong> new patient enquiries.
                  </p>
                </div>
                <button
                  type="button"
                  className="btb-btn btb-btn-primary btb-btn-sm"
                  onClick={() => handleNavigateTab('appointments')}
                >
                  <CalendarCheck2 size={15} />
                  Review Appointments
                </button>
              </div>

              <div className="btb-kpi-grid">
                <div className="btb-kpi-card">
                  <div className="btb-kpi-top">
                    <span>TOTAL VISITORS</span>
                    <span className="btb-kpi-icon-wrap">
                      <Users size={17} />
                    </span>
                  </div>
                  <div className="btb-kpi-value">
                    {dashboard.stats.totalVisitors.toLocaleString()}
                  </div>
                  <div className="btb-kpi-meta positive">
                    +{dashboard.stats.visitorGrowthPercent}% vs prior 7 days
                  </div>
                </div>

                <div className="btb-kpi-card">
                  <div className="btb-kpi-top">
                    <span>APPOINTMENT REQUESTS</span>
                    <span className="btb-kpi-icon-wrap">
                      <CalendarCheck2 size={17} />
                    </span>
                  </div>
                  <div className="btb-kpi-value">{dashboard.stats.totalAppointments}</div>
                  <div className="btb-kpi-meta">
                    {dashboard.stats.pendingAppointments} pending · {dashboard.stats.confirmedAppointments} confirmed
                  </div>
                </div>

                <div className="btb-kpi-card">
                  <div className="btb-kpi-top">
                    <span>PATIENT ENQUIRIES</span>
                    <span className="btb-kpi-icon-wrap">
                      <MessageSquare size={17} />
                    </span>
                  </div>
                  <div className="btb-kpi-value">{dashboard.stats.totalEnquiries}</div>
                  <div className="btb-kpi-meta">
                    {dashboard.stats.newEnquiries} awaiting follow-up
                  </div>
                </div>

                <div className="btb-kpi-card">
                  <div className="btb-kpi-top">
                    <span>CONSENT VIDEOS</span>
                    <span className="btb-kpi-icon-wrap">
                      <Activity size={17} />
                    </span>
                  </div>
                  <div className="btb-kpi-value">{dashboard.stats.publishedVideos}</div>
                  <div className="btb-kpi-meta">
                    {dashboard.stats.activeSpecializations} active specializations
                  </div>
                </div>
              </div>

              <div className="btb-panel">
                <div className="btb-panel-head">
                  <div>
                    <h2 className="btb-panel-title">Website Visitor Growth (Last 14 Days)</h2>
                    <p className="btb-panel-sub">
                      Real-time page visits tracked across Beyond the Breath public sections
                    </p>
                  </div>
                  <span className="btb-status btb-status-confirmed">
                    {dashboard.stats.weeklyVisitors} visits this week
                  </span>
                </div>
                <VisitorGrowthChart history={dashboard.visitorHistory} />
              </div>

              <div className="btb-panel">
                <div className="btb-panel-head">
                  <div>
                    <h2 className="btb-panel-title">Recent Appointment Requests</h2>
                    <p className="btb-panel-sub">Latest patient bookings waiting for clinic review</p>
                  </div>
                  <button
                    type="button"
                    className="btb-btn btb-btn-secondary btb-btn-sm"
                    onClick={() => handleNavigateTab('appointments')}
                  >
                    Manage All
                  </button>
                </div>
                <div className="btb-table-wrap">
                  <table className="btb-table">
                    <thead>
                      <tr>
                        <th>Ref Code</th>
                        <th>Patient</th>
                        <th>Specialization</th>
                        <th>Preferred Slot</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {dashboard.recentAppointments.map((apt) => (
                        <tr key={apt.id}>
                          <td><strong>{apt.referenceCode}</strong></td>
                          <td>
                            <div style={{ fontWeight: 600 }}>{apt.patientName}</div>
                            <div style={{ fontSize: '0.8rem', color: 'var(--btb-text-muted)' }}>{apt.phone}</div>
                          </td>
                          <td>{apt.specialization}</td>
                          <td>{apt.preferredDate} · {apt.preferredTime}</td>
                          <td>
                            <span className={`btb-status btb-status-${apt.status}`}>{apt.status}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {/* ---------------- APPOINTMENTS ---------------- */}
          {tab === 'appointments' && (
            <div className="btb-panel">
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.25rem' }}>
                {['all', 'pending', 'confirmed', 'rescheduled', 'completed', 'declined'].map((st) => (
                  <button
                    key={st}
                    type="button"
                    className={`btb-chip ${aptFilter === st ? 'active' : ''}`}
                    onClick={() => setAptFilter(st)}
                  >
                    {st}
                  </button>
                ))}
              </div>

              <div className="btb-table-wrap">
                <table className="btb-table">
                  <thead>
                    <tr>
                      <th>Reference &amp; Patient</th>
                      <th>Condition &amp; Reason</th>
                      <th>Preferred Date/Time</th>
                      <th>Status &amp; Review Note</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAppointments.map((apt) => (
                      <tr key={apt.id}>
                        <td>
                          <strong>{apt.referenceCode}</strong>
                          <div style={{ fontWeight: 600 }}>{apt.patientName}</div>
                          <div style={{ fontSize: '0.8rem', color: 'var(--btb-text-muted)' }}>{apt.phone}</div>
                          {apt.email && (
                            <div style={{ fontSize: '0.78rem', color: 'var(--btb-text-soft)' }}>{apt.email}</div>
                          )}
                        </td>
                        <td style={{ maxWidth: 250 }}>
                          <div style={{ fontWeight: 700, color: 'var(--btb-botanical-dark)' }}>
                            {apt.specialization}
                          </div>
                          <div style={{ fontSize: '0.84rem', color: 'var(--btb-text-muted)', marginTop: '0.15rem' }}>
                            {apt.reason}
                          </div>
                        </td>
                        <td>
                          <div>{apt.preferredDate}</div>
                          <div style={{ fontWeight: 600 }}>{apt.preferredTime}</div>
                        </td>
                        <td style={{ minWidth: 215 }}>
                          <span className={`btb-status btb-status-${apt.status}`} style={{ marginBottom: '0.45rem' }}>
                            {apt.status}
                          </span>
                          <input
                            type="text"
                            className="btb-input"
                            style={{ padding: '0.45rem 0.65rem', fontSize: '0.82rem' }}
                            placeholder="Add confirmation/follow-up note..."
                            value={editingAptNotes[apt.id] !== undefined ? editingAptNotes[apt.id] : apt.adminNote}
                            onChange={(e) => setEditingAptNotes({ ...editingAptNotes, [apt.id]: e.target.value })}
                          />
                        </td>
                        <td>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
                            <button type="button" className="btb-btn btb-btn-primary btb-btn-sm" onClick={() => handleAppointmentAction(apt, 'confirmed')}>
                              Confirm
                            </button>
                            <button type="button" className="btb-btn btb-btn-secondary btb-btn-sm" onClick={() => handleAppointmentAction(apt, 'rescheduled')}>
                              Reschedule
                            </button>
                            <button type="button" className="btb-btn btb-btn-secondary btb-btn-sm" onClick={() => handleAppointmentAction(apt, 'completed')}>
                              Done
                            </button>
                            <button type="button" className="btb-btn btb-btn-danger btb-btn-sm" onClick={() => handleAppointmentAction(apt, 'declined')}>
                              Decline
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ---------------- ENQUIRIES ---------------- */}
          {tab === 'enquiries' && (
            <div className="btb-panel">
              <div className="btb-table-wrap">
                <table className="btb-table">
                  <thead>
                    <tr>
                      <th>Visitor</th>
                      <th>Subject &amp; Message</th>
                      <th>Follow-up Note</th>
                      <th>Status &amp; Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {enquiries.map((enq) => (
                      <tr key={enq.id}>
                        <td>
                          <strong>{enq.name}</strong>
                          <div style={{ fontSize: '0.82rem', color: 'var(--btb-text-muted)' }}>{enq.email}</div>
                          <div style={{ fontSize: '0.82rem', color: 'var(--btb-text-muted)' }}>{enq.phone}</div>
                        </td>
                        <td style={{ maxWidth: 320 }}>
                          <div style={{ fontWeight: 700, color: 'var(--btb-forest)' }}>{enq.subject}</div>
                          <div style={{ fontSize: '0.86rem', color: 'var(--btb-text-muted)', marginTop: '0.2rem' }}>
                            {enq.message}
                          </div>
                        </td>
                        <td style={{ minWidth: 215 }}>
                          <input
                            type="text"
                            className="btb-input"
                            style={{ padding: '0.45rem 0.65rem', fontSize: '0.83rem' }}
                            placeholder="Internal follow-up note..."
                            value={editingEnqNotes[enq.id] !== undefined ? editingEnqNotes[enq.id] : enq.adminNote}
                            onChange={(e) => setEditingEnqNotes({ ...editingEnqNotes, [enq.id]: e.target.value })}
                          />
                        </td>
                        <td>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', alignItems: 'flex-start' }}>
                            <span className={`btb-status btb-status-${enq.status}`}>
                              {enq.status.replace('_', ' ')}
                            </span>
                            <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                              <button type="button" className="btb-btn btb-btn-secondary btb-btn-sm" onClick={() => handleEnquiryAction(enq, 'in_progress')}>
                                In Progress
                              </button>
                              <button type="button" className="btb-btn btb-btn-primary btb-btn-sm" onClick={() => handleEnquiryAction(enq, 'resolved')}>
                                Resolve
                              </button>
                            </div>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ---------------- PROFILE INFORMATION (Accessed via Top-Right Dropdown ONLY) ---------------- */}
          {tab === 'profile' && profile && (
            <>
              <div className="btb-profile-hero-card">
                <div className="btb-profile-hero-left">
                  <img
                    src={profile.heroImage || '/images/doctor-hero.jpg'}
                    alt={profile.name}
                    className="btb-profile-large-avatar"
                  />
                  <div>
                    <span className="btb-status btb-status-confirmed" style={{ marginBottom: '0.45rem' }}>
                      <Award size={13} />
                      {profile.clinicTagline || 'Pulmonology Specialist'}
                    </span>
                    <h2 style={{ margin: '0.15rem 0 0.25rem', fontSize: '1.5rem', fontWeight: 800, color: 'var(--btb-forest)' }}>
                      {profile.name}
                    </h2>
                    <div style={{ fontFamily: 'var(--btb-font-dm)', fontSize: '0.92rem', color: 'var(--btb-text-muted)' }}>
                      {profile.designation}
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="btb-btn btb-btn-secondary btb-btn-sm"
                    onClick={() => handleNavigateTab('overview')}
                  >
                    <LayoutDashboard size={15} />
                    Back to Dashboard
                  </button>
                  <button
                    type="button"
                    className={`btb-btn btb-btn-sm ${isEditingProfile ? 'btb-btn-secondary' : 'btb-btn-primary'}`}
                    onClick={() => setIsEditingProfile((v) => !v)}
                  >
                    {isEditingProfile ? <X size={15} /> : <Pencil size={15} />}
                    {isEditingProfile ? 'Cancel Edit' : 'Edit Profile'}
                  </button>
                </div>
              </div>

              {!isEditingProfile ? (
                <div className="btb-panel">
                  <div className="btb-panel-head">
                    <div>
                      <h3 className="btb-panel-title">Doctor Details &amp; Contact Information</h3>
                      <p className="btb-panel-sub">Live profile records loaded directly from the clinic database</p>
                    </div>
                  </div>

                  <div className="btb-profile-info-grid">
                    <div className="btb-profile-detail-box">
                      <div className="btb-profile-detail-label">Account Login Email</div>
                      <div className="btb-profile-detail-val" style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                        <Mail size={15} color="var(--btb-botanical)" />
                        {loggedInEmail}
                      </div>
                    </div>
                    <div className="btb-profile-detail-box">
                      <div className="btb-profile-detail-label">Clinic Public Email</div>
                      <div className="btb-profile-detail-val">{profile.email}</div>
                    </div>
                    <div className="btb-profile-detail-box">
                      <div className="btb-profile-detail-label">Specialization / Department</div>
                      <div className="btb-profile-detail-val">{profile.clinicTagline}</div>
                    </div>
                    <div className="btb-profile-detail-box">
                      <div className="btb-profile-detail-label">Clinical Experience</div>
                      <div className="btb-profile-detail-val">{profile.experienceYears} years</div>
                    </div>
                    <div className="btb-profile-detail-box">
                      <div className="btb-profile-detail-label">Clinic Phone</div>
                      <div className="btb-profile-detail-val" style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                        <Phone size={15} color="var(--btb-botanical)" />
                        {profile.phone}
                      </div>
                    </div>
                    <div className="btb-profile-detail-box">
                      <div className="btb-profile-detail-label">Consultation Hours</div>
                      <div className="btb-profile-detail-val" style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                        <Clock size={15} color="var(--btb-botanical)" />
                        {profile.consultationHours}
                      </div>
                    </div>
                    <div className="btb-profile-detail-box" style={{ gridColumn: '1 / -1' }}>
                      <div className="btb-profile-detail-label">Clinic Address</div>
                      <div className="btb-profile-detail-val" style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                        <MapPin size={15} color="var(--btb-botanical)" />
                        {profile.address}, {profile.city}
                      </div>
                    </div>
                    <div className="btb-profile-detail-box" style={{ gridColumn: '1 / -1' }}>
                      <div className="btb-profile-detail-label">About Summary</div>
                      <div className="btb-profile-detail-val">{profile.aboutSummary}</div>
                    </div>
                    <div className="btb-profile-detail-box" style={{ gridColumn: '1 / -1' }}>
                      <div className="btb-profile-detail-label">Personal Branding Quote</div>
                      <div className="btb-profile-detail-val" style={{ fontStyle: 'italic' }}>
                        “{profile.brandingQuote}”
                      </div>
                    </div>
                    <div className="btb-profile-detail-box" style={{ gridColumn: '1 / -1' }}>
                      <div className="btb-profile-detail-label">Achievements &amp; Recognition</div>
                      <ul style={{ margin: '0.35rem 0 0', paddingLeft: '1.15rem', display: 'grid', gap: '0.35rem', fontSize: '0.9rem', color: 'var(--btb-forest)' }}>
                        {(profile.achievements || []).map((ach, idx) => (
                          <li key={idx}>{ach}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              ) : (
                <form className="btb-panel" onSubmit={handleProfileSave} style={{ display: 'grid', gap: '1.15rem' }}>
                  <div className="btb-panel-head" style={{ marginBottom: 0 }}>
                    <div>
                      <h3 className="btb-panel-title">Edit Doctor Profile Information</h3>
                      <p className="btb-panel-sub">Updates are saved securely via the existing profile API</p>
                    </div>
                  </div>

                  <div className="btb-field-grid">
                    <div>
                      <label className="btb-label">Clinic / Brand Name</label>
                      <input
                        className="btb-input"
                        value={profile.clinicName}
                        onChange={(e) => setProfile({ ...profile, clinicName: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="btb-label">Doctor Full Name &amp; Credentials</label>
                      <input
                        className="btb-input"
                        value={profile.name}
                        onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="btb-field-grid">
                    <div>
                      <label className="btb-label">Designation</label>
                      <input
                        className="btb-input"
                        value={profile.designation}
                        onChange={(e) => setProfile({ ...profile, designation: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="btb-label">Experience Years</label>
                      <input
                        className="btb-input"
                        value={profile.experienceYears}
                        onChange={(e) => setProfile({ ...profile, experienceYears: e.target.value })}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="btb-label">Hero Subheadline</label>
                    <textarea
                      rows={2}
                      className="btb-textarea"
                      value={profile.heroSubheadline}
                      onChange={(e) => setProfile({ ...profile, heroSubheadline: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="btb-label">Personal Branding Quote</label>
                    <textarea
                      rows={2}
                      className="btb-textarea"
                      value={profile.brandingQuote}
                      onChange={(e) => setProfile({ ...profile, brandingQuote: e.target.value })}
                    />
                  </div>

                  <div>
                    <label className="btb-label">About the Doctor Summary</label>
                    <textarea
                      rows={3}
                      className="btb-textarea"
                      value={profile.aboutSummary}
                      onChange={(e) => setProfile({ ...profile, aboutSummary: e.target.value })}
                    />
                  </div>

                  <div className="btb-field-grid">
                    <div>
                      <label className="btb-label">Profile / Hero Portrait Image</label>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <input
                          className="btb-input"
                          value={profile.heroImage}
                          onChange={(e) => setProfile({ ...profile, heroImage: e.target.value })}
                        />
                        <label className="btb-btn btb-btn-secondary btb-btn-sm" style={{ cursor: 'pointer', whiteSpace: 'nowrap' }}>
                          <Upload size={14} /> Upload
                          <input
                            type="file"
                            accept="image/*"
                            hidden
                            onChange={(e) => handleMediaUpload(e.target.files?.[0], (url) => setProfile({ ...profile, heroImage: url }))}
                          />
                        </label>
                      </div>
                    </div>
                    <div>
                      <label className="btb-label">About Section Image</label>
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <input
                          className="btb-input"
                          value={profile.aboutImage}
                          onChange={(e) => setProfile({ ...profile, aboutImage: e.target.value })}
                        />
                        <label className="btb-btn btb-btn-secondary btb-btn-sm" style={{ cursor: 'pointer', whiteSpace: 'nowrap' }}>
                          <Upload size={14} /> Upload
                          <input
                            type="file"
                            accept="image/*"
                            hidden
                            onChange={(e) => handleMediaUpload(e.target.files?.[0], (url) => setProfile({ ...profile, aboutImage: url }))}
                          />
                        </label>
                      </div>
                    </div>
                  </div>

                  <div className="btb-field-grid">
                    <div>
                      <label className="btb-label">Clinic Phone</label>
                      <input
                        className="btb-input"
                        value={profile.phone}
                        onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="btb-label">Clinic Email</label>
                      <input
                        className="btb-input"
                        value={profile.email}
                        onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="btb-field-grid">
                    <div>
                      <label className="btb-label">Consultation Hours</label>
                      <input
                        className="btb-input"
                        value={profile.consultationHours}
                        onChange={(e) => setProfile({ ...profile, consultationHours: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="btb-label">Clinic Address</label>
                      <input
                        className="btb-input"
                        value={profile.address}
                        onChange={(e) => setProfile({ ...profile, address: e.target.value })}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="btb-label">Achievements (one per line)</label>
                    <textarea
                      rows={4}
                      className="btb-textarea"
                      value={(profile.achievements || []).join('\n')}
                      onChange={(e) =>
                        setProfile({
                          ...profile,
                          achievements: e.target.value.split('\n').filter((line) => line.trim() !== ''),
                        })
                      }
                    />
                  </div>

                  <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
                    <button type="submit" className="btb-btn btb-btn-primary">
                      <Save size={16} />
                      Save Profile Changes
                    </button>
                    <button
                      type="button"
                      className="btb-btn btb-btn-secondary"
                      onClick={() => setIsEditingProfile(false)}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </>
          )}

          {/* ---------------- SPECIALIZATIONS ---------------- */}
          {tab === 'specializations' && (
            <div style={{ display: 'grid', gap: '1.5rem' }}>
              <form className="btb-panel" onSubmit={handleCreateSpec} style={{ display: 'grid', gap: '0.95rem', marginBottom: 0 }}>
                <h2 className="btb-panel-title">Add New Specialization</h2>
                <div className="btb-field-grid">
                  <div>
                    <label className="btb-label">Condition / Service Name *</label>
                    <input
                      required
                      className="btb-input"
                      placeholder="e.g., Interstitial Lung Disease"
                      value={newSpec.name}
                      onChange={(e) => setNewSpec({ ...newSpec, name: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="btb-label">Category</label>
                    <input
                      className="btb-input"
                      value={newSpec.category}
                      onChange={(e) => setNewSpec({ ...newSpec, category: e.target.value })}
                    />
                  </div>
                </div>
                <div>
                  <label className="btb-label">Patient-Friendly Overview</label>
                  <textarea
                    rows={2}
                    className="btb-textarea"
                    value={newSpec.overview}
                    onChange={(e) => setNewSpec({ ...newSpec, overview: e.target.value })}
                  />
                </div>
                <div className="btb-field-grid">
                  <div>
                    <label className="btb-label">Common Symptoms (one per line)</label>
                    <textarea
                      rows={3}
                      className="btb-textarea"
                      value={newSpec.symptomsText}
                      onChange={(e) => setNewSpec({ ...newSpec, symptomsText: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="btb-label">Diagnostics &amp; Treatment Approach</label>
                    <textarea
                      rows={3}
                      className="btb-textarea"
                      placeholder="How the clinic diagnoses & treats..."
                      value={newSpec.treatmentApproach}
                      onChange={(e) => setNewSpec({ ...newSpec, treatmentApproach: e.target.value })}
                    />
                  </div>
                </div>
                <div>
                  <button type="submit" className="btb-btn btb-btn-primary btb-btn-sm">
                    <Plus size={15} />
                    Add Specialization
                  </button>
                </div>
              </form>

              <div className="btb-panel" style={{ marginBottom: 0 }}>
                <h2 className="btb-panel-title" style={{ marginBottom: '1rem' }}>Current Specializations</h2>
                <div style={{ display: 'grid', gap: '0.75rem' }}>
                  {specializations.map((spec) => (
                    <div key={spec.id} className="btb-list-row">
                      <div>
                        <div style={{ fontWeight: 700, color: 'var(--btb-forest)' }}>{spec.name}</div>
                        <div style={{ fontSize: '0.84rem', color: 'var(--btb-text-muted)' }}>
                          {spec.category} · {spec.shortDesc || spec.overview?.slice(0, 90)}
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                        <button type="button" className="btb-btn btb-btn-secondary btb-btn-sm" onClick={() => handleToggleSpecActive(spec)}>
                          {spec.active ? 'Published' : 'Hidden'}
                        </button>
                        <button type="button" className="btb-btn btb-btn-danger btb-btn-sm" onClick={() => handleDeleteSpec(spec.id)} aria-label={`Delete ${spec.name}`}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ---------------- PATIENT VIDEOS ---------------- */}
          {tab === 'videos' && (
            <div style={{ display: 'grid', gap: '1.5rem' }}>
              <form className="btb-panel" onSubmit={handleCreateVideo} style={{ display: 'grid', gap: '0.95rem', marginBottom: 0 }}>
                <h2 className="btb-panel-title">Add Consent-Verified Patient Testimonial Video</h2>
                <div className="btb-field-grid">
                  <div>
                    <label className="btb-label">Patient Name / Label *</label>
                    <input
                      required
                      className="btb-input"
                      placeholder="e.g., Kavitha R. · Age 46"
                      value={newVideo.patientLabel}
                      onChange={(e) => setNewVideo({ ...newVideo, patientLabel: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="btb-label">Condition Treated</label>
                    <input
                      className="btb-input"
                      value={newVideo.condition}
                      onChange={(e) => setNewVideo({ ...newVideo, condition: e.target.value })}
                    />
                  </div>
                </div>
                <div>
                  <label className="btb-label">Headline / Experience Title *</label>
                  <input
                    required
                    className="btb-input"
                    placeholder="e.g., Sleeping soundly again after CPAP calibration"
                    value={newVideo.title}
                    onChange={(e) => setNewVideo({ ...newVideo, title: e.target.value })}
                  />
                </div>
                <div>
                  <label className="btb-label">Patient Testimonial Summary Quote</label>
                  <textarea
                    rows={2}
                    className="btb-textarea"
                    value={newVideo.quote}
                    onChange={(e) => setNewVideo({ ...newVideo, quote: e.target.value })}
                  />
                </div>
                <div className="btb-field-grid">
                  <div>
                    <label className="btb-label">Video URL (MP4 / YouTube) or Upload Video</label>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <input
                        className="btb-input"
                        placeholder="Optional MP4/YouTube URL"
                        value={newVideo.videoUrl}
                        onChange={(e) => setNewVideo({ ...newVideo, videoUrl: e.target.value })}
                      />
                      <label className="btb-btn btb-btn-secondary btb-btn-sm" style={{ cursor: 'pointer', whiteSpace: 'nowrap' }}>
                        <Upload size={14} /> MP4
                        <input
                          type="file"
                          accept="video/mp4,video/webm"
                          hidden
                          onChange={(e) => handleMediaUpload(e.target.files?.[0], (url) => setNewVideo({ ...newVideo, videoUrl: url }))}
                        />
                      </label>
                    </div>
                  </div>
                  <div>
                    <label className="btb-label">Thumbnail Image</label>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <input
                        className="btb-input"
                        value={newVideo.thumbnail}
                        onChange={(e) => setNewVideo({ ...newVideo, thumbnail: e.target.value })}
                      />
                      <label className="btb-btn btb-btn-secondary btb-btn-sm" style={{ cursor: 'pointer', whiteSpace: 'nowrap' }}>
                        <Upload size={14} /> Img
                        <input
                          type="file"
                          accept="image/*"
                          hidden
                          onChange={(e) => handleMediaUpload(e.target.files?.[0], (url) => setNewVideo({ ...newVideo, thumbnail: url }))}
                        />
                      </label>
                    </div>
                  </div>
                </div>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.88rem', fontWeight: 600, color: 'var(--btb-forest)' }}>
                  <input
                    type="checkbox"
                    checked={newVideo.consentVerified}
                    onChange={(e) => setNewVideo({ ...newVideo, consentVerified: e.target.checked })}
                  />
                  Signed Patient Consent Verified on File (Required for Public Display)
                </label>
                <div>
                  <button type="submit" className="btb-btn btb-btn-primary btb-btn-sm">
                    <Plus size={15} />
                    Save Patient Video
                  </button>
                </div>
              </form>

              <div className="btb-panel" style={{ marginBottom: 0 }}>
                <h2 className="btb-panel-title" style={{ marginBottom: '1rem' }}>Patient Videos Library</h2>
                <div style={{ display: 'grid', gap: '0.85rem' }}>
                  {videos.map((v) => (
                    <div key={v.id} className="btb-list-row">
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem' }}>
                        <img
                          src={v.thumbnail}
                          alt={v.title}
                          style={{ width: 88, height: 58, objectFit: 'cover', borderRadius: 12, border: '1px solid var(--btb-border)' }}
                        />
                        <div>
                          <div style={{ fontWeight: 700, color: 'var(--btb-forest)' }}>{v.title}</div>
                          <div style={{ fontSize: '0.82rem', color: 'var(--btb-text-muted)' }}>
                            {v.patientLabel} · {v.condition}
                          </div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'center' }}>
                        <button
                          type="button"
                          className={`btb-btn btb-btn-sm ${v.consentVerified ? 'btb-btn-primary' : 'btb-btn-secondary'}`}
                          onClick={() => handleToggleVideoField(v, 'consentVerified')}
                        >
                          <ShieldCheck size={14} />
                          {v.consentVerified ? 'Consent Verified' : 'Consent Missing'}
                        </button>
                        <button
                          type="button"
                          className="btb-btn btb-btn-secondary btb-btn-sm"
                          onClick={() => handleToggleVideoField(v, 'published')}
                        >
                          {v.published ? 'Published' : 'Draft'}
                        </button>
                        <button type="button" className="btb-btn btb-btn-danger btb-btn-sm" onClick={() => handleDeleteVideo(v.id)} aria-label={`Delete ${v.title}`}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
