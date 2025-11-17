import { useNavigate } from 'react-router-dom';
import { FadeIn } from '../components/animations';
import { Home, Search } from 'lucide-react';

export function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4"
      style={{ backgroundColor: 'var(--bg-primary)' }}
    >
      <FadeIn>
        <div className="text-center max-w-md">
          <div className="text-9xl font-bold mb-4" style={{ color: 'var(--accent-primary)' }}>
            404
          </div>

          <h1
            className="text-3xl font-bold mb-4"
            style={{ color: 'var(--text-primary)' }}
          >
            Page Not Found
          </h1>

          <p
            className="text-lg mb-8"
            style={{ color: 'var(--text-secondary)' }}
          >
            The page you're looking for doesn't exist or may have been moved.
          </p>

          <div className="space-y-3">
            <button
              onClick={() => navigate('/')}
              className="w-full py-3 rounded-xl font-semibold text-white flex items-center justify-center gap-2"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            >
              <Home size={20} />
              Go to Home
            </button>

            <button
              onClick={() => navigate(-1)}
              className="w-full py-3 rounded-xl font-semibold flex items-center justify-center gap-2"
              style={{
                backgroundColor: 'var(--bg-secondary)',
                color: 'var(--text-secondary)',
                border: '1px solid var(--border)'
              }}
            >
              <Search size={20} />
              Go Back
            </button>
          </div>

          <div className="mt-12">
            <p
              className="text-sm mb-4"
              style={{ color: 'var(--text-tertiary)' }}
            >
              Looking for prayer?
            </p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => navigate('/warrior/onboard')}
                className="px-4 py-2 rounded-lg text-sm font-medium hover:opacity-80 transition-opacity"
                style={{
                  backgroundColor: 'var(--bg-secondary)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border)'
                }}
              >
                Start Praying
              </button>
              <button
                onClick={() => navigate('/seeker/submit')}
                className="px-4 py-2 rounded-lg text-sm font-medium hover:opacity-80 transition-opacity"
                style={{
                  backgroundColor: 'var(--bg-secondary)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border)'
                }}
              >
                Submit Request
              </button>
            </div>
          </div>
        </div>
      </FadeIn>
    </div>
  );
}
