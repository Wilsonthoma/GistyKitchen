import HeroSection from "./home/HeroSection";
import EventHighlightsSection from "./home/EventHighlightsSection";
import HowItWorksSection from "./home/HowItWorksSection";
import FeaturedPackagesSection from "./home/FeaturedPackagesSection";
import PartnersSection from "./home/PartnersSection";
import TestimonialsFaqTeaserSection from "./home/TestimonialsFaqTeaserSection";
import CtaBannerSection from "./home/CtaBannerSection";

export default function HomePage({ onNavigate }) {
  return (
    <div className="gk-page space-y-12 py-4">
      <HeroSection onNavigate={onNavigate} />
      <EventHighlightsSection />
      <HowItWorksSection />
      <FeaturedPackagesSection onNavigate={onNavigate} />
      <PartnersSection />
      <TestimonialsFaqTeaserSection onNavigate={onNavigate} />
      <CtaBannerSection onNavigate={onNavigate} />
    </div>
  );
}