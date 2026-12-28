import { Router } from 'express';
import crypto from 'node:crypto';
import { readDb, updateDb } from '../store.js';

const router = Router();

router.get('/site-data', async (_req, res) => {
  try {
    const db = await readDb();
    res.json({
      profile: db.profile,
      whyChooseUs: db.whyChooseUs,
      specializations: db.specializations.filter((s) => s.active !== false),
      videos: db.videos.filter((v) => v.published && v.consentVerified),
    });
  } catch (err) {
    console.error('Error fetching site data:', err);
    res.status(500).json({ error: 'Unable to load website information.' });
  }
});

router.post('/analytics/visit', async (_req, res) => {
  try {
    const todayIso = new Date().toISOString().slice(0, 10);
    const analytics = await updateDb((db) => {
      db.analytics.totalVisitors = (db.analytics.totalVisitors || 0) + 1;
      const history = db.analytics.visitorHistory || [];
      const existing = history.find((item) => item.date === todayIso);
      if (existing) {
        existing.visitors += 1;
      } else {
        history.push({ date: todayIso, visitors: 1 });
        if (history.length > 30) {
          history.splice(0, history.length - 30);
        }
      }
      db.analytics.visitorHistory = history;
      return db.analytics;
    });
    res.json({ ok: true, totalVisitors: analytics.totalVisitors });
  } catch (err) {
    console.error('Error recording visit:', err);
    res.status(500).json({ error: 'Failed to record analytics visit.' });
  }
});

router.post('/appointments', async (req, res) => {
  try {
    const { patientName, phone, email, specialization, preferredDate, preferredTime, reason } = req.body || {};

    if (!patientName?.trim() || !phone?.trim() || !preferredDate?.trim() || !preferredTime?.trim()) {
      return res.status(400).json({
        error: 'Please provide patient name, phone number, preferred date, and preferred time.',
      });
    }

    const now = new Date().toISOString();
    const randomSuffix = crypto.randomInt(100, 999);
    const monthCode = now.slice(2, 4) + now.slice(5, 7);
    const referenceCode = `REQ-${monthCode}-${randomSuffix}`;

    const newAppointment = {
      id: `apt-${crypto.randomUUID().slice(0, 8)}`,
      referenceCode,
      patientName: String(patientName).trim(),
      phone: String(phone).trim(),
      email: email ? String(email).trim() : '',
      specialization: specialization ? String(specialization).trim() : 'General Pulmonology Consultation',
      preferredDate: String(preferredDate).trim(),
      preferredTime: String(preferredTime).trim(),
      reason: reason ? String(reason).trim() : 'General respiratory evaluation',
      status: 'pending',
      adminNote: '',
      createdAt: now,
      updatedAt: now,
    };

    await updateDb((db) => {
      db.appointments.unshift(newAppointment);
    });

    res.status(201).json({
      message:
        'Appointment request received and queued for review. Please note: submission is not an automatic confirmation — our clinic administrator will review and confirm your slot.',
      appointment: {
        referenceCode: newAppointment.referenceCode,
        patientName: newAppointment.patientName,
        specialization: newAppointment.specialization,
        preferredDate: newAppointment.preferredDate,
        preferredTime: newAppointment.preferredTime,
        status: newAppointment.status,
      },
    });
  } catch (err) {
    console.error('Error submitting appointment:', err);
    res.status(500).json({ error: 'Unable to submit appointment request.' });
  }
});

router.get('/appointments/status', async (req, res) => {
  try {
    const ref = String(req.query.ref || '').trim().toUpperCase();
    if (!ref) {
      return res.status(400).json({ error: 'Reference code is required.' });
    }
    const db = await readDb();
    const found = db.appointments.find((a) => a.referenceCode.toUpperCase() === ref);
    if (!found) {
      return res.status(404).json({ error: 'No appointment request found with that reference code.' });
    }
    res.json({
      referenceCode: found.referenceCode,
      patientName: found.patientName,
      specialization: found.specialization,
      preferredDate: found.preferredDate,
      preferredTime: found.preferredTime,
      status: found.status,
      adminNote: found.adminNote,
      updatedAt: found.updatedAt,
    });
  } catch (err) {
    console.error('Error checking appointment status:', err);
    res.status(500).json({ error: 'Unable to look up appointment status.' });
  }
});

router.post('/enquiries', async (req, res) => {
  try {
    const { name, email, phone, subject, message } = req.body || {};
    if (!name?.trim() || (!email?.trim() && !phone?.trim()) || !message?.trim()) {
      return res.status(400).json({
        error: 'Please enter your name, email or phone number, and your enquiry message.',
      });
    }

    const enquiry = {
      id: `enq-${crypto.randomUUID().slice(0, 8)}`,
      name: String(name).trim(),
      email: email ? String(email).trim() : '',
      phone: phone ? String(phone).trim() : '',
      subject: subject ? String(subject).trim() : 'General Clinic Enquiry',
      message: String(message).trim(),
      status: 'new',
      adminNote: '',
      createdAt: new Date().toISOString(),
    };

    await updateDb((db) => {
      db.enquiries.unshift(enquiry);
    });

    res.status(201).json({
      message: 'Thank you! Your enquiry has been sent to our clinic team for follow-up.',
      enquiryId: enquiry.id,
    });
  } catch (err) {
    console.error('Error submitting enquiry:', err);
    res.status(500).json({ error: 'Unable to submit enquiry.' });
  }
});

export default router;
