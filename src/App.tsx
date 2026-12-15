import { Navigate, Route, Routes } from 'react-router-dom';
import { HomePage } from './pages/HomePage';
import { ServiceDetailPage } from './pages/ServiceDetailPage';
import { useLenis } from './hooks/useLenis';

export function App() {
  useLenis();

  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/layanan/:slug" element={<ServiceDetailPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
