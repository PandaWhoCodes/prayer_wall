import { useState, useEffect } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { FadeIn, StaggeredList, StaggeredItem, LoadingSpinner } from '../components/animations';
import { Toast } from '../components/common/Toast';
import { Share2, Heart, Home } from 'lucide-react';
import { prayerAPI, warriorAPI } from '../services/api';
import { formatDistanceToNow } from 'date-fns';

export function PublicPrayerPage() {
  const { shortCode } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [praying, setPraying] = useState(false);
  const [prayed, setPrayed] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState('success');

  const justSubmitted = location.state?.justSubmitted;

  useEffect(() => {
    fetchRequest();
  }, [shortCode]);

  const fetchRequest = async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await prayerAPI.getPublicRequest(shortCode);
      setRequest(data);
    } catch (err) {
      console.error('Failed to fetch prayer request:', err);
      setError('Prayer request not found');
    } finally {
      setLoading(false);
    }
  };

  const handlePray = async () => {
    setPraying(true);

    try {
      // Get anonymous session
      const session = await prayerAPI.getStats(); // This will create session if needed

      await warriorAPI.logPrayer({
        requestId: request.id,
        sessionId: session.session_id
      });

      setPrayed(true);

      // Refresh prayer count
      setTimeout(() => {
        fetchRequest();
      }, 1000);
    } catch (err) {
      console.error('Failed to log prayer:', err);
    } finally {
      setPraying(false);
    }
  };

  const showNotification = (message, type = 'success') => {
    setToastMessage(message);
    setToastType(type);
    setShowToast(true);
  };

  const handleCopyLink = async () => {
    const url = window.location.href;

    try {
      await navigator.clipboard.writeText(url);
      showNotification('Link copied to clipboard!', 'success');
    } catch (err) {
      showNotification('Failed to copy link', 'error');
    }
  };

  const handleShare = async () => {
    const shareData = {
      title: 'Prayer Request - Prayer Wall',
      text: `Please pray for this request: ${request.generated_text.substring(0, 100)}...`,
      url: window.location.href
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        showNotification('Thank you for sharing!', 'success');
      } catch (err) {
        // User cancelled or share failed, fall back to copy
        if (err.name !== 'AbortError') {
          handleCopyLink();
        }
      }
    } else {
      // Fallback for browsers without Web Share API
      handleCopyLink();
    }
  };

  if (loading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ backgroundColor: 'var(--bg-primary)' }}
      >
        <LoadingSpinner size="lg" color="blue" />
      </div>
    );
  }

  if (error || !request) {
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
              onClick={() => navigate('/')}
              className="px-6 py-3 rounded-xl font-semibold text-white flex items-center gap-2 mx-auto"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            >
              <Home size={20} />
              Go Home
            </button>
          </div>
        </FadeIn>
      </div>
    );
  }

  const timeAgo = formatDistanceToNow(new Date(request.created_at * 1000), { addSuffix: true });

  return (
    <>
      {/* Toast Notification */}
      <Toast
        show={showToast}
        message={toastMessage}
        type={toastType}
        duration={3000}
        onClose={() => setShowToast(false)}
      />

      <div
        className="min-h-screen px-4 py-8"
        style={{ backgroundColor: 'var(--bg-primary)' }}
      >
        <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-sm font-medium hover:opacity-70 transition-opacity"
            style={{ color: 'var(--text-secondary)' }}
          >
            <Home size={18} />
            Home
          </button>

          <button
            onClick={handleShare}
            className="flex items-center gap-2 px-4 py-2 rounded-lg transition-all hover:opacity-80"
            style={{
              backgroundColor: 'var(--bg-secondary)',
              color: 'var(--text-secondary)',
              border: '1px solid var(--border)'
            }}
            aria-label="Share prayer request"
          >
            <Share2 size={18} />
            Share
          </button>
        </div>

        {/* Success Message (if just submitted) */}
        {justSubmitted && (
          <FadeIn>
            <div
              className="p-6 rounded-xl mb-8 text-center"
              style={{
                backgroundColor: 'var(--accent-secondary)',
                border: '2px solid var(--accent-primary)'
              }}
            >
              <h3
                className="text-2xl font-bold mb-2"
                style={{ color: 'var(--text-primary)' }}
              >
                ✓ Prayer Request Submitted!
              </h3>
              <p
                style={{ color: 'var(--text-secondary)' }}
              >
                Prayer warriors around the world can now pray for you. Share this link to get more prayers.
              </p>
            </div>
          </FadeIn>
        )}

        {/* Prayer Request Card */}
        <FadeIn>
          <div
            className="p-8 rounded-2xl mb-8 paper-texture"
            style={{
              backgroundColor: 'var(--bg-secondary)',
              border: '2px solid var(--border)',
              boxShadow: '0 8px 24px var(--shadow-lg)'
            }}
          >
            <div className="mb-6">
              <h1
                className="text-3xl font-bold mb-2"
                style={{ color: 'var(--text-primary)' }}
              >
                {request.name || 'Anonymous'}
              </h1>
              {request.church_name && (
                <p
                  className="text-sm"
                  style={{ color: 'var(--text-tertiary)' }}
                >
                  {request.church_name}
                </p>
              )}
            </div>

            <p
              className="text-xl leading-relaxed mb-6"
              style={{ color: 'var(--text-secondary)' }}
            >
              {request.generated_text}
            </p>

            <div className="flex flex-wrap items-center gap-4 mb-6">
              <span
                className="inline-block px-4 py-2 rounded-full text-sm font-medium text-white"
                style={{ backgroundColor: 'var(--accent-primary)' }}
              >
                #{request.burden_area}
              </span>
              <span
                className="text-sm font-medium"
                style={{ color: 'var(--text-tertiary)' }}
              >
                🙏 {request.prayer_count} {request.prayer_count === 1 ? 'prayer' : 'prayers'}
              </span>
              <span
                className="text-sm"
                style={{ color: 'var(--text-tertiary)' }}
              >
                Posted {timeAgo}
              </span>
            </div>

            {!prayed ? (
              <button
                onClick={handlePray}
                disabled={praying}
                className="w-full py-4 rounded-xl font-bold text-lg text-white disabled:opacity-50"
                style={{ backgroundColor: 'var(--accent-primary)' }}
              >
                {praying ? 'Praying...' : (
                  <>
                    <Heart size={20} className="inline mr-2" />
                    I Prayed for This
                  </>
                )}
              </button>
            ) : (
              <div
                className="w-full py-4 rounded-xl font-bold text-lg text-center"
                style={{
                  backgroundColor: 'var(--accent-secondary)',
                  color: 'var(--accent-primary)'
                }}
              >
                ✓ Thank you for praying!
              </div>
            )}
          </div>
        </FadeIn>

        {/* Encouragements Section */}
        {request.encouragements && request.encouragements.length > 0 && (
          <div className="mb-8">
            <FadeIn delay={0.2}>
              <h2
                className="text-2xl font-bold mb-6"
                style={{ color: 'var(--text-primary)' }}
              >
                Words of Encouragement
              </h2>
            </FadeIn>

            <StaggeredList className="space-y-4">
              {request.encouragements.map((enc) => (
                <StaggeredItem key={enc.id}>
                  <div
                    className="p-6 rounded-xl paper-texture"
                    style={{
                      backgroundColor: 'var(--bg-secondary)',
                      border: '1px solid var(--border)'
                    }}
                  >
                    <p
                      className="mb-3 leading-relaxed"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      "{enc.message}"
                    </p>
                    <p
                      className="text-sm font-medium"
                      style={{ color: 'var(--text-tertiary)' }}
                    >
                      — {enc.warrior_name}
                    </p>
                  </div>
                </StaggeredItem>
              ))}
            </StaggeredList>
          </div>
        )}

        {/* CTA Section */}
        <FadeIn delay={0.4}>
          <div
            className="p-8 rounded-xl text-center"
            style={{
              backgroundColor: 'var(--bg-secondary)',
              border: '1px solid var(--border)'
            }}
          >
            <h3
              className="text-xl font-bold mb-3"
              style={{ color: 'var(--text-primary)' }}
            >
              Want to pray for more people?
            </h3>
            <p
              className="mb-6"
              style={{ color: 'var(--text-secondary)' }}
            >
              Join our community of prayer warriors
            </p>
            <button
              onClick={() => navigate('/warrior/onboard')}
              className="px-6 py-3 rounded-xl font-semibold text-white"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            >
              Start Praying
            </button>
          </div>
        </FadeIn>
        </div>
      </div>
    </>
  );
}
