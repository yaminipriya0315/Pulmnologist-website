import { Router } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  createAdminToken,
  getAdminPublicHint,
  requireAdmin,
  verifyAdminCredentials,
} from '../auth.js';
import { readDb, updateDb } from '../store.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const UPLOADS_DIR = path.join(__dirname, '..', 'uploads');

const router = Router();

router.get('/auth-meta', (_req, res) => {
  res.json(getAdminPublicHint());
});

router.post('/login', (req, res) => {
  const { email, password } = req.body || {};
  if (!verifyAdminCredentials(email, password)) {
    return res.status(401).json({ error: 'Invalid administrator email or password.' });
  }
  const token = createAdminToken(String(email).trim().toLowerCase());
  res.cookie('respiro_admin_token', token, {
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 1000 * 60 * 60 * 24 * 7,
  });
  res.json({
    token,
    admin: { email: String(email).trim().toLowerCase(), role: 'admin' },
  });
});

router.post('/logout', (_req, res) => {
  res.clearCookie('respiro_admin_token');
  res.json({ ok: true });
});

router.get('/me', requireAdmin, (req, res) => {
  res.json({ admin: { email: req.admin.email, role: req.admin.role } });
});

router.get('/dashboard', requireAdmin, async (_req, res) => {
  try {
    const db = await readDb();
    const history = db.analytics.visitorHistory || [];
    const recent7 = history.slice(-7);
    const prev7 = history.slice(-14, -7);
    const recentSum = recent7.reduce((s, d) => s + d.visitors, 0);
    const prevSum = prev7.reduce((s, d) => s + d.visitors, 0);
    const growthPercent = prevSum > 0 ? Math.round(((recentSum - prevSum) / prevSum) * 100) : 24;

    const pendingAppointments = db.appointments.filter((a) => a.status === 'pending').length;
    const confirmedAppointments = db.appointments.filter((a) => a.status === 'confirmed').length;
    const newEnquiries = db.enquiries.filter((e) => e.status === 'new').length;
    const publishedVideos = db.videos.filter((v) => v.published && v.consentVerified).length;

    res.json({
      stats: {
        totalVisitors: db.analytics.totalVisitors || 0,
        visitorGrowthPercent: growthPercent,
        weeklyVisitors: recentSum,
        totalAppointments: db.appointments.length,
        pendingAppointments,
        confirmedAppointments,
        totalEnquiries: db.enquiries.length,
        newEnquiries,
        totalVideos: db.videos.length,
        publishedVideos,
        activeSpecializations: db.specializations.filter((s) => s.active !== false).length,
      },
      visitorHistory: history,
      recentAppointments: db.appointments.slice(0, 8),
      recentEnquiries: db.enquiries.slice(0, 6),
    });
  } catch (err) {
    console.error('Error loading dashboard:', err);
    res.status(500).json({ error: 'Failed to load dashboard metrics.' });
  }
});

// Doctor Profile & Personal Branding
router.get('/profile', requireAdmin, async (_req, res) => {
  const db = await readDb();
  res.json({ profile: db.profile, whyChooseUs: db.whyChooseUs });
});

router.put('/profile', requireAdmin, async (req, res) => {
  try {
    const incoming = req.body || {};
    const updated = await updateDb((db) => {
      db.profile = {
        ...db.profile,
        ...incoming,
        qualifications: Array.isArray(incoming.qualifications)
          ? incoming.qualifications
          : db.profile.qualifications,
        achievements: Array.isArray(incoming.achievements)
          ? incoming.achievements
          : db.profile.achievements,
        areasOfExpertise: Array.isArray(incoming.areasOfExpertise)
          ? incoming.areasOfExpertise
          : db.profile.areasOfExpertise,
      };
      return db.profile;
    });
    res.json({ profile: updated, message: 'Doctor profile updated successfully.' });
  } catch (err) {
    console.error('Error updating profile:', err);
    res.status(500).json({ error: 'Failed to update doctor profile.' });
  }
});

// Specializations CRUD
router.get('/specializations', requireAdmin, async (_req, res) => {
  const db = await readDb();
  res.json({ specializations: db.specializations });
});

router.post('/specializations', requireAdmin, async (req, res) => {
  try {
    const body = req.body || {};
    if (!body.name?.trim()) {
      return res.status(400).json({ error: 'Specialization name is required.' });
    }
    const slug = body.name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const spec = {
      id: `spec-${crypto.randomUUID().slice(0, 8)}`,
      name: body.name.trim(),
      slug,
      category: body.category?.trim() || 'Respiratory Care',
      icon: body.icon?.trim() || 'Stethoscope',
      shortDesc: body.shortDesc?.trim() || '',
      overview: body.overview?.trim() || '',
      symptoms: Array.isArray(body.symptoms) ? body.symptoms.filter(Boolean) : [],
      diagnostics: body.diagnostics?.trim() || '',
      treatmentApproach: body.treatmentApproach?.trim() || '',
      featured: body.featured !== false,
      active: body.active !== false,
    };
    await updateDb((db) => {
      db.specializations.push(spec);
    });
    res.status(201).json({ specialization: spec });
  } catch (err) {
    console.error('Error creating specialization:', err);
    res.status(500).json({ error: 'Failed to add specialization.' });
  }
});

router.put('/specializations/:id', requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const body = req.body || {};
    const updated = await updateDb((db) => {
      const idx = db.specializations.findIndex((s) => s.id === id);
      if (idx === -1) return null;
      db.specializations[idx] = {
        ...db.specializations[idx],
        ...body,
        id,
      };
      return db.specializations[idx];
    });
    if (!updated) return res.status(404).json({ error: 'Specialization not found.' });
    res.json({ specialization: updated });
  } catch (err) {
    console.error('Error updating specialization:', err);
    res.status(500).json({ error: 'Failed to update specialization.' });
  }
});

router.delete('/specializations/:id', requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await updateDb((db) => {
      const before = db.specializations.length;
      db.specializations = db.specializations.filter((s) => s.id !== id);
      return db.specializations.length < before;
    });
    if (!deleted) return res.status(404).json({ error: 'Specialization not found.' });
    res.json({ ok: true });
  } catch (err) {
    console.error('Error deleting specialization:', err);
    res.status(500).json({ error: 'Failed to delete specialization.' });
  }
});

// Appointment Requests Review
router.get('/appointments', requireAdmin, async (_req, res) => {
  const db = await readDb();
  res.json({ appointments: db.appointments });
});

router.patch('/appointments/:id', requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { status, adminNote, preferredDate, preferredTime } = req.body || {};
    const allowedStatuses = ['pending', 'confirmed', 'rescheduled', 'declined', 'completed'];
    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid appointment status.' });
    }
    const updated = await updateDb((db) => {
      const apt = db.appointments.find((a) => a.id === id);
      if (!apt) return null;
      if (status) apt.status = status;
      if (adminNote !== undefined) apt.adminNote = String(adminNote);
      if (preferredDate) apt.preferredDate = String(preferredDate);
      if (preferredTime) apt.preferredTime = String(preferredTime);
      apt.updatedAt = new Date().toISOString();
      return apt;
    });
    if (!updated) return res.status(404).json({ error: 'Appointment request not found.' });
    res.json({ appointment: updated });
  } catch (err) {
    console.error('Error updating appointment:', err);
    res.status(500).json({ error: 'Failed to update appointment request.' });
  }
});

// Enquiries Review
router.get('/enquiries', requireAdmin, async (_req, res) => {
  const db = await readDb();
  res.json({ enquiries: db.enquiries });
});

router.patch('/enquiries/:id', requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { status, adminNote } = req.body || {};
    const allowed = ['new', 'in_progress', 'resolved'];
    if (status && !allowed.includes(status)) {
      return res.status(400).json({ error: 'Invalid enquiry status.' });
    }
    const updated = await updateDb((db) => {
      const enq = db.enquiries.find((e) => e.id === id);
      if (!enq) return null;
      if (status) enq.status = status;
      if (adminNote !== undefined) enq.adminNote = String(adminNote);
      return enq;
    });
    if (!updated) return res.status(404).json({ error: 'Enquiry not found.' });
    res.json({ enquiry: updated });
  } catch (err) {
    console.error('Error updating enquiry:', err);
    res.status(500).json({ error: 'Failed to update enquiry.' });
  }
});

// Patient Experience Videos Management
router.get('/videos', requireAdmin, async (_req, res) => {
  const db = await readDb();
  res.json({ videos: db.videos });
});

router.post('/videos', requireAdmin, async (req, res) => {
  try {
    const body = req.body || {};
    if (!body.title?.trim() || !body.patientLabel?.trim()) {
      return res.status(400).json({ error: 'Video title and patient label are required.' });
    }
    const video = {
      id: `vid-${crypto.randomUUID().slice(0, 8)}`,
      patientLabel: body.patientLabel.trim(),
      condition: body.condition?.trim() || 'Respiratory Care',
      title: body.title.trim(),
      quote: body.quote?.trim() || '',
      duration: body.duration?.trim() || '01:30',
      thumbnail: body.thumbnail?.trim() || '/images/patient-1.jpg',
      videoUrl: body.videoUrl?.trim() || '',
      mediaType: body.videoUrl?.trim() ? 'video' : 'story_reel',
      consentVerified: Boolean(body.consentVerified),
      consentDate: body.consentDate || new Date().toISOString().slice(0, 10),
      published: body.published !== false,
      highlights: Array.isArray(body.highlights)
        ? body.highlights
        : [
            { time: '00:00', text: body.quote?.trim() || 'Shared with verified patient consent.' },
          ],
    };
    await updateDb((db) => {
      db.videos.unshift(video);
    });
    res.status(201).json({ video });
  } catch (err) {
    console.error('Error creating video:', err);
    res.status(500).json({ error: 'Failed to create patient video.' });
  }
});

router.put('/videos/:id', requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const body = req.body || {};
    const updated = await updateDb((db) => {
      const idx = db.videos.findIndex((v) => v.id === id);
      if (idx === -1) return null;
      const merged = {
        ...db.videos[idx],
        ...body,
        id,
      };
      merged.mediaType = merged.videoUrl?.trim() ? 'video' : 'story_reel';
      db.videos[idx] = merged;
      return merged;
    });
    if (!updated) return res.status(404).json({ error: 'Patient video not found.' });
    res.json({ video: updated });
  } catch (err) {
    console.error('Error updating video:', err);
    res.status(500).json({ error: 'Failed to update patient video.' });
  }
});

router.delete('/videos/:id', requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await updateDb((db) => {
      const before = db.videos.length;
      db.videos = db.videos.filter((v) => v.id !== id);
      return db.videos.length < before;
    });
    if (!deleted) return res.status(404).json({ error: 'Patient video not found.' });
    res.json({ ok: true });
  } catch (err) {
    console.error('Error deleting video:', err);
    res.status(500).json({ error: 'Failed to delete patient video.' });
  }
});

// Safe base64 image/video upload for admin customization
router.post('/upload', requireAdmin, async (req, res) => {
  try {
    const { filename, dataUrl } = req.body || {};
    if (!filename || !dataUrl || typeof dataUrl !== 'string') {
      return res.status(400).json({ error: 'Filename and dataUrl are required.' });
    }
    const match = dataUrl.match(/^data:([a-zA-Z0-9/+.-]+);base64,(.+)$/);
    if (!match) {
      return res.status(400).json({ error: 'Invalid base64 data URL.' });
    }
    const mime = match[1];
    const allowedMimes = [
      'image/png',
      'image/jpeg',
      'image/webp',
      'video/mp4',
      'video/webm',
    ];
    if (!allowedMimes.includes(mime)) {
      return res.status(400).json({ error: 'Unsupported media format. Use PNG, JPG, WebP, MP4, or WebM.' });
    }
    const extMap = {
      'image/png': '.png',
      'image/jpeg': '.jpg',
      'image/webp': '.webp',
      'video/mp4': '.mp4',
      'video/webm': '.webm',
    };
    const safeName = `${Date.now()}-${crypto.randomUUID().slice(0, 6)}${extMap[mime]}`;
    await fs.mkdir(UPLOADS_DIR, { recursive: true });
    const buffer = Buffer.from(match[2], 'base64');
    await fs.writeFile(path.join(UPLOADS_DIR, safeName), buffer);
    res.status(201).json({ url: `/uploads/${safeName}` });
  } catch (err) {
    console.error('Error handling upload:', err);
    res.status(500).json({ error: 'Failed to upload media file.' });
  }
});

export default router;
