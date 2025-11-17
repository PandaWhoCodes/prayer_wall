import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import { LandingPage } from './pages/LandingPage';
import { BurdenOnboarding } from './components/warrior/BurdenOnboarding';
import { PrayerWall } from './components/warrior/PrayerWall';
import { SeekerQuestionnaire } from './components/seeker/SeekerQuestionnaire';
import { PublicPrayerPage } from './pages/PublicPrayerPage';
import { NotFoundPage } from './pages/NotFoundPage';

function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />

          {/* Warrior routes */}
          <Route path="/warrior/onboard" element={<BurdenOnboarding />} />
          <Route path="/warrior/feed" element={<PrayerWall />} />

          {/* Seeker routes */}
          <Route path="/seeker/submit" element={<SeekerQuestionnaire />} />

          {/* Public prayer page */}
          <Route path="/p/:shortCode" element={<PublicPrayerPage />} />

          {/* 404 Catch-all */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
