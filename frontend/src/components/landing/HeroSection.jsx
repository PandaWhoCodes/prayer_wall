import { FadeIn } from '../animations';
import { useTheme } from '../../contexts/ThemeContext';

export function HeroSection() {
  const { theme } = useTheme();

  return (
    <div
      className={`relative min-h-[50vh] flex items-center justify-center px-4 py-16 ${
        theme === 'day' ? 'gradient-bg-day' : 'gradient-bg-night'
      }`}
    >
      <div className="max-w-4xl mx-auto text-center">
        <FadeIn direction="down" duration={0.8}>
          <h1
            className="text-5xl md:text-6xl font-bold mb-6"
            style={{ color: 'var(--text-primary)' }}
          >
            You're Not Alone
          </h1>
        </FadeIn>

        <FadeIn direction="down" duration={0.8} delay={0.2}>
          <p
            className="text-xl md:text-2xl mb-4"
            style={{ color: 'var(--text-secondary)' }}
          >
            Someone is Ready to Pray With You
          </p>
        </FadeIn>

        <FadeIn direction="up" duration={0.6} delay={0.4}>
          <p
            className="text-lg max-w-2xl mx-auto"
            style={{ color: 'var(--text-tertiary)' }}
          >
            Join a community where prayers are lifted, burdens are shared,
            and hope is renewed every day.
          </p>
        </FadeIn>
      </div>

      {/* Decorative elements */}
      {theme === 'night' && (
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div
            className="absolute top-20 right-20 w-64 h-64 rounded-full opacity-20 blur-3xl"
            style={{ background: 'var(--accent-primary)' }}
          />
          <div
            className="absolute bottom-20 left-20 w-48 h-48 rounded-full opacity-10 blur-3xl"
            style={{ background: 'var(--accent-secondary)' }}
          />
        </div>
      )}
    </div>
  );
}
