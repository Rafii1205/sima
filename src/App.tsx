import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell';
import { DashboardPage } from './pages/DashboardPage';
import { HppPage } from './pages/HppPage';
import { KasPage } from './pages/KasPage';
import { LabaRugiPage } from './pages/LabaRugiPage';
import { StokPage } from './pages/StokPage';

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<DashboardPage />} />
        <Route path="kas" element={<KasPage />} />
        <Route path="hpp" element={<HppPage />} />
        <Route path="laba-rugi" element={<LabaRugiPage />} />
        <Route path="stok" element={<StokPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
