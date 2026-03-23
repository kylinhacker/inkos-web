import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from './components/Layout/MainLayout';
import Dashboard from './pages/Home/Dashboard';
import Init from './pages/Project/Init';
import BookList from './pages/Books/BookList';
import BookDetail from './pages/Books/BookDetail';
import WritePanel from './pages/Writing/WritePanel';
import ReviewPanel from './pages/Review/ReviewPanel';
import ExportPanel from './pages/Export/ExportPanel';
import Config from './pages/Settings/Config';
import Analytics from './pages/Analytics/Analytics';
import Radar from './pages/Radar/Radar';
import Style from './pages/Style/Style';
import Detect from './pages/Style/Detect';
import Genre from './pages/Genre/Genre';
import { NotificationProvider } from './components/Notification/NotificationContext';
import { api } from './api/inkos';
import { storage } from './utils/storage';

function App() {
  useEffect(() => {
    const savedPath = storage.getProjectPath();
    if (savedPath) {
      api.setWorkDir(savedPath).catch(console.error);
    }
  }, []);

  return (
    <NotificationProvider>
      <MainLayout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/init" element={<Init />} />
          <Route path="/books" element={<BookList />} />
          <Route path="/books/:id" element={<BookDetail />} />
          <Route path="/books/:id/write" element={<WritePanel />} />
          <Route path="/books/:id/export" element={<ExportPanel />} />
          <Route path="/books/:id/analytics" element={<Analytics />} />
          <Route path="/books/:id/style" element={<Style />} />
          <Route path="/books/:id/detect" element={<Detect />} />
          <Route path="/review" element={<ReviewPanel />} />
          <Route path="/settings" element={<Config />} />
          <Route path="/radar" element={<Radar />} />
          <Route path="/genre" element={<Genre />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </MainLayout>
    </NotificationProvider>
  );
}

export default App;