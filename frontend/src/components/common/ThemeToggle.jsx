import { Sun, Moon, Clock } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';
import { motion } from 'framer-motion';

export function ThemeToggle({ className = '' }) {
  const { mode, setMode } = useTheme();

  const buttons = [
    { value: 'day', icon: Sun, label: 'Day' },
    { value: 'auto', icon: Clock, label: 'Auto' },
    { value: 'night', icon: Moon, label: 'Night' }
  ];

  return (
    <div className={`inline-flex rounded-lg p-1 gap-1 ${className}`}
         style={{
           backgroundColor: 'var(--bg-secondary)',
           border: '1px solid var(--border)'
         }}>
      {buttons.map(({ value, icon: Icon, label }) => {
        const isActive = mode === value;

        return (
          <button
            key={value}
            onClick={() => setMode(value)}
            className="relative px-4 py-2 rounded-md transition-colors flex items-center gap-2"
            style={{
              color: isActive ? 'var(--accent-primary)' : 'var(--text-secondary)'
            }}
            aria-label={`Switch to ${label} mode`}
          >
            {isActive && (
              <motion.div
                layoutId="activeTheme"
                className="absolute inset-0 rounded-md"
                style={{
                  backgroundColor: 'var(--bg-primary)',
                  boxShadow: '0 1px 3px var(--shadow)'
                }}
                transition={{
                  type: 'spring',
                  stiffness: 500,
                  damping: 35
                }}
              />
            )}
            <Icon size={18} className="relative z-10" />
            <span className="relative z-10 text-sm font-medium">{label}</span>
          </button>
        );
      })}
    </div>
  );
}
