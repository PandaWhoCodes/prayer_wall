import { useNavigate } from 'react-router-dom';
import { FadeIn } from '../animations';
import { ArrowLeft, Construction } from 'lucide-react';

export function SeekerPlaceholder() {
  const navigate = useNavigate();

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4"
      style={{ backgroundColor: 'var(--bg-primary)' }}
    >
      <FadeIn>
        <div className="text-center max-w-md">
          <div className="text-6xl mb-6">
            <Construction size={80} style={{ color: 'var(--accent-primary)', margin: '0 auto' }} />
          </div>

          <h2
            className="text-3xl font-bold mb-4"
            style={{ color: 'var(--text-primary)' }}
          >
            Prayer Request Submission
          </h2>

          <p
            className="text-lg mb-8"
            style={{ color: 'var(--text-secondary)' }}
          >
            This feature is coming soon! We're building a beautiful and compassionate way for you to submit prayer requests.
          </p>

          <button
            onClick={() => navigate('/')}
            className="px-6 py-3 rounded-xl font-semibold text-white flex items-center gap-2 mx-auto"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          >
            <ArrowLeft size={20} />
            Back to Home
          </button>
        </div>
      </FadeIn>
    </div>
  );
}
