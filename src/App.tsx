import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { APIProvider } from '@vis.gl/react-google-maps';
import { Toaster } from '@/components/ui/sonner';
import HomePage from '@/pages/HomePage';
import MosqueDetailsPage from '@/pages/MosqueDetailsPage';
import AboutPage from '@/pages/AboutPage';
import PrivacyPage from '@/pages/PrivacyPage';
import TermsPage from '@/pages/TermsPage';
import SupportPage from '@/pages/SupportPage';
import BookmarksPage from '@/pages/BookmarksPage';
import { useApplyTheme, useResolvedTheme } from '@/hooks/use-theme';
import TimetablePage from '@/pages/TimetablePage';
import MosqueQrPage from '@/pages/MosqueQrPage';
import DirectoryPage from '@/pages/DirectoryPage';
import DisplayPage from '@/pages/DisplayPage';
import { PrayerReminderScheduler } from '@/components/prayer-reminder-scheduler';
import { DocumentLanguage } from '@/components/document-language';
const API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY ?? '';

export default function App() {
  useApplyTheme();
  const theme = useResolvedTheme();
  return (
    <APIProvider apiKey={API_KEY}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/mosque/:placeId" element={<MosqueDetailsPage />} />
          <Route path="/mosque/:placeId/timetable" element={<TimetablePage />} />
          <Route path="/mosque/:placeId/qr" element={<MosqueQrPage />} />
          <Route path="/mosque/:placeId/display" element={<DisplayPage />} />
          <Route path="/mosques" element={<DirectoryPage />} />
          <Route path="/mosques/:area" element={<DirectoryPage />} />
          <Route path="/bookmarks" element={<BookmarksPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/support" element={<SupportPage />} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
        <PrayerReminderScheduler />
      </BrowserRouter>
      <DocumentLanguage />
      <Toaster richColors theme={theme} position="top-center" />
    </APIProvider>
  );
}
