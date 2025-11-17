import { AnimatedModal } from '../animations';
import { Heart, TrendingUp, Bell, Check } from 'lucide-react';
import { motion } from 'framer-motion';
import { useClerk, useUser } from '@clerk/clerk-react';

export function AuthConversionModal({ isOpen, onClose, prayerCount }) {
  const { openSignUp } = useClerk();
  const { isSignedIn } = useUser();

  // Don't show modal if user is already signed in
  if (isSignedIn) {
    return null;
  }

  const benefits = [
    {
      icon: Heart,
      title: 'Track Your Impact',
      description: 'See how many people you\'ve prayed for'
    },
    {
      icon: TrendingUp,
      title: 'Build Your Streak',
      description: 'Maintain your daily prayer habit'
    },
    {
      icon: Bell,
      title: 'Get Notified',
      description: 'Receive updates when people need urgent prayer'
    },
    {
      icon: Check,
      title: 'Save Your Progress',
      description: 'Never lose your prayer warrior journey'
    }
  ];

  const handleSignUp = () => {
    // Open Clerk sign-up modal
    onClose(); // Close conversion modal first
    openSignUp({
      appearance: {
        elements: {
          rootBox: 'mx-auto',
          card: 'shadow-xl'
        }
      },
      afterSignUpUrl: '/warrior/feed',
      afterSignInUrl: '/warrior/feed'
    });
  };

  const handleContinue = () => {
    onClose();
  };

  return (
    <AnimatedModal
      isOpen={isOpen}
      onClose={onClose}
      title="You're Making a Difference! 🎉"
    >
      <div className="space-y-6">
        {/* Stats */}
        <div
          className="text-center p-6 rounded-xl"
          style={{
            backgroundColor: 'var(--accent-secondary)',
            border: '2px solid var(--accent-primary)'
          }}
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{
              type: 'spring',
              stiffness: 200,
              damping: 15,
              delay: 0.2
            }}
            className="text-5xl font-bold mb-2"
            style={{ color: 'var(--accent-primary)' }}
          >
            {prayerCount}
          </motion.div>
          <p
            className="text-lg font-semibold"
            style={{ color: 'var(--text-primary)' }}
          >
            Prayers and counting!
          </p>
          <p
            className="text-sm mt-2"
            style={{ color: 'var(--text-secondary)' }}
          >
            Your prayers are touching lives
          </p>
        </div>

        {/* Benefits */}
        <div>
          <h3
            className="text-lg font-bold mb-4"
            style={{ color: 'var(--text-primary)' }}
          >
            Create a free account to:
          </h3>

          <div className="space-y-3">
            {benefits.map((benefit, index) => {
              const Icon = benefit.icon;
              return (
                <motion.div
                  key={benefit.title}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + index * 0.1 }}
                  className="flex items-start gap-3 p-3 rounded-lg"
                  style={{
                    backgroundColor: 'var(--bg-secondary)',
                    border: '1px solid var(--border)'
                  }}
                >
                  <div
                    className="flex-shrink-0 p-2 rounded-lg"
                    style={{ backgroundColor: 'var(--accent-primary)' }}
                  >
                    <Icon size={20} color="#FFFFFF" />
                  </div>
                  <div className="flex-1">
                    <h4
                      className="font-semibold mb-1"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {benefit.title}
                    </h4>
                    <p
                      className="text-sm"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {benefit.description}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* CTA */}
        <div className="space-y-3 pt-4">
          <button
            onClick={handleSignUp}
            className="w-full py-3 rounded-xl font-bold text-white"
            style={{ backgroundColor: 'var(--accent-primary)' }}
          >
            Sign Up Free
          </button>

          <button
            onClick={handleContinue}
            className="w-full py-3 rounded-xl font-semibold"
            style={{
              backgroundColor: 'var(--bg-secondary)',
              color: 'var(--text-secondary)',
              border: '1px solid var(--border)'
            }}
          >
            Continue Praying Anonymously
          </button>
        </div>

        <p
          className="text-xs text-center"
          style={{ color: 'var(--text-tertiary)' }}
        >
          Your prayer count and progress will be saved when you sign up
        </p>
      </div>
    </AnimatedModal>
  );
}
