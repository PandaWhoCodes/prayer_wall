import { useState, useEffect } from 'react';
import { HeroSection } from '../components/landing/HeroSection';
import { StatsCounter } from '../components/landing/StatsCounter';
import { RoleSelection } from '../components/landing/RoleSelection';
import { ThemeToggle } from '../components/common/ThemeToggle';
import { prayerAPI } from '../services/api';

export function LandingPage() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await prayerAPI.getStats();
        setStats(data);
      } catch (err) {
        console.error('Failed to fetch stats:', err);
      }
    };

    fetchStats();
  }, []);

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--bg-primary)' }}>
      {/* Theme Toggle - Fixed in top right, hidden on mobile */}
      <div className="fixed top-4 right-4 z-50 hidden md:block">
        <ThemeToggle />
      </div>

      {/* Hero Section */}
      <HeroSection />

      {/* Stats Counter */}
      <StatsCounter />

      {/* Role Selection */}
      <RoleSelection stats={stats} />

      {/* Footer */}
      <footer
        className="py-8 text-center border-t"
        style={{
          borderColor: 'var(--border)',
          color: 'var(--text-tertiary)'
        }}
      >
        <p className="text-sm">
          Made with ❤️ for prayer warriors around the world
        </p>
      </footer>
    </div>
  );
}
