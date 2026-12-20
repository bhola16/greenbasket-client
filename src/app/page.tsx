import { CallToAction } from "@/components/home/CallToAction";
import FeaturedProducts from "@/components/home/FeaturedProducts";
import { Footer } from "@/components/home/Footer";
import { HeroSection } from "@/components/home/HeroSection";
import { HowItWorks } from "@/components/home/HowItWorks";
import { PopularCategories } from "@/components/home/PopularCategories";
import SpecialOffers from "@/components/home/SpecialOffers";
import { WhyWeChoose } from "@/components/home/WhyWeChoose";

export default function Home() {
  return (
    <main>
      <HeroSection />
      <FeaturedProducts/>
      <SpecialOffers/>
      <WhyWeChoose />
      <PopularCategories/>
      <HowItWorks />
      <CallToAction/>
      <Footer />
    </main>
  );
}
