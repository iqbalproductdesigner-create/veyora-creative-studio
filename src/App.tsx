import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { HomePage } from './pages/HomePage';
import { ServiceDetailPage } from './pages/ServiceDetailPage';
import { WorkDetailPage } from './pages/WorkDetailPage';
import { ConsultationBookingPage } from './pages/ConsultationBookingPage';
import { PicApprovalPage } from './pages/PicApprovalPage';
import { AdminSchedulePage } from './pages/AdminSchedulePage';
import { PageTransition } from './components/motion/PageTransition';
import { CustomCursor } from './components/motion/CustomCursor';
import { useLenis } from './hooks/useLenis';

export function App() {
  useLenis();
  const location = useLocation();
  const isAdmin =
    location.pathname.startsWith('/admin') || location.pathname.startsWith('/approval');

  return (
    <>
      {!isAdmin && <CustomCursor />}
      <AnimatePresence mode="wait" initial={false}>
        <Routes location={location} key={location.pathname}>
          <Route
            path="/"
            element={
              <PageTransition>
                <HomePage />
              </PageTransition>
            }
          />
          <Route
            path="/karya/:id"
            element={
              <PageTransition>
                <WorkDetailPage />
              </PageTransition>
            }
          />
          <Route
            path="/layanan/:slug"
            element={
              <PageTransition>
                <ServiceDetailPage />
              </PageTransition>
            }
          />
          <Route
            path="/konsultasi"
            element={
              <PageTransition>
                <ConsultationBookingPage />
              </PageTransition>
            }
          />
          <Route path="/approval/:token" element={<PicApprovalPage />} />
          <Route path="/admin" element={<AdminSchedulePage />} />
          <Route path="/admin/jadwal" element={<AdminSchedulePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AnimatePresence>
    </>
  );
}

export default App;
