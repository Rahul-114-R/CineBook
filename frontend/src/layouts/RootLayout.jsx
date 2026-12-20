import { Outlet, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Starfield from '../components/Starfield';
import FilmGrain from '../components/FilmGrain';
import WelcomeSplash from '../components/WelcomeSplash';
import { useAuth } from '../context/AuthContext';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function WelcomeGate() {
  const { user, initialized } = useAuth();
  const [show, setShow] = useState(() => sessionStorage.getItem('cinebook.welcome') === 'pending');

  useEffect(() => {
    if (show) {
      const t = setTimeout(() => {
        sessionStorage.removeItem('cinebook.welcome');
        setShow(false);
      }, 3400);
      return () => clearTimeout(t);
    }
  }, [show]);

  return (
    <AnimatePresence>
      {show && initialized && user && (
        <WelcomeSplash key="welcome" userName={user.name} onComplete={() => setShow(false)} />
      )}
    </AnimatePresence>
  );
}

export default function RootLayout() {
  const location = useLocation();

  return (
    <div className="relative flex min-h-screen flex-col bg-cinema-gradient">
      <div className="pointer-events-none fixed inset-0 -z-10 bg-midnight-950" />
      <Starfield />
      <FilmGrain />
      <ScrollToTop />
      <Navbar />
      <WelcomeGate />

      <main className="relative flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.28, ease: 'easeOut' }}
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>

      <Footer />
    </div>
  );
}