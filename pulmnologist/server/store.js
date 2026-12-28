import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_PATH = path.join(__dirname, 'data', 'db.json');

function buildInitialVisitorHistory() {
  const days = [];
  const counts = [68, 74, 82, 79, 95, 108, 104, 118, 126, 134, 129, 148, 162, 174];
  const today = new Date();
  for (let i = 13; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const iso = d.toISOString().slice(0, 10);
    days.push({
      date: iso,
      visitors: counts[13 - i],
    });
  }
  return days;
}

function createInitialData() {
  const visitorHistory = buildInitialVisitorHistory();
  const baseTotalVisitors = visitorHistory.reduce((sum, item) => sum + item.visitors, 0);

  return {
    profile: {
      clinicName: 'RespiroCare',
      clinicTagline: 'Pulmonology & Respiratory Medicine',
      name: 'Dr. Elena Rostova, MD, FCCP',
      shortName: 'Dr. Rostova',
      designation: 'Senior Consultant Pulmonologist & Respiratory Specialist',
      heroHeadline: 'Beyond the Breath',
      heroSubheadline:
        'Dedicated pulmonology specialist treating Asthma, COPD, Lung Infections, Tuberculosis, and Sleep Disorders with precision diagnostics and compassionate, personalized care.',
      brandingQuote:
        'Every breath shapes your quality of life. My mission is to combine rigorous respiratory diagnostics with unhurried, deeply human care.',
      aboutSummary:
        'Dr. Elena Rostova, MD, FCCP is a board-certified pulmonologist with over 15 years of clinical experience diagnosing and managing complex airway, lung, and sleep-related breathing conditions. Known for her calm bedside manner and patient-first education, she ensures every visitor understands their lungs and recovery plan clearly.',
      experienceYears: '15+',
      patientsHelped: '12,400+',
      consultationHours: 'Mon – Sat · 9:00 AM – 6:30 PM',
      emergencyNote:
        'If you are experiencing severe breathlessness, bluish lips, chest pain, or acute respiratory distress, please contact local emergency services immediately rather than submitting an online request.',
      address: 'Suite 402, Crestwood Medical Pavilion, 480 Serenity Avenue',
      city: 'Medical District, Hyderabad 500033',
      phone: '+91 40 4892 7100',
      email: 'care@respirocare.clinic',
      heroImage: '/images/doctor-hero.jpg',
      aboutImage: '/images/doctor-about.jpg',
      qualifications: [
        {
          id: 'q1',
          title: 'MD in Pulmonology & Respiratory Medicine',
          institution: 'All India Institute & Johns Hopkins Clinical Exchange',
          year: '2010',
        },
        {
          id: 'q2',
          title: 'Fellow of the College of Chest Physicians (FCCP)',
          institution: 'American College of Chest Physicians',
          year: '2014',
        },
        {
          id: 'q3',
          title: 'Clinical Fellowship in Interventional Bronchoscopy & Sleep Care',
          institution: 'National Thoracic & Respiratory Institute',
          year: '2012',
        },
      ],
      achievements: [
        '15+ Years Specialized Practice in Pulmonary & Critical Respiratory Care',
        'Authored 28+ Clinical Papers on Refractory Asthma & Early COPD Intervention',
        'Recognized for Compassionate Patient Communication & Zero-Rush Consultations',
        'Lead Director for Non-Invasive Spirometry & Community TB Awareness Drives',
      ],
      areasOfExpertise: [
        'Asthma & Allergic Airway Care',
        'COPD & Emphysema Rehabilitation',
        'Tuberculosis & Complex Lung Infections',
        'Sleep Apnea & Nighttime Breathing',
        'Spirometry & Pulmonary Function Testing',
        'Diagnostic Bronchoscopy',
      ],
    },
    whyChooseUs: [
      {
        id: 'w1',
        title: 'Personalized Care',
        icon: 'HeartHandshake',
        description:
          'Every patient receives a tailored respiratory roadmap built around triggers, lung function trends, and daily lifestyle goals.',
      },
      {
        id: 'w2',
        title: 'Advanced Diagnostics',
        icon: 'Activity',
        description:
          'On-site digital spirometry, chest imaging review, fractional nitric oxide testing, and structured sleep apnea evaluation.',
      },
      {
        id: 'w3',
        title: 'Patient-Centered Approach',
        icon: 'UserCheck',
        description:
          'Unhurried 1-on-1 consultations with clear inhaler technique coaching and plain-language guidance for patients and families.',
      },
      {
        id: 'w4',
        title: 'Patient Safety & Consent Policy',
        icon: 'ShieldCheck',
        description:
          'Strict respiratory infection-control standards, verified consent for every shared patient story, and confidential appointment review.',
      },
    ],
    specializations: [
      {
        id: 'spec-asthma',
        name: 'Asthma',
        slug: 'asthma',
        category: 'Chronic Airway Care',
        icon: 'Wind',
        shortDesc: 'Targeted trigger control, inhaler optimization, and long-term remission planning for all ages.',
        overview:
          'Asthma causes episodic narrowing and inflammation of the airways, leading to wheezing, chest tightness, and nighttime coughing. We go beyond quick-relief inhalers to pinpoint allergic or environmental triggers and stabilize your breathing year-round.',
        symptoms: ['Recurring wheezing or whistling breath', 'Shortness of breath during exercise or cold air', 'Persistent nighttime or early-morning cough', 'Chest tightness during seasonal changes'],
        diagnostics: 'Digital Spirometry with bronchodilator reversibility, FeNO airway inflammation check, and targeted allergy trigger review.',
        treatmentApproach: 'Personalized written Asthma Action Plan, precision inhaler technique training, and biologic therapy options for severe asthma.',
        featured: true,
        active: true,
      },
      {
        id: 'spec-copd',
        name: 'COPD',
        slug: 'copd',
        category: 'Pulmonary Rehabilitation',
        icon: 'Lungs',
        shortDesc: 'Comprehensive management for chronic bronchitis and emphysema to preserve stamina and prevent flare-ups.',
        overview:
          'Chronic Obstructive Pulmonary Disease (COPD) makes everyday breathing feel labored. With early staging, modern dual bronchodilators, pulmonary rehabilitation, and vaccination guidance, patients can stay active and significantly reduce hospital visits.',
        symptoms: ['Progressive breathlessness on stairs or walking', 'Chronic daily cough with mucus', 'Frequent seasonal chest infections', 'Fatigue from reduced oxygen efficiency'],
        diagnostics: 'Full Pulmonary Function Testing (PFT), lung volume diffusion check, pulse oximetry, and high-resolution chest CT correlation.',
        treatmentApproach: 'Stepwise long-acting bronchodilator therapy, guided breathing exercises, oxygen assessment when needed, and flare-up prevention.',
        featured: true,
        active: true,
      },
      {
        id: 'spec-infections',
        name: 'Lung Infections',
        slug: 'lung-infections',
        category: 'Acute & Post-Viral Care',
        icon: 'ShieldPlus',
        shortDesc: 'Rapid, accurate diagnosis and recovery support for pneumonia, bronchitis, and lingering post-viral coughs.',
        overview:
          'Bacterial, viral, and fungal lung infections require timely differentiation so patients receive the right targeted treatment without unnecessary antibiotics. We also guide full lung recovery when fatigue or cough persists weeks after illness.',
        symptoms: ['Fever with productive cough', 'Sharp chest discomfort when breathing deeply', 'Lingering cough lasting more than 3 weeks', 'Sudden drop in exercise tolerance'],
        diagnostics: 'Targeted sputum microbiology, chest radiography assessment, inflammatory marker review, and oxygen saturation monitoring.',
        treatmentApproach: 'Evidence-based antimicrobial stewardship, airway clearance physiotherapy, and follow-up lung recovery checks.',
        featured: true,
        active: true,
      },
      {
        id: 'spec-tb',
        name: 'Tuberculosis',
        slug: 'tuberculosis',
        category: 'Specialized Infectious Care',
        icon: 'Microscope',
        shortDesc: 'Confidential screening, WHO-aligned therapy, and supportive monitoring until complete clinical cure.',
        overview:
          'Tuberculosis (TB) is completely curable when diagnosed accurately and treated consistently. Dr. Rostova provides confidential, stigma-free evaluation for both pulmonary and extrapulmonary TB, ensuring safe medication tolerance and family protection.',
        symptoms: ['Persistent cough for 2+ weeks', 'Evening fevers and drenching night sweats', 'Unexplained weight loss or loss of appetite', 'Blood-streaked sputum or prolonged fatigue'],
        diagnostics: 'Rapid molecular GeneXpert testing, sputum AFB microscopy, chest imaging, and drug-sensitivity profiling.',
        treatmentApproach: 'Structured full-course therapy monitoring, liver and side-effect check-ins, nutritional guidance, and clearance confirmation.',
        featured: true,
        active: true,
      },
      {
        id: 'spec-sleep',
        name: 'Sleep Apnea',
        slug: 'sleep-apnea',
        category: 'Sleep & Airway Medicine',
        icon: 'Moon',
        shortDesc: 'Gentle evaluation for loud snoring, paused breathing during sleep, and daytime exhaustion.',
        overview:
          'Obstructive Sleep Apnea repeatedly interrupts nighttime oxygen flow, straining both energy levels and heart health. Our home-friendly sleep studies and comfortable mask-fitting support restore deep, uninterrupted rest.',
        symptoms: ['Loud chronic snoring noticed by family', 'Waking up gasping or with a dry mouth', 'Morning headaches and daytime sleepiness', 'Difficulty concentrating or resistant blood pressure'],
        diagnostics: 'Convenient home sleep apnea testing (HSAT) or overnight polysomnography plus upper-airway assessment.',
        treatmentApproach: 'Tailored CPAP/BiPAP pressure optimization, mask comfort coaching, weight & positional strategies, and sleep hygiene coaching.',
        featured: true,
        active: true,
      },
      {
        id: 'spec-diagnostics',
        name: 'Spirometry & Bronchoscopy',
        slug: 'spirometry-bronchoscopy',
        category: 'Respiratory Diagnostics',
        icon: 'Stethoscope',
        shortDesc: 'Clear, comfortable lung capacity testing and minimally invasive airway inspection.',
        overview:
          'Accurate answers start with gentle, precise diagnostics. From non-invasive 15-minute spirometry checks to sedated diagnostic bronchoscopy when deeper airway clarity is required, every step is explained before we begin.',
        symptoms: ['Unexplained chronic breathlessness', 'Persistent abnormal chest X-ray shadow', 'Pre-surgical lung fitness clearance', 'Evaluating occupational dust or smoke exposure'],
        diagnostics: 'Computerized flow-volume spirometry, lung diffusion testing, and flexible video bronchoscopy.',
        treatmentApproach: 'Same-day plain-language report walkthrough with visual graphs and clear next steps.',
        featured: false,
        active: true,
      },
    ],
    videos: [
      {
        id: 'vid-1',
        patientLabel: 'Ananya S. · Age 39',
        condition: 'Severe Allergic Asthma',
        title: 'Regained my active mornings without fear of flare-ups',
        quote:
          'For years I carried a rescue inhaler everywhere and avoided morning jogs. Dr. Rostova took the time to test my lung triggers, fixed my inhaler technique, and gave me a clear action plan. Within two months I ran my first 5K breath-free.',
        duration: '01:45',
        thumbnail: '/images/patient-1.jpg',
        videoUrl: '',
        mediaType: 'story_reel',
        consentVerified: true,
        consentDate: '2026-09-14',
        published: true,
        highlights: [
          { time: '00:00', text: '"I used to wake up coughing almost every single week."' },
          { time: '00:35', text: '"Dr. Rostova walked me through my spirometry chart line by line."' },
          { time: '01:10', text: '"Today I breathe freely on my morning walks and sleep all night."' },
        ],
      },
      {
        id: 'vid-2',
        patientLabel: 'Raghavendra K. · Age 64',
        condition: 'COPD Management',
        title: 'Stepping back outdoors with steady breathing and confidence',
        quote:
          'Climbing one flight of stairs left me exhausted. With Dr. Rostova’s tailored bronchodilator plan and guided breathing exercises, I now enjoy daily garden walks with my grandchildren.',
        duration: '02:10',
        thumbnail: '/images/patient-2.jpg',
        videoUrl: '',
        mediaType: 'story_reel',
        consentVerified: true,
        consentDate: '2026-10-03',
        published: true,
        highlights: [
          { time: '00:00', text: '"Even simple stairs made me feel anxious about catching my breath."' },
          { time: '00:48', text: '"Her team taught me paced breathing and simplified my medication."' },
          { time: '01:32', text: '"Zero emergency visits this year—I feel in control of my lungs."' },
        ],
      },
      {
        id: 'vid-3',
        patientLabel: 'Meera D. · Age 29',
        condition: 'Post-Infection & TB Recovery',
        title: 'Compassionate, stigma-free care through complete recovery',
        quote:
          'When a persistent cough turned out to require months of structured therapy, I felt overwhelmed. Dr. Rostova checked on my comfort at every milestone until my lungs cleared completely.',
        duration: '01:55',
        thumbnail: '/images/patient-3.jpg',
        videoUrl: '',
        mediaType: 'story_reel',
        consentVerified: true,
        consentDate: '2026-11-19',
        published: true,
        highlights: [
          { time: '00:00', text: '"I was terrified when my fever and cough wouldn’t go away."' },
          { time: '00:42', text: '"Every step was private, clear, and deeply reassuring."' },
          { time: '01:20', text: '"My follow-up scan is completely clear and my energy is back."' },
        ],
      },
    ],
    appointments: [
      {
        id: 'apt-101',
        referenceCode: 'REQ-2612-841',
        patientName: 'Priya Nair',
        phone: '+91 98490 22114',
        email: 'priya.nair@example.com',
        specialization: 'Asthma',
        preferredDate: '2026-12-29',
        preferredTime: '10:30 AM',
        reason: 'Seasonal wheezing and nighttime cough over the last 3 weeks.',
        status: 'pending',
        adminNote: '',
        createdAt: '2026-12-27T09:15:00.000Z',
        updatedAt: '2026-12-27T09:15:00.000Z',
      },
      {
        id: 'apt-102',
        referenceCode: 'REQ-2612-839',
        patientName: 'Vikramaditya Rao',
        phone: '+91 98481 77430',
        email: 'vikram.rao@example.com',
        specialization: 'Sleep Apnea',
        preferredDate: '2026-12-30',
        preferredTime: '04:00 PM',
        reason: 'Loud snoring and daytime fatigue; requesting home sleep study consult.',
        status: 'pending',
        adminNote: '',
        createdAt: '2026-12-26T16:40:00.000Z',
        updatedAt: '2026-12-26T16:40:00.000Z',
      },
      {
        id: 'apt-103',
        referenceCode: 'REQ-2612-834',
        patientName: 'Lakshmi Menon',
        phone: '+91 97012 44819',
        email: 'lakshmi.m@example.com',
        specialization: 'COPD',
        preferredDate: '2026-12-28',
        preferredTime: '11:30 AM',
        reason: 'Quarterly spirometry review and inhaler refill consultation.',
        status: 'confirmed',
        adminNote: 'Confirmed for 11:30 AM with pre-consult PFT slot.',
        createdAt: '2026-12-24T11:20:00.000Z',
        updatedAt: '2026-12-25T10:00:00.000Z',
      },
      {
        id: 'apt-104',
        referenceCode: 'REQ-2612-829',
        patientName: 'Arjun Deshmukh',
        phone: '+91 99850 61204',
        email: 'arjun.d@example.com',
        specialization: 'Lung Infections',
        preferredDate: '2026-12-30',
        preferredTime: '05:30 PM',
        reason: 'Post-pneumonia follow-up chest X-ray review.',
        status: 'rescheduled',
        adminNote: 'Moved from 2:00 PM to 5:30 PM per patient request via phone.',
        createdAt: '2026-12-23T08:45:00.000Z',
        updatedAt: '2026-12-24T14:10:00.000Z',
      },
    ],
    enquiries: [
      {
        id: 'enq-201',
        name: 'Sneha Kulkarni',
        email: 'sneha.k@example.com',
        phone: '+91 98661 30912',
        subject: 'Spirometry Preparation Guidelines',
        message: 'Should I pause my morning inhaler before coming in for a baseline spirometry test next week?',
        status: 'new',
        adminNote: '',
        createdAt: '2026-12-27T10:05:00.000Z',
      },
      {
        id: 'enq-202',
        name: 'Dr. Karthik Reddy',
        email: 'k.reddy.md@example.com',
        phone: '+91 98495 11223',
        subject: 'Patient Referral for Bronchoscopy',
        message: 'Looking to refer a 52-year-old patient for diagnostic bronchoscopy evaluation. Please share referral protocol.',
        status: 'in_progress',
        adminNote: 'Shared clinic referral email and prior CT checklist.',
        createdAt: '2026-12-25T15:30:00.000Z',
      },
      {
        id: 'enq-203',
        name: 'Farhana Begum',
        email: 'farhana.b@example.com',
        phone: '+91 91210 88451',
        subject: 'Senior Citizen Consultation Timings',
        message: 'Do you offer wheelchair access and morning priority slots for elderly COPD patients?',
        status: 'resolved',
        adminNote: 'Confirmed ground-floor elevator access and morning priority window.',
        createdAt: '2026-12-22T12:15:00.000Z',
      },
    ],
    analytics: {
      totalVisitors: baseTotalVisitors,
      visitorHistory,
    },
  };
}

let writeChain = Promise.resolve();

async function ensureDbFile() {
  await fs.mkdir(path.dirname(DB_PATH), { recursive: true });
  try {
    await fs.access(DB_PATH);
  } catch {
    const initial = createInitialData();
    await fs.writeFile(DB_PATH, JSON.stringify(initial, null, 2), 'utf8');
  }
}

export async function readDb() {
  await ensureDbFile();
  const raw = await fs.readFile(DB_PATH, 'utf8');
  return JSON.parse(raw);
}

export function updateDb(mutator) {
  const next = writeChain.then(async () => {
    const db = await readDb();
    const result = await mutator(db);
    const tmpPath = `${DB_PATH}.tmp`;
    await fs.writeFile(tmpPath, JSON.stringify(db, null, 2), 'utf8');
    await fs.rename(tmpPath, DB_PATH);
    return result !== undefined ? result : db;
  });
  writeChain = next.catch(() => {});
  return next;
}
