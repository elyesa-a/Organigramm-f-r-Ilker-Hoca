import { HashRouter, Navigate, Route, Routes, useParams } from 'react-router-dom';
import { Layout } from './components/Layout';
import { AuthProvider } from './context/AuthContext';
import { DataProvider, useData } from './context/DataContext';
import { useAuth } from './context/AuthContext';
import { AdminPage } from './pages/AdminPage';
import { AreaDetailPage } from './pages/AreaDetailPage';
import { CalendarPage } from './pages/CalendarPage';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { OrgChartPage } from './pages/OrgChartPage';

function AreaRoute() {
  const { areaId } = useParams();
  return <AreaDetailPage key={areaId} />;
}

function Shell() {
  const { ready, error } = useData();
  const { userId } = useAuth();
  const { users } = useData();

  if (error) return <div className="splash">Veriler yüklenemedi: {error}</div>;
  if (!ready) return <div className="splash">Yükleniyor…</div>;
  if (!userId || !users.some((u) => u.id === userId)) return <LoginPage />;

  return (
    <HashRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="organizasyon" element={<OrgChartPage />} />
          <Route path="alan/:areaId" element={<AreaRoute />} />
          <Route path="takvim" element={<CalendarPage />} />
          <Route path="yonetim" element={<AdminPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}

export default function App() {
  return (
    <AuthProvider>
      {(userId) => (
        <DataProvider currentUserId={userId}>
          <Shell />
        </DataProvider>
      )}
    </AuthProvider>
  );
}
