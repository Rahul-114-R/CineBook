
import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

const VIDEO_ID = 'irVNGjRFZGk';

function MovieVideoBackground() {
  const containerRef = useRef(null);
  const playerRef = useRef(null);
  const interactionRef = useRef(false);

  useEffect(() => {
    let cancelled = false;

    const disableCaptions = (player) => {
      if (typeof player.unloadModule === 'function') {
        player.unloadModule('captions');
      }
    };

    const enableAudio = () => {
      interactionRef.current = true;

      const player = playerRef.current;

      if (player && typeof player.unMute === 'function') {
        player.unMute();
        player.setVolume(100);
        player.playVideo();
        disableCaptions(player);
      }
    };

    const initializePlayer = () => {
      if (
        cancelled ||
        !containerRef.current ||
        !window.YT?.Player ||
        playerRef.current
      ) {
        return;
      }

      playerRef.current = new window.YT.Player(containerRef.current, {
        videoId: VIDEO_ID,
        playerVars: {
          autoplay: 1,
          mute: 1,
          controls: 0,
          loop: 1,
          playlist: VIDEO_ID,
          playsinline: 1,
          rel: 0,
          modestbranding: 1,
          cc_load_policy: 0,
          iv_load_policy: 3,
          origin: window.location.origin,
        },
        events: {
          onReady: (event) => {
            if (cancelled) return;

            event.target.mute();
            event.target.playVideo();
            disableCaptions(event.target);

            if (interactionRef.current) {
              event.target.unMute();
              event.target.setVolume(100);
              event.target.playVideo();
            }
          },
          onApiChange: (event) => {
            disableCaptions(event.target);
          },
        },
      });
    };

    window.addEventListener('pointerdown', enableAudio);
    window.addEventListener('keydown', enableAudio);

    if (window.YT?.Player) {
      initializePlayer();
    } else {
      const previousCallback = window.onYouTubeIframeAPIReady;

      window.onYouTubeIframeAPIReady = () => {
        previousCallback?.();
        initializePlayer();
      };

      const existingScript = document.querySelector(
        'script[src="https://www.youtube.com/iframe_api"]'
      );

      if (!existingScript) {
        const script = document.createElement('script');
        script.src = 'https://www.youtube.com/iframe_api';
        script.async = true;
        document.body.appendChild(script);
      }
    }

    return () => {
      cancelled = true;

      window.removeEventListener('pointerdown', enableAudio);
      window.removeEventListener('keydown', enableAudio);

      playerRef.current?.destroy();
      playerRef.current = null;
    };
  }, []);

  return (
    <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-[#100709]">
      <div
        ref={containerRef}
        className="absolute left-1/2 top-1/2 h-[56.25vw] min-h-[100vh] w-[177.78vh] min-w-full -translate-x-1/2 -translate-y-1/2"
      />

      <div className="absolute inset-0 bg-[#100709]/55" />

      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(90deg, rgba(16,7,9,0.80), rgba(16,7,9,0.25), rgba(16,7,9,0.80))',
        }}
      />

      <div className="absolute inset-0 bg-gradient-to-t from-[#100709] via-transparent to-[#100709]/60" />
    </div>
  );
}

function ProjectorBeam() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-[2] overflow-hidden">
      <div
        className="absolute left-1/2 top-0 h-[40vh] w-[80vw] -translate-x-1/2"
        style={{
          background:
            'radial-gradient(50% 60% at 50% 0%, rgba(196,59,77,0.15), transparent 70%)',
        }}
      />

      <div className="absolute inset-0 opacity-40">
        <span className="absolute left-[30%] top-[22%] h-1 w-1 animate-twinkle rounded-full bg-cine-gold" />
        <span className="absolute left-[62%] top-[30%] h-1.5 w-1.5 animate-twinkle rounded-full bg-white [animation-delay:1.2s]" />
        <span className="absolute left-[46%] top-[40%] h-1 w-1 animate-twinkle rounded-full bg-cine-silver [animation-delay:2.1s]" />
        <span className="absolute left-[70%] top-[18%] h-1 w-1 animate-twinkle rounded-full bg-cine-gold [animation-delay:0.6s]" />
        <span className="absolute left-[22%] top-[34%] h-1 w-1 animate-twinkle rounded-full bg-white [animation-delay:1.8s]" />
      </div>
    </div>
  );
}

function FilmStrip() {
  const copy = (
    <div className="flex h-full shrink-0 items-center">
      {Array.from({ length: 10 }).map((_, i) => (
        <span
          key={i}
          className="px-10 font-display text-2xl tracking-[0.55em] text-cine-silver/45"
        >
          WELCOME
        </span>
      ))}
    </div>
  );

  return (
    <div className="relative z-10 flex h-10 w-full justify-center overflow-hidden opacity-70">
      <div
        className="h-full w-full max-w-4xl bg-midnight-900/80"
        style={{
          maskImage:
            'linear-gradient(to right, transparent, black 12%, black 88%, transparent)',
        }}
      >
        <div className="flex h-full w-max animate-marquee whitespace-nowrap">
          {copy}
          {copy}
        </div>
      </div>
    </div>
  );
}

export default function AuthShell({ maxWidth = 'md', children }) {
  const widths = {
    sm: 'max-w-sm',
    md: 'max-w-md',
    lg: 'max-w-lg',
  };

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-midnight-950">
      <MovieVideoBackground />
      <ProjectorBeam />
      <FilmStrip />

      <div className="relative z-10 flex flex-1 items-center justify-center px-4 py-6">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className={`w-full ${widths[maxWidth] || 'max-w-md'}`}
        >
          <div className="rounded-2xl border border-cine-gold/30 bg-midnight-950/85 p-8 shadow-deep backdrop-blur-xl">
            {children}
          </div>
        </motion.div>
      </div>

      <FilmStrip />
    </div>
  );
}

export function AuthBrand() {
  return (
    <div className="mb-6 text-center">
      <span className="font-display text-4xl font-bold tracking-wide">
        <span className="text-white">Cine</span>
        <span className="gold-text">Verse</span>
      </span>

      <p className="mt-1 text-[10px] uppercase tracking-[0.35em] text-white/40">
        Where every seat tells a story
      </p>
    </div>
  );
}
