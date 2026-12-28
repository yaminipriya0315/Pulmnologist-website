import React from 'react';
import { HeroSection } from '../components/HeroSection.jsx';
import { AboutDoctorSection } from '../components/AboutDoctorSection.jsx';
import { WhyChooseUsSection } from '../components/WhyChooseUsSection.jsx';
import { SpecializationsSection } from '../components/SpecializationsSection.jsx';
import { VideoTestimonialsSection } from '../components/VideoTestimonialsSection.jsx';
import { ThreeStepBookingPortal } from '../components/ThreeStepBookingPortal.jsx';
import { ContactEnquirySection } from '../components/ContactEnquirySection.jsx';

export function HomePage({ siteData }) {
  return (
    <>
      <HeroSection
        profile={siteData.profile}
        specializations={siteData.specializations}
      />
      <AboutDoctorSection profile={siteData.profile} />
      <WhyChooseUsSection items={siteData.whyChooseUs} />
      <SpecializationsSection specializations={siteData.specializations} />
      <VideoTestimonialsSection videos={siteData.videos} />
      <ThreeStepBookingPortal specializations={siteData.specializations} />
      <ContactEnquirySection profile={siteData.profile} />
    </>
  );
}
