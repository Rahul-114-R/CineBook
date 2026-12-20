import { motion } from 'framer-motion';

function ProjectorBeam() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute left-1/2 top-0 h-[40vh] w-[80vw] -translate-x-1/2"
           style={{ background: 'radial-gradient(50% 60% at 50% 0%, rgba(230,193,92,0.18), transparent 70%)' }} />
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

function FilmReel() {
  return (
    <svg viewBox="0 0 100 100" className="h-24 w-24 animate-spin-slow text-cine-gold/60"
         fill="none" stroke="currentColor" strokeWidth="3">
      <circle cx="50" cy="50" r="40" />
      <circle cx="50" cy="50" r="12" fill="currentColor" stroke="none" opacity="0.4" />
      {Array.from({ length: 8 }).map((_, i) => {
        const a = (i * 45 * Math.PI) / 180;
        const x = 50 + 40 * Math.sin(a);
        const y = 50 - 40 * Math.cos(a);
        return <circle key={i} cx={x} cy={y} r="6" />;
      })}
    </svg>
  );
}

function FilmStrip({ vertical, side }) {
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
  const marquee = (
    <div className="flex h-full w-full items-center overflow-hidden">
      <div className="flex h-full animate-marquee whitespace-nowrap">
        {copy}
        {copy}
      </div>
    </div>
  );
  if (vertical) {
    return (
      <div className={`pointer-events-none absolute ${side}-0 top-1/2 z-0 hidden -translate-y-1/2 md:block ${side === 'right' ? 'opacity-50' : ''}`}>
        <FilmReel />
      </div>
    );
  }
  return (
    <div className={`relative z-10 flex justify-center opacity-70 ${side === 'top' ? 'pt-[11vh]' : 'pb-[11vh]'}`}>
      <div className="h-10 w-full max-w-4xl bg-midnight-900"
           style={{ maskImage: 'linear-gradient(to right, transparent, black 12%, black 88%, transparent)' }}>
        {marquee}
      </div>
    </div>
  );
}

export default function AuthShell({ maxWidth = 'md', children }) {
  const widths = { sm: 'max-w-sm', md: 'max-w-md', lg: 'max-w-lg' };
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-midnight-950 cinematic-hero-navy">
      {/* Cinematic letterbox bars */}
      <div className="letterbox-top" />
      <div className="letterbox-bottom" />

      <ProjectorBeam />
      <FilmStrip side="top" />
      <FilmStrip side="left" vertical />
      <FilmStrip side="right" vertical />

      {/* Center content */}
      <div className="relative z-10 flex flex-1 items-center justify-center px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className={`w-full ${widths[maxWidth] || 'max-w-md'}`}
        >
          <div className="rounded-2xl border border-cine-gold/20 bg-midnight-950/80 p-8 shadow-deep backdrop-blur-xl">
            {children}
          </div>
        </motion.div>
      </div>

      <FilmStrip side="bottom" />
    </div>
  );
}

export function AuthBrand() {
  return (
    <div className="mb-6 text-center">
      <span className="font-display text-4xl font-bold tracking-wide">
        <span className="text-white">Cine</span>
        <span className="gold-text">Book</span>
      </span>
      <p className="mt-1 text-[10px] uppercase tracking-[0.35em] text-white/40">
        Where every seat tells a story
      </p>
    </div>
  );
}