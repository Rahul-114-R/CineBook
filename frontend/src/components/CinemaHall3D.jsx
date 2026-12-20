import { Component, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Html } from '@react-three/drei';
import * as THREE from 'three';

/**
 * 3D Cinema Hall — an immersive, rotating view of the screen, the
 * audience aisle and a curved grid of seats. The user clicks any seat
 * to toggle it as selected.
 *
 * Props:
 *  - seats: [{ seatId, label, row, number, category, categoryName, price, state }]
 *    where state ∈ 'available' | 'booked' | 'locked' | 'selected'
 *  - onToggle(seatId)
 *  - accentColor (default gold)
 *
 * The hall is lit with warm spotlights so every seat is clearly visible.
 * If WebGL is unavailable, or the 3D canvas renders blank (driver/GPU
 * failure), a fully usable 2D seat map with prices is shown instead.
 */

const SEAT_STATE_COLORS = {
  available: '#5f8ad9',
  booked: '#4a5166',
  locked: '#98454a',
  selected: '#f8dc82',
  disabled: '#22283a',
};

// Distinct look per seat category so Standard / Premium / Recliner /
// VIP read clearly apart in the hall.
const SEAT_TYPE_STYLES = {
  Standard: { color: '#5f8ad9', emissive: '#5f8ad9', base: [0.55, 0.2, 0.42], back: [0.55, 0.3, 0.12], backY: 0.26, glow: 1.5 },
  Premium:  { color: '#3ecfb4', emissive: '#35d5b6', base: [0.64, 0.22, 0.48], back: [0.64, 0.38, 0.14], backY: 0.3, glow: 1.5 },
  Recliner: { color: '#e8566b', emissive: '#ff5a72', base: [0.76, 0.24, 0.62], back: [0.76, 0.5, 0.16], backY: 0.38, glow: 1.4 },
  VIP:      { color: '#f0b95c', emissive: '#ffca6e', base: [0.82, 0.26, 0.66], back: [0.82, 0.46, 0.16], backY: 0.36, glow: 1.1 },
};
const SEAT_TYPE_ORDER = ['Standard', 'Premium', 'Recliner', 'VIP'];
const SEAT_TYPE_SLOTS = [
  { type: 'Standard', count: 20 },
  { type: 'Premium', count: 10 },
  { type: 'Recliner', count: 10 },
  { type: 'VIP', count: 10 },
];

function seatTypeName(s) {
  const raw = String(s.categoryName || s.category || '');
  if (/vip/i.test(raw)) return 'VIP';
  if (/recliner/i.test(raw)) return 'Recliner';
  if (/premium/i.test(raw)) return 'Premium';
  return 'Standard';
}

function SeatMat({ color, emissiveColor, emissiveIntensity, roughness = 0.42, metalness = 0.22 }) {
  return (
    <meshStandardMaterial
      color={color}
      roughness={roughness}
      metalness={metalness}
      emissive={emissiveColor}
      emissiveIntensity={emissiveIntensity}
    />
  );
}

function Seat({ seat, accent, onClick }) {
  const { state, row, number, price } = seat;
  const type = seatTypeName(seat);
  const style = SEAT_TYPE_STYLES[type] || SEAT_TYPE_STYLES.Standard;
  const base = state === 'available' ? style.color : SEAT_STATE_COLORS[state] || SEAT_STATE_COLORS.available;
  const interactive = state === 'available' || state === 'selected';
  const [hover, setHover] = useState(false);
  const isSelected = state === 'selected';
  const emissiveColor = isSelected ? accent : state === 'booked' ? '#000000' : style.emissive;
  const emissiveIntensity = isSelected ? 1.8 : state === 'booked' ? 0 : style.glow;
  const backIntensity =
    isSelected ? 1.2 : state === 'booked' ? 0 : Math.max(0.4, style.glow * 0.55);

  return (
    <group
      position={new THREE.Vector3(seat.position.x, seat.position.y, seat.position.z)}
      rotation={[-0.2, 0, 0]}
      onClick={(e) => {
        e.stopPropagation();
        if (interactive) onClick(seat.seatId);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHover(true);
        document.body.style.cursor = interactive ? 'pointer' : 'not-allowed';
      }}
      onPointerOut={() => {
        setHover(false);
        document.body.style.cursor = 'default';
      }}
    >
      {/* seat base */}
      <mesh castShadow>
        <boxGeometry args={style.base} />
        <SeatMat color={base} emissiveColor={emissiveColor} emissiveIntensity={emissiveIntensity} />
      </mesh>
      {/* backrest */}
      <mesh position={[0, style.backY, 0.14]} castShadow>
        <boxGeometry args={style.back} />
        <SeatMat color={base} emissiveColor={emissiveColor} emissiveIntensity={backIntensity} roughness={0.55} metalness={0.18} />
      </mesh>
      {type === 'Premium' && (
        <mesh position={[0, style.backY + 0.32, 0.14]} castShadow>
          <boxGeometry args={[0.4, 0.1, 0.1]} />
          <SeatMat color={base} emissiveColor={emissiveColor} emissiveIntensity={emissiveIntensity} />
        </mesh>
      )}
      {type === 'Recliner' && (
        <>
          {/* headrest */}
          <mesh position={[0, 0.78, 0.14]} castShadow>
            <boxGeometry args={[0.5, 0.12, 0.12]} />
            <SeatMat color={base} emissiveColor={emissiveColor} emissiveIntensity={emissiveIntensity} />
          </mesh>
          {/* footrest ledge toward the screen */}
          <mesh position={[0, 0.07, -0.4]} castShadow>
            <boxGeometry args={[0.76, 0.09, 0.2]} />
            <SeatMat color={base} emissiveColor={emissiveColor} emissiveIntensity={emissiveIntensity} />
          </mesh>
        </>
      )}
      {type === 'VIP' && (
        <>
          {/* left / right armrests */}
          <mesh position={[-0.35, 0.07, 0]} castShadow>
            <boxGeometry args={[0.12, 0.26, 0.6]} />
            <SeatMat color={base} emissiveColor={emissiveColor} emissiveIntensity={emissiveIntensity} />
          </mesh>
          <mesh position={[0.35, 0.07, 0]} castShadow>
            <boxGeometry args={[0.12, 0.26, 0.6]} />
            <SeatMat color={base} emissiveColor={emissiveColor} emissiveIntensity={emissiveIntensity} />
          </mesh>
        </>
      )}
      {(isSelected || hover) && interactive && (
        <Html center distanceFactor={9} position={[0, type === 'Recliner' ? 0.95 : 0.7, 0]} style={{ pointerEvents: 'none' }} zIndexRange={[10, 0]}>
          <div
            className={
              'whitespace-nowrap rounded-md px-2 py-0.5 text-[10px] font-bold shadow-glow ' +
              (isSelected ? 'bg-cine-gold text-midnight-950' : 'bg-midnight-950/90 text-white/90')
            }
          >
            {row}
            {number} · ₹{price}
          </div>
        </Html>
      )}
    </group>
  );
}

function Screen({ accent }) {
  return (
    <group position={[0, 1.6, -6.4]}>
      <mesh>
        <planeGeometry args={[13, 5.2]} />
        <meshBasicMaterial color="#0f1730" />
      </mesh>
      {/* glowing frame */}
      <mesh position={[0, 0.05, -0.02]}>
        <boxGeometry args={[13.4, 0.12, 0.12]} />
        <meshStandardMaterial
          color={accent}
          emissive={accent}
          emissiveIntensity={1.6}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[0, -2.7, -0.05]}>
        <planeGeometry args={[14, 1.4]} />
        <meshStandardMaterial color="#0a0f1e" roughness={0.9} metalness={0.2} />
      </mesh>
    </group>
  );
}

function supportsWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl') || c.getContext('experimental-webgl'));
  } catch {
    return false;
  }
}

// 2D fallback used whenever WebGL is unavailable or the 3D canvas throws or
// renders blank. Every seat is a real clickable button with a price tooltip,
// and the category prices are listed on top.
function SeatMap2D({ seats, onToggle }) {
  const rows = useMemo(() => {
    const map = new Map();
    seats.forEach((s) => {
      if (!map.has(s.row)) map.set(s.row, []);
      map.get(s.row).push(s);
    });
    return [...map.entries()];
  }, [seats]);

  const categories = useMemo(() => {
    const map = new Map();
    seats.forEach((s) => {
      if (!map.has(s.categoryName)) map.set(s.categoryName, s.price);
    });
    return [...map.entries()];
  }, [seats]);

  const colorFor = {
    available: '#2e4470',
    selected: '#e6c15c',
    locked: '#5b2a2d',
    booked: '#3a3f4d',
  };

  return (
    <div className="relative h-full w-full rounded-2xl bg-[#070b16] p-4 overflow-auto">
      {/* category prices */}
      <div className="mb-3 flex flex-wrap justify-center gap-x-4 gap-y-1 text-[11px] text-white/60">
        {categories.map(([name, price]) => (
          <span key={name}>
            <span className="text-white/40">{name}:</span>{' '}
            <span className="font-semibold text-cine-gold">₹{price}</span>
          </span>
        ))}
      </div>
      {/* screen bar */}
      <div className="mx-auto mb-2 h-2 w-3/5 rounded-full bg-gradient-to-r from-cine-gold/60 via-cine-gold to-cine-gold/60" />
      <div className="mb-3 text-center text-[11px] uppercase tracking-widest text-white/40">Screen this way</div>
      <div className="space-y-1.5">
        {rows.map(([row, seatRow]) => (
          <div key={row} className="flex items-center gap-2">
            <span className="w-4 text-right text-[11px] text-white/40">{row}</span>
            <div className="flex flex-1 justify-center gap-1.5 flex-wrap">
              {seatRow.map((s) => {
                const state = s.state === 'selected' ? 'selected' : s.state;
                const clickable = state === 'available' || state === 'selected';
                return (
                  <button
                    key={s.seatId}
                    type="button"
                    title={`${s.label} · ${s.categoryName} · ₹${s.price}`}
                    aria-label={`${s.label} ${s.categoryName} ₹${s.price}`}
                    onClick={() => clickable && onToggle(s.seatId)}
                    className={`h-5 w-6 rounded-t-md border border-white/10 transition ${clickable ? 'cursor-pointer hover:brightness-150' : 'cursor-not-allowed'}`}
                    style={{ backgroundColor: colorFor[state] || '#2e4470' }}
                  />
                );
              })}
            </div>
            <span className="w-4 text-left text-[11px] text-white/40">{row}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

const CSS_SCALE = 24;

const posX = (s) => Number(s.position?.x ?? 0);
const posZ = (s) => Number(s.position?.z ?? -2);
const minHallZ = (seats) => seats.reduce((m, s) => Math.min(m, posZ(s)), 0);

// Pure-CSS 3D cinema hall: real perspective + rotateX/rotateY built from CSS
// transforms, so a full 3D view works even when WebGL is unavailable. Seats
// are plain buttons — drag to swing the view, click to pick & book.
function SeatMapCSS3D({ seats, onToggle }) {
  const dragRef = useRef({ active: false, moved: false, x: 0, y: 0 });
  const [yaw, setYaw] = useState(0);
  const [pitch, setPitch] = useState(32);

  const rows = useMemo(() => {
    const map = new Map();
    seats.forEach((s) => {
      if (!map.has(s.row)) map.set(s.row, []);
      map.get(s.row).push(s);
    });
    return [...map.entries()];
  }, [seats]);

  const colorFor = {
    available: '#2e4470',
    selected: '#e6c15c',
    locked: '#5b2a2d',
    booked: '#3a3f4d',
  };

  const start = (e) => {
    dragRef.current = { active: true, moved: false, x: e.clientX, y: e.clientY };
  };
  const move = (e) => {
    const d = dragRef.current;
    if (!d.active) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (Math.abs(dx) + Math.abs(dy) > 4) d.moved = true;
    d.x = e.clientX;
    d.y = e.clientY;
    setYaw((y) => y + dx * 0.45);
    setPitch((p) => Math.max(14, Math.min(58, p - dy * 0.3)));
  };
  const end = () => {
    dragRef.current.active = false;
  };
  const handleToggle = (id) => {
    if (dragRef.current.moved) {
      dragRef.current.moved = false;
      return;
    }
    onToggle(id);
  };

  return (
    <div
      className="relative h-full w-full select-none overflow-hidden rounded-2xl bg-[#070b16] cursor-grab active:cursor-grabbing"
      style={{ perspective: '1100px', perspectiveOrigin: '50% 28%', touchAction: 'none' }}
      onPointerDown={start}
      onPointerMove={move}
      onPointerUp={end}
      onPointerLeave={end}
    >
      <div
        className="preserve-3d absolute inset-0"
        style={{ transform: `rotateY(${yaw}deg)`, transformStyle: 'preserve-3d' }}
      >
        {/* seating floor plane (tilted down the hall) */}
        <div
          className="preserve-3d absolute left-1/2 top-1/2"
          style={{ transform: `rotateX(${pitch}deg)`, transformStyle: 'preserve-3d' }}
        >
          {/* screen at the far end */}
          <div
            className="hall3d-screen"
            style={{ '--szf': `${minHallZ(seats) * CSS_SCALE - 70}px` }}
          >
            SCREEN
          </div>

          {rows.map(([row, rowSeats]) => {
            const rowZ = rowSeats.reduce((sum, s) => sum + posZ(s), 0) / rowSeats.length;
            return (
              <div key={row} className="preserve-3d" style={{ transformStyle: 'preserve-3d' }}>
                <span
                  className="hall3d-label"
                  style={{ '--sx': '-158px', '--sz': `${rowZ * CSS_SCALE}px` }}
                >
                  {row}
                </span>
                {rowSeats.map((s) => {
                  const state = s.state === 'selected' ? 'selected' : s.state;
                  const clickable = state === 'available' || state === 'selected';
                  return (
                    <button
                      key={s.seatId}
                      type="button"
                      title={`${s.label} · ${s.categoryName} · ₹${s.price}`}
                      aria-label={`${s.label} ${s.categoryName} ₹${s.price}`}
                      className={`hall3d-seat hall3d-seat--${state} ${clickable ? 'cursor-pointer' : 'cursor-not-allowed'}`}
                      style={{
                        '--sx': `${posX(s) * CSS_SCALE}px`,
                        '--sz': `${posZ(s) * CSS_SCALE}px`,
                        backgroundColor: colorFor[state] || '#2e4470',
                      }}
                      onClick={() => handleToggle(s.seatId)}
                    />
                  );
                })}
              </div>
            );
          })}

          {/* soft floor glow under the seats */}
          <div className="hall3d-floor" style={{ transform: `translate3d(0, -34px, ${minHallZ(seats) * CSS_SCALE + 60}px) rotateX(-90deg)` }} />
        </div>
      </div>
    </div>
  );
}

class ThreeCanvasBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
  }
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(err) {
    console.warn('[CinemaHall3D] 3D renderer failed, using 2D fallback:', err);
  }
  render() {
    if (this.state.failed) {
      const Fallback = this.props.fallback;
      return <Fallback seats={this.props.seats} onToggle={this.props.onToggle} />;
    }
    return this.props.children;
  }
}

export default function CinemaHall3D({ seats = [], onToggle = () => {}, accent = '#e6c15c' }) {
  const glCanvasRef = useRef(null);
  const [blankDetected, setBlankDetected] = useState(false);
  const [prefer3D, setPrefer3D] = useState(true);

  const MAX_ROWS = 5;
  const MAX_COLS = 10;
  const ROW_OFFSET_X = 0.85;
  const ROW_STEP_Z = 0.5;
  const AISLE_GAP_Z = 0.65;
  const BACK_Z = -1.3;
  const RAKE_Y = 0.22;
  const CURVE_OFFSET = 0.006;

  // Seat bands ordered from the cheapest (front, near the screen) to the
  // most expensive (back, near the camera): Standard → Premium → Recliner → VIP.
  const HALL_BANDS = [
    { type: 'Standard', rows: 2 },
    { type: 'Premium', rows: 1 },
    { type: 'Recliner', rows: 1 },
    { type: 'VIP', rows: 1 },
  ];

  // Only as many seats as fit comfortably in the 3D panel are drawn, but all
  // four seat types are represented: 20 Standard + 10 Premium + 10 Recliner +
  // 10 VIP, laid out cheapest (front, near the screen) → priciest (back).
  // Every seat stays pickable from the full 2D seat map (▦ Map view).
  const { hallSeats } = useMemo(() => {
    // Pick seats by category (independent of how the API orders the list), so
    // the band order is always cheapest in front → priciest at the back.
    const byType = new Map(SEAT_TYPE_ORDER.map((t) => [t, []]));
    for (const s of seats) {
      const t = seatTypeName(s);
      const want = SEAT_TYPE_SLOTS.find((slot) => slot.type === t)?.count || 0;
      if (byType.get(t).length < want) byType.get(t).push(s);
    }
    const picked = SEAT_TYPE_SLOTS.flatMap((slot) => byType.get(slot.type) || []);

    // Hall row z for hall row 0 = the back of the hall (priciest band), walking
    // frontward with extra aisle gaps between bands.
    const bandBackToFront = [...HALL_BANDS].reverse();
    const rowZ = [];
    let z = BACK_Z;
    bandBackToFront.forEach((band, b) => {
      for (let r = 0; r < band.rows; r++) {
        rowZ.push(z);
        z -= ROW_STEP_Z;
      }
      if (b < bandBackToFront.length - 1) z -= AISLE_GAP_Z;
    });

    picked.forEach((s, i) => {
      const col = i % MAX_COLS;
      const bandRow = Math.floor(i / MAX_COLS); // 0 = cheapest band → front
      const hallRow = MAX_ROWS - 1 - bandRow; // reverse so cheap seats sit nearest the screen
      s.position = new THREE.Vector3(
        (col - (MAX_COLS - 1) / 2) * ROW_OFFSET_X,
        0.22 + hallRow * RAKE_Y, // rake: back rows sit higher so all bands stay visible
        rowZ[hallRow] + Math.pow(col - (MAX_COLS - 1) / 2, 2) * CURVE_OFFSET
      );
    });
    return { hallSeats: picked };
  }, [seats]);

  const webglOk = supportsWebGL();

  // Safety net: if the WebGL canvas never draws a single lit pixel, the GPU is
  // silently failing — swap to the CSS-3D hall so 3D booking still works.
  useEffect(() => {
    if (!webglOk || blankDetected) return;
    let cancelled = false;
    let timer = null;
    const sample = () => {
      try {
        const el = glCanvasRef.current;
        if (!el) return;
        const gl = el.getContext('webgl2') || el.getContext('webgl');
        if (!gl) {
          if (!cancelled) setBlankDetected(true);
          return;
        }
        const w = gl.drawingBufferWidth;
        const h = gl.drawingBufferHeight;
        if (!w || !h) {
          // canvas not sized/renderer not ready yet — retry, don't give up
          timer = setTimeout(sample, 1500);
          return;
        }
        const px = new Uint8Array(w * h * 4);
        gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
        let lit = 0;
        let total = 0;
        const cx = w >> 1;
        const cy = h >> 1;
        const r = Math.min(w, h) / 1.5;
        for (let y = Math.max(0, Math.floor(cy - r)); y < Math.min(h, Math.ceil(cy + r)); y += 3) {
          for (let x = Math.max(0, Math.floor(cx - r)); x < Math.min(w, Math.ceil(cx + r)); x += 3) {
            const i = (y * w + x) * 4;
            if (px[i] + px[i + 1] + px[i + 2] > 40) lit++;
            total++;
          }
        }
        if (total > 0 && lit / total < 0.0005 && !cancelled) setBlankDetected(true);
      } catch {
        /* ignore sampling errors */
      }
    };
    timer = setTimeout(sample, 1600);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [webglOk, blankDetected, seats.length]);

  const in3D = prefer3D && !blankDetected;

  return (
    <div className="relative h-[300px] w-full overflow-hidden rounded-2xl sm:h-[380px] md:h-[430px]">
      <button
        type="button"
        onClick={() => setPrefer3D((v) => !v)}
        className={`absolute right-3 top-3 z-20 rounded-lg px-3 py-1.5 text-[11px] font-medium backdrop-blur transition ${
          in3D ? 'bg-midnight-950/70 text-white/70 hover:bg-midnight-950/90' : 'bg-cine-gold/90 text-midnight-950 hover:bg-cine-gold'
        }`}
      >
        {in3D ? '▦ Map view' : '✨ View in 3D'}
      </button>
      {!in3D ? (
        <SeatMap2D seats={seats} onToggle={onToggle} />
      ) : webglOk ? (
        <ThreeCanvasBoundary seats={hallSeats} onToggle={onToggle} fallback={SeatMapCSS3D}>
          <Canvas
            shadows
            flat
            dpr={[1, 2]}
            className="interactive-canvas"
            camera={{ position: [0, 4.2, 6.2], fov: 55 }}
            gl={{ antialias: true, preserveDrawingBuffer: true }}
            onCreated={({ gl }) => {
              glCanvasRef.current = gl.domElement;
              setTimeout(() => {
                console.log('[Hall3D] calls=' + gl.info.render.calls + ' tris=' + gl.info.render.triangles + ' seats=' + hallSeats.length);
              }, 600);
            }}
          >
            <color attach="background" args={['#0a1022']} />
            <fog attach="fog" args={['#0a1022', 12, 26]} />

            {/* bright, warm lighting so every seat is clearly visible */}
            <ambientLight intensity={0.55} />
            <hemisphereLight args={['#b9c2ff', '#181d33', 0.4]} />
            <directionalLight
              castShadow
              position={[6, 9, 5]}
              intensity={2.0}
              shadow-mapSize-width={1024}
              shadow-mapSize-height={1024}
            />
            <directionalLight position={[-6, 5, 4]} intensity={0.8} color="#dce8ff" />
            <spotLight
              position={[0, 4.6, -1.2]}
              angle={0.9}
              penumbra={0.55}
              decay={0}
              intensity={1.8}
              color="#ffe1b8"
            />
            <spotLight
              position={[-4.5, 4.2, -2.8]}
              angle={1.0}
              penumbra={0.7}
              decay={0}
              intensity={1.3}
              color="#ffd9a0"
            />
            <spotLight
              position={[4.5, 4.2, -2.8]}
              angle={1.0}
              penumbra={0.7}
              decay={0}
              intensity={1.3}
              color="#ffd9a0"
            />
            <pointLight position={[0, 1.8, 2.0]} decay={0} intensity={0.45} color="#b7c6ff" />

            <Screen accent={accent} />

            {/* floor raiser */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.85, -2]}>
              <planeGeometry args={[16, 11]} />
              <meshStandardMaterial color="#0b1124" roughness={0.9} metalness={0.1} />
            </mesh>

            {/* seat rows */}
            <group position={[0, 0, 0]}>
              {hallSeats.map((s) => (
                <Seat key={s.seatId} seat={s} accent={accent} onClick={onToggle} />
              ))}
            </group>

            <OrbitControls
              enablePan={false}
              minDistance={2}
              maxDistance={7}
              maxPolarAngle={Math.PI / 2.2}
              minPolarAngle={0.35}
              target={[0, 0.15, -3.2]}
            />
          </Canvas>
        </ThreeCanvasBoundary>
      ) : (
        <SeatMapCSS3D seats={hallSeats} onToggle={onToggle} />
      )}

      {/* Info overlay */}
      <div className="pointer-events-none absolute left-3 top-3 z-10 rounded-lg bg-midnight-950/70 px-3 py-1.5 text-[11px] text-white/60 backdrop-blur">
        {!in3D
          ? `✅ Click a seat to reserve · ${seats.length} seats · hover for price`
          : webglOk
          ? `🖱️ Drag to orbit · Click a seat to pick · ${hallSeats.length} seats shown`
          : `🖱️ Drag to swing the hall · Click a seat to pick · ${hallSeats.length} seats shown`}
      </div>

      {/* Seat-type legend */}
      {in3D && (
        <div className="pointer-events-none absolute bottom-3 left-3 z-10 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg bg-midnight-950/70 px-3 py-1.5 text-[10px] text-white/70 backdrop-blur">
          {SEAT_TYPE_ORDER.map((t) => (
            <span key={t} className="flex items-center gap-1.5">
              <span
                className="inline-block h-2.5 w-2.5 rounded-sm"
                style={{ background: SEAT_TYPE_STYLES[t].color }}
              />
              {t}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}