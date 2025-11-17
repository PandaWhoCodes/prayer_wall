import { motion } from 'framer-motion';
import { useState } from 'react';

/**
 * CardFlip - 3D card flip animation for prayer cards
 *
 * Usage:
 * <CardFlip
 *   frontContent={<div>Front side content</div>}
 *   backContent={<div>Back side content</div>}
 *   isFlipped={isFlipped}
 *   onFlip={() => setIsFlipped(!isFlipped)}
 * />
 */
export function CardFlip({
  frontContent,
  backContent,
  isFlipped = false,
  className = '',
  cardClassName = 'bg-white rounded-2xl shadow-xl p-6'
}) {
  return (
    <div className={`relative ${className}`} style={{ perspective: '1000px' }}>
      <motion.div
        style={{
          transformStyle: 'preserve-3d',
          position: 'relative',
          width: '100%',
          height: '100%'
        }}
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{
          duration: 0.6,
          type: 'spring',
          stiffness: 300,
          damping: 30
        }}
      >
        {/* Front Face */}
        <div
          className={cardClassName}
          style={{
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            position: 'relative'
          }}
        >
          {frontContent}
        </div>

        {/* Back Face */}
        <div
          className={cardClassName}
          style={{
            backfaceVisibility: 'hidden',
            WebkitBackfaceVisibility: 'hidden',
            transform: 'rotateY(180deg)',
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%'
          }}
        >
          {backContent}
        </div>
      </motion.div>
    </div>
  );
}

/**
 * ControlledCardFlip - CardFlip with built-in state management
 * Useful when you don't want to manage flip state externally
 */
export function ControlledCardFlip({ frontContent, backContent, className, cardClassName }) {
  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <CardFlip
      frontContent={frontContent}
      backContent={backContent}
      isFlipped={isFlipped}
      className={className}
      cardClassName={cardClassName}
    />
  );
}
