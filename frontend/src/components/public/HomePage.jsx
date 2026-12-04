import HeroSection from "./home/HeroSection";
import FeaturedPackagesSection from "./home/FeaturedPackagesSection";
import HowItWorksSection from "./home/HowItWorksSection";
import TestimonialsFaqTeaserSection from "./home/TestimonialsFaqTeaserSection";
import PartnersSection from "./home/PartnersSection";
import CtaBannerSection from "./home/CtaBannerSection";

export default function HomePage({ onNavigate }) {
  return (
    <main
      className="gk-page w-full min-w-0 max-w-full overflow-x-clip"
      style={{ backgroundColor: "var(--gk-surface)" }}
    >
      <HeroSection onNavigate={onNavigate} />
      <FeaturedPackagesSection onNavigate={onNavigate} />
      <HowItWorksSection />
      <PartnersSection onNavigate={onNavigate} />
      <TestimonialsFaqTeaserSection onNavigate={onNavigate} />
      <CtaBannerSection onNavigate={onNavigate} />
    </main>
  );
}