import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { AboutDoctorSection } from '../components/AboutDoctorSection.jsx';
import { WhyChooseUsSection } from '../components/WhyChooseUsSection.jsx';
import { SpecializationsSection } from '../components/SpecializationsSection.jsx';
import { ThreeStepBookingPortal } from '../components/ThreeStepBookingPortal.jsx';
import { VideoTestimonialsSection } from '../components/VideoTestimonialsSection.jsx';
import { ContactEnquirySection } from '../components/ContactEnquirySection.jsx';

export function AboutPage({ siteData }) {
  return (
    <>
      <AboutDoctorSection profile={siteData.profile} />
      <WhyChooseUsSection items={siteData.whyChooseUs} />
    </>
  );
}

export function WhyChooseUsPage({ siteData }) {
  return <WhyChooseUsSection items={siteData.whyChooseUs} />;
}

export function SpecializationsPage({ siteData }) {
  const [params] = useSearchParams();
  const topic = params.get('topic') || '';
  return (
    <>
      <SpecializationsSection
        specializations={siteData.specializations}
        initialSlug={topic}
      />
      <WhyChooseUsSection items={siteData.whyChooseUs} />
    </>
  );
}

export function BookingPage({ siteData }) {
  const [params] = useSearchParams();
  const spec = params.get('spec') || '';
  return (
    <ThreeStepBookingPortal
      specializations={siteData.specializations}
      preselectedSpec={spec}
    />
  );
}

export function TestimonialsPage({ siteData }) {
  return <VideoTestimonialsSection videos={siteData.videos} />;
}

export function ContactPage({ siteData }) {
  return <ContactEnquirySection profile={siteData.profile} />;
}
