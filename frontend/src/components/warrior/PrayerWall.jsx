import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { PrayerCard } from './PrayerCard';
import { AuthConversionModal } from './AuthConversionModal';
import { FadeIn, LoadingOverlay } from '../animations';
import { warriorAPI } from '../../services/api';
import { CheckCircle, Home } from 'lucide-react';
import { usePrayerCount } from '../../hooks/usePrayerCount';
import { useUser } from '@clerk/clerk-react';

export function PrayerWall() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isSignedIn } = useUser();

  const [requests, setRequests] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const { sessionId, burdenAreas, warriorId } = location.state || {};

  // Prayer count tracking (only show auth prompt if not signed in)
  const { prayerCount, incrementPrayerCount, shouldPromptAuth, dismissAuthPrompt } = usePrayerCount();

  useEffect(() => {
    if (!burdenAreas || burdenAreas.length === 0) {
      navigate('/warrior/onboard');
      return;
    }

    fetchFeed();
  }, []);

  const fetchFeed = async () => {
    setLoading(true);
    setError(null);

    try {
      const result = await warriorAPI.getFeed({
        warriorId,
        sessionId,
        burdenAreas,
        limit: 10
      });

      setRequests(result.requests);
    } catch (err) {
      console.error('Failed to fetch feed:', err);
      setError('Unable to load prayer requests. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handlePray = async (requestId) => {
    const result = await warriorAPI.logPrayer({
      requestId,
      warriorId,
      sessionId
    });

    // Increment prayer count (triggers auth prompt at 3)
    incrementPrayerCount();

    return result;
  };

  const handleEncouragement = async (requestId, message) => {
    await warriorAPI.sendEncouragement({
      requestId,
      warriorId,
      warriorName: 'Anonymous', // TODO: Get from user profile
      message
    });
  };

  const handleCardComplete = () => {
    if (currentIndex < requests.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      // Reached end, try to load more
      fetchFeed();
    }
  };

  const handleGoHome = () => {
    navigate('/');
  };

  // Loading state
  if (loading) {
    return <LoadingOverlay message="Loading prayer requests..." />;
  }

  // Error state
  if (error) {
    return (
      <div
        className="min-h-screen flex items-center justify-center px-4"
        style={{ backgroundColor: 'var(--bg-primary)' }}
      >
        <FadeIn>
          <div className="text-center max-w-md">
            <p
              className="text-xl mb-6"
              style={{ color: 'var(--urgent)' }}
            >
              {error}
            </p>
            <button
              onClick={() => navigate('/warrior/onboard')}
              className="px-6 py-3 rounded-xl font-semibold text-white"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            >
              Try Again
            </button>
          </div>
        </FadeIn>
      </div>
    );
  }

  // Empty state
  if (requests.length === 0) {
    return (
      <div
        className="min-h-screen flex items-center justify-center px-4"
        style={{ backgroundColor: 'var(--bg-primary)' }}
      >
        <FadeIn>
          <div className="text-center max-w-md">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{
                type: 'spring',
                stiffness: 200,
                damping: 20
              }}
              className="text-6xl mb-6"
            >
              <CheckCircle size={80} style={{ color: 'var(--accent-primary)' }} />
            </motion.div>
            <h2
              className="text-3xl font-bold mb-4"
              style={{ color: 'var(--text-primary)' }}
            >
              You've Prayed for Everyone! 🎉
            </h2>
            <p
              className="text-lg mb-6"
              style={{ color: 'var(--text-secondary)' }}
            >
              Amazing work! Come back tomorrow for new prayer requests.
            </p>
            <button
              onClick={handleGoHome}
              className="px-6 py-3 rounded-xl font-semibold text-white flex items-center gap-2 mx-auto"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            >
              <Home size={20} />
              Return Home
            </button>
          </div>
        </FadeIn>
      </div>
    );
  }

  const currentRequest = requests[currentIndex];

  return (
    <div
      className="min-h-screen px-4 py-8"
      style={{ backgroundColor: 'var(--bg-primary)' }}
    >
      {/* Progress Indicator */}
      <div className="max-w-2xl mx-auto mb-8">
        <div className="flex items-center justify-between mb-2">
          <span
            className="text-sm font-medium"
            style={{ color: 'var(--text-secondary)' }}
          >
            Prayer {currentIndex + 1} of {requests.length}
          </span>
          <button
            onClick={handleGoHome}
            className="text-sm font-medium flex items-center gap-1 hover:opacity-70 transition-opacity"
            style={{ color: 'var(--text-tertiary)' }}
          >
            <Home size={16} />
            Home
          </button>
        </div>
        <div
          className="h-2 rounded-full overflow-hidden"
          style={{ backgroundColor: 'var(--bg-secondary)' }}
        >
          <motion.div
            className="h-full rounded-full"
            style={{ backgroundColor: 'var(--accent-primary)' }}
            initial={{ width: 0 }}
            animate={{
              width: `${((currentIndex + 1) / requests.length) * 100}%`
            }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>

      {/* Prayer Card Carousel */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentRequest.id}
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -50 }}
          transition={{ duration: 0.3 }}
        >
          <PrayerCard
            request={currentRequest}
            onComplete={handleCardComplete}
            onPray={handlePray}
            onEncouragement={handleEncouragement}
          />
        </motion.div>
      </AnimatePresence>

      {/* Auth Conversion Modal (after 3rd prayer, only if not signed in) */}
      <AuthConversionModal
        isOpen={shouldPromptAuth && !isSignedIn}
        onClose={dismissAuthPrompt}
        prayerCount={prayerCount}
      />
    </div>
  );
}
