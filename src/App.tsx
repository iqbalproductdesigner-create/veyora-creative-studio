import { Navigate, Route, Routes } from 'react-router-dom';
import { HomePage } from './pages/HomePage';
import { ServiceDetailPage } from './pages/ServiceDetailPage';
import { WorkDetailPage } from './pages/WorkDetailPage';
import { ConsultationBookingPage } from './pages/ConsultationBookingPage';
import { AdminSchedulePage } from './pages/AdminSchedulePage';
import { useLenis } from './hooks/useLenis';

export function App() {
  useLenis();

  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/karya/:id" element={<WorkDetailPage />} />
      <Route path="/layanan/:slug" element={<ServiceDetailPage />} />
      <Route path="/konsultasi" element={<ConsultationBookingPage />} />
      <Route path="/admin" element={<AdminSchedulePage />} />
      <Route path="/admin/jadwal" element={<AdminSchedulePage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
