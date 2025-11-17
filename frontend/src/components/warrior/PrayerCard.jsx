import { useState, useEffect } from 'react';
import { CardFlip } from '../animations';
import { motion } from 'framer-motion';
import { Send, SkipForward, ArrowRight } from 'lucide-react';

// Card Front Component
function CardFront({ request, onPray }) {
  const getBadgeColor = (burdenArea) => {
    const colors = {
      healing: '#FF6B6B',
      family: '#4ECDC4',
      spiritual: '#95E1D3',
      financial: '#F38181',
      global: '#AA96DA'
    };
    return colors[burdenArea] || '#6B9BD1';
  };

  return (
    <div className="h-full flex flex-col justify-between">
      {/* Name */}
      <div className="mb-4">
        <h3
          className="text-2xl font-bold"
          style={{ color: 'var(--text-primary)' }}
        >
          {request.name || 'Anonymous'}
        </h3>
        {request.church_name && (
          <p
            className="text-sm mt-1"
            style={{ color: 'var(--text-tertiary)' }}
          >
            {request.church_name}
          </p>
        )}
      </div>

      {/* Prayer Text */}
      <div className="flex-1 mb-6">
        <p
          className="text-lg leading-relaxed"
          style={{ color: 'var(--text-secondary)' }}
        >
          {request.generated_text}
        </p>
      </div>

      {/* Burden Area Badge */}
      <div className="mb-6">
        <span
          className="inline-block px-4 py-2 rounded-full text-sm font-medium text-white"
          style={{
            backgroundColor: getBadgeColor(request.burden_area)
          }}
        >
          #{request.burden_area}
        </span>
      </div>

      {/* Pray Button */}
      <motion.button
        onClick={onPray}
        className="w-full py-4 rounded-xl font-bold text-lg text-white"
        style={{
          backgroundColor: 'var(--accent-primary)'
        }}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        aria-label="Pray for this request"
      >
        🙏 Tap to Pray
      </motion.button>
    </div>
  );
}

// Card Back Component
function CardBack({
  prayerCount,
  showEncouragement,
  encouragementText,
  onEncouragementChange,
  onSend,
  onSkip,
  onNext
}) {
  const [isSending, setIsSending] = useState(false);

  const handleSend = async () => {
    setIsSending(true);
    await onSend();
    setIsSending(false);
  };

  return (
    <div className="h-full flex flex-col justify-between">
      {/* Success Message */}
      <div className="text-center mb-6">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{
            type: 'spring',
            stiffness: 200,
            damping: 15
          }}
          className="text-5xl mb-4"
        >
          ✓
        </motion.div>
        <h3
          className="text-2xl font-bold mb-2"
          style={{ color: 'var(--text-primary)' }}
        >
          Your Prayer Counts!
        </h3>
        <p
          className="text-lg"
          style={{ color: 'var(--accent-primary)' }}
        >
          🙏 You're prayer #{prayerCount}
        </p>
      </div>

      {/* Encouragement Section */}
      {showEncouragement ? (
        <div className="flex-1 flex flex-col mb-6">
          <label
            className="text-sm font-medium mb-2"
            style={{ color: 'var(--text-secondary)' }}
          >
            Leave a word of encouragement? (optional)
          </label>
          <textarea
            value={encouragementText}
            onChange={(e) => onEncouragementChange(e.target.value)}
            placeholder="Your words can bring hope and strength..."
            className="flex-1 p-4 rounded-lg resize-none focus:outline-none focus:ring-2 transition-all"
            style={{
              backgroundColor: 'var(--bg-secondary)',
              border: '1px solid var(--border)',
              color: 'var(--text-primary)',
              minHeight: '120px'
            }}
            maxLength={500}
            autoFocus
          />
          <p
            className="text-xs mt-2 text-right"
            style={{ color: 'var(--text-tertiary)' }}
          >
            {encouragementText.length}/500 characters
          </p>
        </div>
      ) : (
        <div className="flex-1" />
      )}

      {/* Action Buttons */}
      <div className="space-y-3">
        {showEncouragement ? (
          <>
            <motion.button
              onClick={handleSend}
              disabled={!encouragementText.trim() || isSending}
              className="w-full py-3 rounded-xl font-semibold text-white flex items-center justify-center gap-2 disabled:opacity-50"
              style={{
                backgroundColor: 'var(--accent-primary)'
              }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Send size={18} />
              {isSending ? 'Sending...' : 'Send Encouragement'}
            </motion.button>

            <motion.button
              onClick={onSkip}
              className="w-full py-3 rounded-xl font-semibold flex items-center justify-center gap-2"
              style={{
                backgroundColor: 'var(--bg-secondary)',
                color: 'var(--text-secondary)',
                border: '1px solid var(--border)'
              }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <SkipForward size={18} />
              Skip
            </motion.button>
          </>
        ) : (
          <motion.button
            onClick={onNext}
            className="w-full py-4 rounded-xl font-bold text-lg text-white flex items-center justify-center gap-2"
            style={{
              backgroundColor: 'var(--accent-primary)'
            }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            Next Prayer Card
            <ArrowRight size={20} />
          </motion.button>
        )}
      </div>
    </div>
  );
}

// Main Prayer Card Component
export function PrayerCard({ request, onComplete, onPray, onEncouragement }) {
  const [isFlipped, setIsFlipped] = useState(false);
  const [prayerCount, setPrayerCount] = useState(request.prayer_count);
  const [showEncouragement, setShowEncouragement] = useState(false);
  const [encouragementText, setEncouragementText] = useState('');

  const handlePray = async () => {
    try {
      // Call API to log prayer
      const result = await onPray(request.id);

      setPrayerCount(result.prayer_count);
      setShowEncouragement(result.should_prompt_encouragement);

      // Flip card
      setIsFlipped(true);
    } catch (err) {
      console.error('Failed to log prayer:', err);
    }
  };

  const handleSendEncouragement = async () => {
    if (!encouragementText.trim()) return;

    try {
      await onEncouragement(request.id, encouragementText);
      onComplete();
    } catch (err) {
      console.error('Failed to send encouragement:', err);
    }
  };

  const handleSkip = () => {
    onComplete();
  };

  const handleNext = () => {
    onComplete();
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Only handle if card is not flipped
      if (!isFlipped) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handlePray();
        }
      } else {
        // Handle back side keyboard nav
        if (showEncouragement) {
          if (e.key === 'Escape') {
            e.preventDefault();
            handleSkip();
          }
        } else {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleNext();
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFlipped, showEncouragement]);

  return (
    <div
      className="w-full max-w-2xl mx-auto"
      style={{ height: '600px' }}
      role="region"
      aria-label="Prayer card"
    >
      <CardFlip
        isFlipped={isFlipped}
        cardClassName="h-full p-8 paper-texture"
        frontContent={
          <CardFront
            request={request}
            onPray={handlePray}
          />
        }
        backContent={
          <CardBack
            prayerCount={prayerCount}
            showEncouragement={showEncouragement}
            encouragementText={encouragementText}
            onEncouragementChange={setEncouragementText}
            onSend={handleSendEncouragement}
            onSkip={handleSkip}
            onNext={handleNext}
          />
        }
      />
    </div>
  );
}
