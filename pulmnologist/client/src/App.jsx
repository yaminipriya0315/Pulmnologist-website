import React, { useCallback, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { api } from './api/client.js';
import { Navbar } from './components/Navbar.jsx';
import { Footer } from './components/Footer.jsx';
import { HomePage } from './pages/HomePage.jsx';
import {
  AboutPage,
  BookingPage,
  ContactPage,
  SpecializationsPage,
  TestimonialsPage,
  WhyChooseUsPage,
} from './pages/PublicPages.jsx';
import { AmbientLungBackground } from './components/AmbientLungBackground.jsx';
import { AdminLoginPage } from './pages/AdminLoginPage.jsx';
import { AdminDashboardPage } from './pages/AdminDashboardPage.jsx';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function PublicLayout({ profile, children }) {
  return (
    <div className="public-shell">
      <AmbientLungBackground />
      <div className="public-content-layer">
        <Navbar profile={profile} />
        <main style={{ flex: 1 }}>{children}</main>
        <Footer profile={profile} />
      </div>
    </div>
  );
}

export default function App() {
  const [siteData, setSiteData] = useState(null);
  const [error, setError] = useState('');
  const [adminUser, setAdminUser] = useState(null);

  const loadSiteData = useCallback(async () => {
    try {
      const data = await api.getSiteData();
      setSiteData(data);
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    loadSiteData();
    if (!sessionStorage.getItem('respiro_visit_logged')) {
      sessionStorage.setItem('respiro_visit_logged', '1');
      api.recordVisit().catch(() => {});
    }
  }, [loadSiteData]);

  if (error) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: '2rem', textAlign: 'center' }}>
        <div>
          <h1 className="serif-title">Unable to connect to RespiroCare Clinic Server</h1>
          <p style={{ color: 'var(--ink-600)' }}>{error}</p>
        </div>
      </div>
    );
  }

  if (!siteData) {
    return (
      <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', color: 'var(--teal-900)', fontWeight: 600 }}>
        Loading RespiroCare Pulmonology Clinic...
      </div>
    );
  }

  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        <Route
          path="/"
          element={
            <PublicLayout profile={siteData.profile}>
              <HomePage siteData={siteData} />
            </PublicLayout>
          }
        />
        <Route
          path="/about"
          element={
            <PublicLayout profile={siteData.profile}>
              <AboutPage siteData={siteData} />
            </PublicLayout>
          }
        />
        <Route
          path="/why-choose-us"
          element={
            <PublicLayout profile={siteData.profile}>
              <WhyChooseUsPage siteData={siteData} />
            </PublicLayout>
          }
        />
        <Route
          path="/specializations"
          element={
            <PublicLayout profile={siteData.profile}>
              <SpecializationsPage siteData={siteData} />
            </PublicLayout>
          }
        />
        <Route
          path="/book"
          element={
            <PublicLayout profile={siteData.profile}>
              <BookingPage siteData={siteData} />
            </PublicLayout>
          }
        />
        <Route
          path="/testimonials"
          element={
            <PublicLayout profile={siteData.profile}>
              <TestimonialsPage siteData={siteData} />
            </PublicLayout>
          }
        />
        <Route
          path="/contact"
          element={
            <PublicLayout profile={siteData.profile}>
              <ContactPage siteData={siteData} />
            </PublicLayout>
          }
        />
        <Route
          path="/admin/login"
          element={<AdminLoginPage onLoginSuccess={setAdminUser} />}
        />
        <Route
          path="/admin"
          element={<AdminDashboardPage adminUser={adminUser} onSiteDataChange={loadSiteData} />}
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
