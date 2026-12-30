import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useScroll, useTransform } from 'framer-motion';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { BottomEdgeBlur } from '../components/layout/BottomEdgeBlur';
import { HeroSection } from '../components/home/HeroSection';
import { AboutSection } from '../components/home/AboutSection';
import { SelectedWorksSection } from '../components/home/SelectedWorksSection';
import { ServicesSection } from '../components/home/ServicesSection';
import { ProcessSection } from '../components/home/ProcessSection';
import { FaqSection } from '../components/home/FaqSection';
import { usePageMeta } from '../hooks/usePageMeta';

export function HomePage() {
  const location = useLocation();

  // Transition 1: Rising Horizon Dome (About Dark -> SelectedWorks Light)
  const worksBoundaryRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: worksStageProgress } = useScroll({
    target: worksBoundaryRef,
    offset: ['start 0.92', 'start 0.25'],
  });
  const aboutRecedeScale = useTransform(worksStageProgress, [0.15, 1], [1, 0.96]);
  const aboutRecedeOpacity = useTransform(worksStageProgress, [0.25, 1], [1, 0.5]);

  // Transition 2: Rising Horizon Dome (FAQ Light -> Footer Dark)
  const footerBoundaryRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress: footerStageProgress } = useScroll({
    target: footerBoundaryRef,
    offset: ['start 0.92', 'start 0.32'],
  });
  const faqRecedeScale = useTransform(footerStageProgress, [0.15, 1], [1, 0.96]);
  const faqRecedeOpacity = useTransform(footerStageProgress, [0.25, 1], [1, 0.55]);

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

        <div className="relative bg-[#09090D]">
          <AboutSection
            contentScale={aboutRecedeScale}
            contentOpacity={aboutRecedeOpacity}
          />

          <div ref={worksBoundaryRef}>
            <SelectedWorksSection stageProgress={worksStageProgress} />
          </div>
        </div>

        <ServicesSection />
        <ProcessSection />

        <FaqSection
          contentScale={faqRecedeScale}
          contentOpacity={faqRecedeOpacity}
        />

        <div ref={footerBoundaryRef}>
          <Footer stageProgress={footerStageProgress} />
        </div>
      </main>
      <BottomEdgeBlur />
    </div>
  );
}
