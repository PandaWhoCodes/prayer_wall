import { useState, useEffect } from 'react';
import { motion, useMotionValue, useTransform, animate } from 'framer-motion';
import { FadeIn } from '../animations';
import { prayerAPI } from '../../services/api';
import { LoadingSpinner } from '../animations';

function AnimatedNumber({ value, duration = 1 }) {
  const count = useMotionValue(0);
  const rounded = useTransform(count, (latest) => Math.round(latest));
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    const controls = animate(count, value, {
      duration,
      ease: 'easeOut'
    });

    const unsubscribe = rounded.on('change', (latest) => {
      setDisplayValue(latest);
    });

    return () => {
      controls.stop();
      unsubscribe();
    };
  }, [value, duration, count, rounded]);

  return <span>{displayValue}</span>;
}

export function StatsCounter() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isPlaceholder, setIsPlaceholder] = useState(false);

  useEffect(() => {
    fetchStats();

    // Poll for updates every 5 seconds
    const interval = setInterval(fetchStats, 5000);
    return () => clearInterval(interval);
  }, []);

  const fetchStats = async () => {
    try {
      const data = await prayerAPI.getStats();
      setStats(data);
      setError(null);
      setIsPlaceholder(false);
    } catch (err) {
      console.error('Failed to fetch stats:', err);
      // Use placeholder data if backend is offline
      setStats({
        total_prayers_today: 47,
        active_requests: 23,
        total_warriors: 156,
        prayers_this_week: 892
      });
      setError(null); // Don't show error, just use placeholder
      setIsPlaceholder(true);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-8">
        <LoadingSpinner size="md" color="blue" />
      </div>
    );
  }

  if (error) {
    return (
      <div
        className="text-center py-8"
        style={{ color: 'var(--text-tertiary)' }}
      >
        {error}
      </div>
    );
  }

  const statItems = [
    {
      label: 'Prayers Today',
      value: stats?.total_prayers_today || 0,
      icon: '🙏'
    },
    {
      label: 'Active Requests',
      value: stats?.active_requests || 0,
      icon: '💬'
    },
    {
      label: 'Prayer Warriors',
      value: stats?.total_warriors || 0,
      icon: '❤️'
    },
    {
      label: 'Prayers This Week',
      value: stats?.prayers_this_week || 0,
      icon: '✨'
    }
  ];

  return (
    <div className="py-12 px-4">
      <div className="max-w-5xl mx-auto">
        <FadeIn direction="up" delay={0.5}>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {statItems.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.5,
                  delay: 0.6 + index * 0.1
                }}
                className="text-center p-6 rounded-2xl paper-texture"
                style={{
                  backgroundColor: 'var(--bg-primary)',
                  border: '1px solid var(--border)',
                  boxShadow: '0 4px 6px var(--shadow)'
                }}
              >
                <div className="text-3xl mb-2">{stat.icon}</div>
                <div
                  className="text-3xl md:text-4xl font-bold mb-2"
                  style={{ color: 'var(--accent-primary)' }}
                >
                  <AnimatedNumber value={stat.value} duration={1.2} />
                </div>
                <div
                  className="text-sm font-medium"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {stat.label}
                </div>
              </motion.div>
            ))}
          </div>

          {isPlaceholder && (
            <p
              className="text-xs text-center mt-4 opacity-60"
              style={{ color: 'var(--text-tertiary)' }}
            >
              Demo data - Start backend to see live stats
            </p>
          )}
        </FadeIn>
      </div>
    </div>
  );
}
