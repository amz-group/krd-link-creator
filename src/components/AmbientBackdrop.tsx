import React from 'react';
import {
  AtSign,
  Compass,
  ExternalLink,
  Globe,
  Link2,
  QrCode,
  Send,
  Share2,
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
}

const PARTICLES: RainParticle[] = [
  { id: 1, icon: Link2, leftPercent: 6, size: 22, durationSec: 28, delaySec: -4, opacity: 0.11, swayPx: 14, rotStart: -10, rotMid: 6, rotEnd: 16 },
  { id: 2, icon: Globe, leftPercent: 18, size: 26, durationSec: 34, delaySec: -19, opacity: 0.09, swayPx: -16, rotStart: 8, rotMid: -5, rotEnd: -14 },
  { id: 3, icon: QrCode, leftPercent: 31, size: 20, durationSec: 30, delaySec: -11, opacity: 0.1, swayPx: 12, rotStart: -6, rotMid: 8, rotEnd: 12 },
  { id: 4, icon: AtSign, leftPercent: 44, size: 22, durationSec: 36, delaySec: -25, opacity: 0.09, swayPx: -14, rotStart: 10, rotMid: -4, rotEnd: -12 },
  { id: 5, icon: Share2, leftPercent: 57, size: 21, durationSec: 27, delaySec: -7, opacity: 0.11, swayPx: 15, rotStart: -12, rotMid: 5, rotEnd: 14 },
  { id: 6, icon: ExternalLink, leftPercent: 69, size: 20, durationSec: 32, delaySec: -16, opacity: 0.09, swayPx: -12, rotStart: 6, rotMid: -8, rotEnd: -16 },
  { id: 7, icon: Compass, leftPercent: 81, size: 24, durationSec: 35, delaySec: -22, opacity: 0.1, swayPx: 14, rotStart: -8, rotMid: 6, rotEnd: 15 },
  { id: 8, icon: Send, leftPercent: 92, size: 20, durationSec: 29, delaySec: -9, opacity: 0.11, swayPx: -12, rotStart: 8, rotMid: -6, rotEnd: -14 },
  { id: 9, icon: Link2, leftPercent: 24, size: 24, durationSec: 38, delaySec: -31, opacity: 0.08, swayPx: 10, rotStart: -14, rotMid: 4, rotEnd: 12 },
  { id: 10, icon: Globe, leftPercent: 74, size: 22, durationSec: 33, delaySec: -14, opacity: 0.09, swayPx: -10, rotStart: 12, rotMid: -4, rotEnd: -12 },
];

export const AmbientBackdrop: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none fixed inset-0 overflow-hidden z-0 bg-[#F6F4F0]"
    >
      {/* Serene, ultra-soft warm espresso & silk-gold ambient glows */}
      <div
        className="ambient-coffee-glow absolute -top-40 -left-32 w-[620px] h-[620px] rounded-full opacity-55"
        style={{
          background:
            'radial-gradient(circle, rgba(206, 162, 114, 0.16) 0%, rgba(206, 162, 114, 0) 68%)',
        }}
      />
      <div
        className="ambient-coffee-glow absolute -bottom-44 -right-32 w-[640px] h-[640px] rounded-full opacity-55"
        style={{
          animationDelay: '-12s',
          background:
            'radial-gradient(circle, rgba(112, 74, 48, 0.12) 0%, rgba(112, 74, 48, 0) 68%)',
        }}
      />

      {/* Calm, understated drifting link & web silhouettes */}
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
            className="ambient-icon-drop absolute text-[#5B402D]"
          >
            <Icon
              strokeWidth={1.6}
              style={{ width: p.size, height: p.size }}
            />
          </div>
        );
      })}
    </div>
  );
};
