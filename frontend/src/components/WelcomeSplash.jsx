import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function WelcomeSplash({ userName, onComplete }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
      setTimeout(() => onComplete(), 500);
    }, 3000);
    return () => clearTimeout(timer);
  }, [onComplete]);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.4, delayChildren: 0.2 },
    },
    exit: { opacity: 0, transition: { duration: 0.5 } },
  };

  const childVariants = {
    hidden: { opacity: 0, scale: 0.5, y: 20 },
    visible: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: { type: 'spring', stiffness: 100, damping: 12 },
    },
  };

  const reelVariants = {
    hidden: { opacity: 0, scale: 0.3, rotate: -180 },
    visible: {
      opacity: 1,
      scale: 1,
      rotate: 0,
      transition: { type: 'spring', stiffness: 80, damping: 10, duration: 1 },
    },
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
        >
          {/* Letterbox bars */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-[12%] bg-black z-10" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[12%] bg-black z-10" />

          {/* Radial gold glow */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="h-80 w-80 rounded-full bg-cine-gold/10 blur-[120px]" />
          </div>

          <div className="relative z-20 flex flex-col items-center gap-6">
            {/* Film reel SVG icon */}
            <motion.svg
              variants={reelVariants}
              className="h-20 w-20 text-cine-gold"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="10" />
              <circle cx="12" cy="12" r="3" />
              <circle cx="12" cy="4" r="1" fill="currentColor" />
              <circle cx="12" cy="20" r="1" fill="currentColor" />
              <circle cx="4" cy="12" r="1" fill="currentColor" />
              <circle cx="20" cy="12" r="1" fill="currentColor" />
            </motion.svg>

            {/* Welcome back text */}
            <motion.p
              variants={childVariants}
              className="font-display text-lg tracking-widest text-cine-silver"
            >
              WELCOME BACK
            </motion.p>

            {/* User name */}
            <motion.h1
              variants={childVariants}
              className="font-display text-4xl font-bold text-cine-gold"
            >
              {userName}
            </motion.h1>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
