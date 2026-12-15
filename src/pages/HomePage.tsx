import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { HeroSection } from '../components/home/HeroSection';
import { AboutSection } from '../components/home/AboutSection';
import { SelectedWorksSection } from '../components/home/SelectedWorksSection';
import { ServicesSection } from '../components/home/ServicesSection';
import { ProcessSection } from '../components/home/ProcessSection';
import { FaqSection } from '../components/home/FaqSection';
import { usePageMeta } from '../hooks/usePageMeta';

export function HomePage() {
  const location = useLocation();

  usePageMeta({
    title: 'Veyora Creative Studio — Digital Product & Web Studio Sukabumi',
    description:
      'Veyora Creative Studio membantu bisnis dan UMKM di Sukabumi maupun remote mengubah kebutuhan bisnis menjadi website, UI/UX, dan produk digital yang terstruktur, cepat, dan mudah digunakan.',
  });

  useEffect(() => {
    if (!location.hash) return;
    const id = location.hash.replace('#', '');
    const timer = window.setTimeout(() => {
      const target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    }, 80);
    return () => window.clearTimeout(timer);
  }, [location.hash]);

  return (
    <div className="min-h-screen bg-surface-base text-text-primary">
      <Navbar transparentOverDark />
      <main>
        <HeroSection />
        <AboutSection />
        <SelectedWorksSection />
        <ServicesSection />
        <ProcessSection />
        <FaqSection />
      </main>
      <Footer />
    </div>
  );
}
