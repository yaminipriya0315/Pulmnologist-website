import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { CalendarPlus, Menu, X } from 'lucide-react';
import { LungMark } from './LungMark.jsx';

export function Navbar({ profile }) {
  const [open, setOpen] = useState(false);

  const navItems = [
    { to: '/', label: 'Home' },
    { to: '/about', label: 'About Doctor' },
    { to: '/why-choose-us', label: 'Why Choose Us' },
    { to: '/specializations', label: 'Specializations' },
    { to: '/testimonials', label: 'Patient Stories' },
    { to: '/contact', label: 'Contact' },
  ];

  return (
    <header className="site-header">
      <div className="container navbar-inner">
        <Link to="/" className="brand-link" onClick={() => setOpen(false)}>
          <div className="brand-icon-wrap">
            <LungMark size={22} />
          </div>
          <div className="brand-text-group">
            <span className="brand-name">{profile?.clinicName || 'RespiroCare'}</span>
            <span className="brand-sub">{profile?.shortName || 'Dr. Rostova'}, MD, FCCP</span>
          </div>
        </Link>

        <nav className="nav-links" aria-label="Main navigation">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="nav-actions">
          <Link to="/book" className="btn btn-primary btn-sm">
            <CalendarPlus size={16} />
            Request Appointment
          </Link>
        </div>

        <button
          type="button"
          className="mobile-menu-btn"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      <div className={`mobile-drawer ${open ? 'open' : ''}`}>
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            onClick={() => setOpen(false)}
          >
            {item.label}
          </NavLink>
        ))}
        <Link to="/book" className="btn btn-primary" onClick={() => setOpen(false)}>
          <CalendarPlus size={16} />
          Request Appointment
        </Link>
      </div>
    </header>
  );
}
