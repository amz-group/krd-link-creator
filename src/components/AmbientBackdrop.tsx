import React from 'react';
import {
  AtSign,
  Bookmark,
  Compass,
  ExternalLink,
  Globe,
  Hash,
  Link2,
  MousePointerClick,
  QrCode,
  Send,
  Share2,
  Wifi,
} from 'lucide-react';

interface RainParticle {
  id: number;
  icon: React.FC<{
    className?: string;
    strokeWidth?: number;
    style?: React.CSSProperties;
  }>;
  leftPercent: number;
  size: number;
  durationSec: number;
  delaySec: number;
  opacity: number;
  swayPx: number;
  rotStart: number;
  rotMid: number;
  rotEnd: number;
  tone: 'espresso' | 'roast' | 'caramel' | 'mocha';
  framed: boolean;
}

const TONE_CLASS: Record<RainParticle['tone'], string> = {
  espresso: 'text-[#23140C]',
  roast: 'text-[#3D2214]',
  caramel: 'text-[#7C4722]',
  mocha: 'text-[#52301D]',
};

const FRAME_CLASS: Record<RainParticle['tone'], string> = {
  espresso: 'bg-[#FFFDF9]/85 border-[#B5987E] shadow-[0_4px_14px_rgba(35,20,12,0.12)]',
  roast: 'bg-[#F8EFE5]/88 border-[#C4A68B] shadow-[0_4px_14px_rgba(61,34,20,0.11)]',
  caramel: 'bg-[#FCF4EA]/88 border-[#CDA67F] shadow-[0_4px_14px_rgba(124,71,34,0.12)]',
  mocha: 'bg-[#F5E9DC]/85 border-[#BE9F84] shadow-[0_4px_14px_rgba(82,48,29,0.11)]',
};

const PARTICLES: RainParticle[] = [
  { id: 1, icon: Link2, leftPercent: 3, size: 22, durationSec: 16, delaySec: -2, opacity: 0.68, swayPx: 14, rotStart: -12, rotMid: 8, rotEnd: 22, tone: 'espresso', framed: true },
  { id: 2, icon: Globe, leftPercent: 8, size: 28, durationSec: 21, delaySec: -14, opacity: 0.52, swayPx: -18, rotStart: 10, rotMid: -6, rotEnd: -18, tone: 'caramel', framed: false },
  { id: 3, icon: QrCode, leftPercent: 13, size: 20, durationSec: 18, delaySec: -7, opacity: 0.64, swayPx: 12, rotStart: -6, rotMid: 10, rotEnd: 16, tone: 'roast', framed: true },
  { id: 4, icon: AtSign, leftPercent: 18, size: 23, durationSec: 23, delaySec: -19, opacity: 0.46, swayPx: -14, rotStart: 14, rotMid: 0, rotEnd: -12, tone: 'mocha', framed: false },
  { id: 5, icon: Share2, leftPercent: 23, size: 22, durationSec: 15, delaySec: -5, opacity: 0.65, swayPx: 16, rotStart: -15, rotMid: 6, rotEnd: 18, tone: 'caramel', framed: true },
  { id: 6, icon: ExternalLink, leftPercent: 28, size: 21, durationSec: 20, delaySec: -11, opacity: 0.48, swayPx: -12, rotStart: 8, rotMid: -10, rotEnd: -20, tone: 'espresso', framed: false },
  { id: 7, icon: Link2, leftPercent: 33, size: 29, durationSec: 24, delaySec: -21, opacity: 0.5, swayPx: 18, rotStart: -20, rotMid: 4, rotEnd: 15, tone: 'roast', framed: false },
  { id: 8, icon: Compass, leftPercent: 38, size: 21, durationSec: 17, delaySec: -9, opacity: 0.64, swayPx: -15, rotStart: 6, rotMid: -12, rotEnd: -22, tone: 'mocha', framed: true },
  { id: 9, icon: Globe, leftPercent: 43, size: 22, durationSec: 19, delaySec: -3, opacity: 0.66, swayPx: 14, rotStart: -8, rotMid: 12, rotEnd: 24, tone: 'espresso', framed: true },
  { id: 10, icon: Wifi, leftPercent: 48, size: 22, durationSec: 22, delaySec: -16, opacity: 0.46, swayPx: -16, rotStart: 12, rotMid: -4, rotEnd: -16, tone: 'caramel', framed: false },
  { id: 11, icon: Send, leftPercent: 53, size: 21, durationSec: 16, delaySec: -12, opacity: 0.65, swayPx: 15, rotStart: -14, rotMid: 8, rotEnd: 19, tone: 'roast', framed: true },
  { id: 12, icon: Hash, leftPercent: 58, size: 21, durationSec: 25, delaySec: -6, opacity: 0.44, swayPx: -12, rotStart: 9, rotMid: -8, rotEnd: -18, tone: 'mocha', framed: false },
  { id: 13, icon: Link2, leftPercent: 63, size: 24, durationSec: 18, delaySec: -15, opacity: 0.68, swayPx: 18, rotStart: -10, rotMid: 10, rotEnd: 20, tone: 'caramel', framed: true },
  { id: 14, icon: MousePointerClick, leftPercent: 68, size: 22, durationSec: 21, delaySec: -1, opacity: 0.5, swayPx: -14, rotStart: 12, rotMid: -6, rotEnd: -15, tone: 'espresso', framed: false },
  { id: 15, icon: Globe, leftPercent: 73, size: 28, durationSec: 23, delaySec: -18, opacity: 0.52, swayPx: 16, rotStart: -16, rotMid: 5, rotEnd: 16, tone: 'roast', framed: false },
  { id: 16, icon: Bookmark, leftPercent: 78, size: 20, durationSec: 17, delaySec: -8, opacity: 0.64, swayPx: -15, rotStart: 8, rotMid: -10, rotEnd: -20, tone: 'espresso', framed: true },
  { id: 17, icon: QrCode, leftPercent: 83, size: 22, durationSec: 19, delaySec: -13, opacity: 0.66, swayPx: 14, rotStart: -12, rotMid: 6, rotEnd: 18, tone: 'caramel', framed: true },
  { id: 18, icon: Share2, leftPercent: 88, size: 23, durationSec: 22, delaySec: -4, opacity: 0.5, swayPx: -16, rotStart: 10, rotMid: -8, rotEnd: -18, tone: 'mocha', framed: false },
  { id: 19, icon: Link2, leftPercent: 93, size: 22, durationSec: 15, delaySec: -10, opacity: 0.68, swayPx: 12, rotStart: -14, rotMid: 8, rotEnd: 20, tone: 'espresso', framed: true },
  { id: 20, icon: ExternalLink, leftPercent: 97, size: 21, durationSec: 21, delaySec: -20, opacity: 0.48, swayPx: -10, rotStart: 6, rotMid: -12, rotEnd: -22, tone: 'roast', framed: false },
  { id: 21, icon: AtSign, leftPercent: 11, size: 19, durationSec: 26, delaySec: -23, opacity: 0.42, swayPx: 10, rotStart: -8, rotMid: 10, rotEnd: 18, tone: 'mocha', framed: false },
  { id: 22, icon: Globe, leftPercent: 46, size: 20, durationSec: 27, delaySec: -17, opacity: 0.45, swayPx: -12, rotStart: 14, rotMid: -6, rotEnd: -16, tone: 'caramel', framed: false },
  { id: 23, icon: Send, leftPercent: 75, size: 19, durationSec: 24, delaySec: -9, opacity: 0.45, swayPx: 12, rotStart: -10, rotMid: 8, rotEnd: 16, tone: 'espresso', framed: false },
  { id: 24, icon: Link2, leftPercent: 26, size: 21, durationSec: 25, delaySec: -22, opacity: 0.46, swayPx: -10, rotStart: 10, rotMid: -8, rotEnd: -18, tone: 'roast', framed: false },
  { id: 25, icon: Globe, leftPercent: 60, size: 24, durationSec: 20, delaySec: -5, opacity: 0.54, swayPx: 14, rotStart: -10, rotMid: 6, rotEnd: 16, tone: 'espresso', framed: false },
  { id: 26, icon: QrCode, leftPercent: 85, size: 20, durationSec: 17, delaySec: -1, opacity: 0.62, swayPx: -12, rotStart: 8, rotMid: -8, rotEnd: -16, tone: 'roast', framed: true },
];

export const AmbientBackdrop: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none fixed inset-0 overflow-hidden z-0"
      style={{
        background:
          'linear-gradient(150deg, #FBF6F0 0%, #F4E8DC 46%, #EADAC8 100%)',
      }}
    >
      {/* Subtle roasted-coffee radial light washes */}
      <div
        className="ambient-coffee-glow absolute -top-32 -left-24 w-[520px] h-[520px] rounded-full opacity-75"
        style={{
          background:
            'radial-gradient(circle, rgba(194, 142, 92, 0.24) 0%, rgba(194, 142, 92, 0) 70%)',
        }}
      />
      <div
        className="ambient-coffee-glow absolute -bottom-36 -right-24 w-[580px] h-[580px] rounded-full opacity-80"
        style={{
          animationDelay: '-9s',
          background:
            'radial-gradient(circle, rgba(92, 58, 40, 0.2) 0%, rgba(92, 58, 40, 0) 70%)',
        }}
      />
      <div
        className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[640px] h-[420px] rounded-full opacity-50"
        style={{
          background:
            'radial-gradient(ellipse, rgba(255, 253, 249, 0.72) 0%, rgba(255, 253, 249, 0) 72%)',
        }}
      />

      {/* Architectural dot texture in espresso ink */}
      <div
        className="absolute inset-0 opacity-70"
        style={{
          backgroundImage:
            'radial-gradient(rgba(59, 35, 22, 0.1) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />

      {/* Rich espresso/coffee falling rain of link, web, QR, and share icons */}
      {PARTICLES.map((p) => {
        const Icon = p.icon;
        const customVars = {
          left: `${p.leftPercent}%`,
          top: 0,
          animationDuration: `${p.durationSec}s`,
          animationDelay: `${p.delaySec}s`,
          '--icon-opacity': String(p.opacity),
          '--sway-x': `${p.swayPx}px`,
          '--rot-start': `${p.rotStart}deg`,
          '--rot-mid': `${p.rotMid}deg`,
          '--rot-end': `${p.rotEnd}deg`,
        } as React.CSSProperties;

        return (
          <div
            key={p.id}
            style={customVars}
            className="ambient-icon-drop absolute"
          >
            {p.framed ? (
              <div
                className={`p-2.5 rounded-xl border ${FRAME_CLASS[p.tone]}`}
              >
                <Icon
                  className={TONE_CLASS[p.tone]}
                  strokeWidth={2.15}
                  style={{ width: p.size, height: p.size }}
                />
              </div>
            ) : (
              <Icon
                className={TONE_CLASS[p.tone]}
                strokeWidth={2.05}
                style={{ width: p.size, height: p.size }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
};
