import { lazy, Suspense } from "react";
import LoadingSpinner from "../LoadingSpinner";
import HeroSection from "./home/HeroSection";

const EventHighlightsSection = lazy(() => import("./home/EventHighlightsSection"));
const HowItWorksSection = lazy(() => import("./home/HowItWorksSection"));
const FeaturedPackagesSection = lazy(() => import("./home/FeaturedPackagesSection"));
const PartnersSection = lazy(() => import("./home/PartnersSection"));
const TestimonialsFaqTeaserSection = lazy(
  () => import("./home/TestimonialsFaqTeaserSection")
);
const CtaBannerSection = lazy(() => import("./home/CtaBannerSection"));

export default function HomePage({ onNavigate }) {
  return (
    <div className="space-y-12 pb-8">
      <HeroSection onNavigate={onNavigate} />

      <Suspense fallback={<LoadingSpinner label="Loading sections..." />}>
        <EventHighlightsSection />
        <HowItWorksSection />
        <FeaturedPackagesSection onNavigate={onNavigate} />
        <PartnersSection />
        <TestimonialsFaqTeaserSection onNavigate={onNavigate} />
        <CtaBannerSection onNavigate={onNavigate} />
      </Suspense>
    </div>
  );
}