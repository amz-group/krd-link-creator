import React, { useEffect, useRef } from 'react';

interface NetworkNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  kind: 'midnight' | 'electric' | 'gold';
  phase: number;
  twinkleSpeed: number;
}

interface DataPulse {
  fromIdx: number;
  toIdx: number;
  progress: number;
  speed: number;
  color: 'electric' | 'gold';
}

interface SparkleGlint {
  x: number;
  y: number;
  size: number;
  phase: number;
  speed: number;
  color: 'electric' | 'gold';
}

function drawFourPointSparkle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  alpha: number,
  strokeColor: string
) {
  if (alpha <= 0.04 || size <= 1) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = strokeColor;

  const inner = size * 0.22;
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.quadraticCurveTo(inner * 0.4, -inner * 0.4, size, 0);
  ctx.quadraticCurveTo(inner * 0.4, inner * 0.4, 0, size);
  ctx.quadraticCurveTo(-inner * 0.4, inner * 0.4, -size, 0);
  ctx.quadraticCurveTo(-inner * 0.4, -inner * 0.4, 0, -size);
  ctx.closePath();
  ctx.fill();

  // Crisp bright white center pinpoint
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(1, size * 0.16), 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.restore();
}

export const AmbientBackdrop: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let rafId = 0;

    const mouse = { x: -9999, y: -9999, active: false };
    let nodes: NetworkNode[] = [];
    let pulses: DataPulse[] = [];
    let glints: SparkleGlint[] = [];

    const buildNetwork = () => {
      const area = width * height;
      const count = Math.max(38, Math.min(82, Math.floor(area / 20000)));
      nodes = Array.from({ length: count }, (_, idx) => {
        const roll = idx % 8;
        const kind: NetworkNode['kind'] =
          roll === 0 || roll === 4
            ? 'gold'
            : roll % 2 === 1
              ? 'electric'
              : 'midnight';
        const speedBase = kind === 'gold' ? 0.2 : 0.3;
        const angle = Math.random() * Math.PI * 2;
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          vx: Math.cos(angle) * (speedBase + Math.random() * 0.25),
          vy: Math.sin(angle) * (speedBase + Math.random() * 0.25),
          radius: kind === 'gold' ? 3.8 : kind === 'electric' ? 3.1 : 2.5,
          kind,
          phase: Math.random() * Math.PI * 2,
          twinkleSpeed: 0.03 + Math.random() * 0.035,
        };
      });

      const glintCount = Math.max(14, Math.min(30, Math.floor(area / 55000)));
      glints = Array.from({ length: glintCount }, (_, idx) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        size: 5 + Math.random() * 6,
        phase: Math.random() * Math.PI * 2,
        speed: 0.025 + Math.random() * 0.03,
        color: idx % 2 === 0 ? 'gold' : 'electric',
      }));

      pulses = [];
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildNetwork();
    };

    const onMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;
    };

    const onMouseLeave = () => {
      mouse.active = false;
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('mouseleave', onMouseLeave);

    const maxLinkDist = 195;
    const maxLinkDistSq = maxLinkDist * maxLinkDist;
    const mouseLinkDist = 215;
    const mouseLinkDistSq = mouseLinkDist * mouseLinkDist;

    let frameTick = 0;

    const renderFrame = (animate: boolean) => {
      frameTick += 1;
      ctx.clearRect(0, 0, width, height);

      if (animate) {
        for (let i = 0; i < nodes.length; i += 1) {
          const n = nodes[i];
          n.x += n.vx;
          n.y += n.vy;
          n.phase += n.twinkleSpeed;

          if (n.x < -24) n.x = width + 24;
          else if (n.x > width + 24) n.x = -24;

          if (n.y < -24) n.y = height + 24;
          else if (n.y > height + 24) n.y = -24;
        }
        for (let i = 0; i < glints.length; i += 1) {
          glints[i].phase += glints[i].speed;
        }
      }

      // 1. Draw bold, luminous interconnected internet network lines
      const activePairs: Array<[number, number]> = [];
      for (let i = 0; i < nodes.length; i += 1) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j += 1) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const distSq = dx * dx + dy * dy;

          if (distSq < maxLinkDistSq) {
            const dist = Math.sqrt(distSq);
            const strength = 1 - dist / maxLinkDist;
            const isGoldLink = a.kind === 'gold' || b.kind === 'gold';
            const isElectricLink =
              a.kind === 'electric' || b.kind === 'electric';

            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.lineWidth = isGoldLink ? 1.55 : isElectricLink ? 1.3 : 1.1;
            ctx.strokeStyle = isGoldLink
              ? `rgba(212, 158, 18, ${(strength * 0.62).toFixed(3)})`
              : isElectricLink
                ? `rgba(29, 78, 216, ${(strength * 0.56).toFixed(3)})`
                : `rgba(10, 17, 40, ${(strength * 0.42).toFixed(3)})`;
            ctx.stroke();

            if (strength > 0.2 && activePairs.length < 72) {
              activePairs.push([i, j]);
            }
          }
        }

        // Bold interactive glow links to cursor
        if (mouse.active) {
          const mdx = a.x - mouse.x;
          const mdy = a.y - mouse.y;
          const mDistSq = mdx * mdx + mdy * mdy;
          if (mDistSq < mouseLinkDistSq) {
            const mStrength = 1 - Math.sqrt(mDistSq) / mouseLinkDist;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.lineWidth = 1.5;
            ctx.strokeStyle =
              a.kind === 'gold'
                ? `rgba(234, 179, 8, ${(mStrength * 0.68).toFixed(3)})`
                : `rgba(37, 99, 235, ${(mStrength * 0.64).toFixed(3)})`;
            ctx.stroke();
          }
        }
      }

      // 2. Spawn & animate glowing comet-tail internet data packets
      if (animate) {
        if (
          activePairs.length > 0 &&
          pulses.length < 26 &&
          frameTick % 7 === 0
        ) {
          const pair =
            activePairs[Math.floor(Math.random() * activePairs.length)];
          const reverse = Math.random() > 0.5;
          pulses.push({
            fromIdx: reverse ? pair[1] : pair[0],
            toIdx: reverse ? pair[0] : pair[1],
            progress: 0,
            speed: 0.016 + Math.random() * 0.018,
            color: Math.random() > 0.38 ? 'electric' : 'gold',
          });
        }

        const nextPulses: DataPulse[] = [];
        for (let i = 0; i < pulses.length; i += 1) {
          const p = pulses[i];
          const from = nodes[p.fromIdx];
          const to = nodes[p.toIdx];
          if (!from || !to) continue;

          const dx = to.x - from.x;
          const dy = to.y - from.y;
          if (dx * dx + dy * dy > maxLinkDistSq * 1.3) continue;

          p.progress += p.speed;
          if (p.progress >= 1) continue;

          const px = from.x + dx * p.progress;
          const py = from.y + dy * p.progress;
          const tailProgress = Math.max(0, p.progress - 0.14);
          const tx = from.x + dx * tailProgress;
          const ty = from.y + dy * tailProgress;

          // Luminous comet tail
          const grad = ctx.createLinearGradient(tx, ty, px, py);
          if (p.color === 'gold') {
            grad.addColorStop(0, 'rgba(234, 179, 8, 0)');
            grad.addColorStop(1, 'rgba(234, 179, 8, 0.92)');
          } else {
            grad.addColorStop(0, 'rgba(37, 99, 235, 0)');
            grad.addColorStop(1, 'rgba(37, 99, 235, 0.92)');
          }
          ctx.beginPath();
          ctx.moveTo(tx, ty);
          ctx.lineTo(px, py);
          ctx.lineWidth = 2.6;
          ctx.lineCap = 'round';
          ctx.strokeStyle = grad;
          ctx.stroke();

          // Outer glow halo
          ctx.beginPath();
          ctx.arc(px, py, 7.5, 0, Math.PI * 2);
          ctx.fillStyle =
            p.color === 'gold'
              ? 'rgba(250, 204, 21, 0.34)'
              : 'rgba(59, 130, 246, 0.34)';
          ctx.fill();

          // Bright sparkling core
          ctx.beginPath();
          ctx.arc(px, py, 2.8, 0, Math.PI * 2);
          ctx.fillStyle = p.color === 'gold' ? '#EAB308' : '#2563EB';
          ctx.fill();

          ctx.beginPath();
          ctx.arc(px, py, 1.3, 0, Math.PI * 2);
          ctx.fillStyle = '#FFFFFF';
          ctx.fill();

          nextPulses.push(p);
        }
        pulses = nextPulses;
      }

      // 3. Draw sparkling network nodes with glowing halos & diamond star glints
      for (let i = 0; i < nodes.length; i += 1) {
        const n = nodes[i];
        const shimmer = 0.5 + 0.5 * Math.sin(n.phase);

        if (n.kind === 'gold') {
          // Expanding gold signal wave ring
          ctx.beginPath();
          ctx.arc(n.x, n.y, n.radius + 4 + shimmer * 6, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(217, 155, 16, ${(0.52 - shimmer * 0.34).toFixed(3)})`;
          ctx.lineWidth = 1.25;
          ctx.stroke();

          // Soft radiant gold aura
          const aura = ctx.createRadialGradient(
            n.x,
            n.y,
            1,
            n.x,
            n.y,
            n.radius * 3.8
          );
          aura.addColorStop(0, 'rgba(250, 204, 21, 0.65)');
          aura.addColorStop(1, 'rgba(250, 204, 21, 0)');
          ctx.beginPath();
          ctx.arc(n.x, n.y, n.radius * 3.8, 0, Math.PI * 2);
          ctx.fillStyle = aura;
          ctx.fill();

          // Gold node body + crisp white highlight
          ctx.beginPath();
          ctx.arc(n.x, n.y, n.radius, 0, Math.PI * 2);
          ctx.fillStyle = '#D4AF37';
          ctx.fill();

          // Twinkling 4-point gold sparkle star
          drawFourPointSparkle(
            ctx,
            n.x,
            n.y,
            6.5 + shimmer * 5.5,
            0.38 + shimmer * 0.58,
            '#EAB308'
          );
        } else if (n.kind === 'electric') {
          // Radiant electric blue glow aura
          const aura = ctx.createRadialGradient(
            n.x,
            n.y,
            1,
            n.x,
            n.y,
            n.radius * 3.6
          );
          aura.addColorStop(0, 'rgba(37, 99, 235, 0.5)');
          aura.addColorStop(1, 'rgba(37, 99, 235, 0)');
          ctx.beginPath();
          ctx.arc(n.x, n.y, n.radius * 3.6, 0, Math.PI * 2);
          ctx.fillStyle = aura;
          ctx.fill();

          ctx.beginPath();
          ctx.arc(n.x, n.y, n.radius, 0, Math.PI * 2);
          ctx.fillStyle = '#2563EB';
          ctx.fill();

          ctx.beginPath();
          ctx.arc(n.x, n.y, 1.25, 0, Math.PI * 2);
          ctx.fillStyle = '#FFFFFF';
          ctx.fill();

          if (shimmer > 0.62) {
            drawFourPointSparkle(
              ctx,
              n.x,
              n.y,
              4.5 + shimmer * 4,
              (shimmer - 0.55) * 1.4,
              '#3B82F6'
            );
          }
        } else {
          ctx.beginPath();
          ctx.arc(n.x, n.y, n.radius + 2.2, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(10, 17, 40, 0.16)';
          ctx.fill();

          ctx.beginPath();
          ctx.arc(n.x, n.y, n.radius, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(10, 17, 40, 0.82)';
          ctx.fill();
        }
      }

      // 4. Twinkling ambient diamond sparkles across the network
      for (let i = 0; i < glints.length; i += 1) {
        const g = glints[i];
        const intensity = Math.pow(0.5 + 0.5 * Math.sin(g.phase), 3);
        if (intensity > 0.15) {
          drawFourPointSparkle(
            ctx,
            g.x,
            g.y,
            g.size * (0.55 + intensity * 0.65),
            intensity * 0.85,
            g.color === 'gold' ? '#EAB308' : '#2563EB'
          );
        }
      }
    };

    if (prefersReducedMotion) {
      renderFrame(false);
    } else {
      const loop = () => {
        if (!document.hidden) {
          renderFrame(true);
        }
        rafId = window.requestAnimationFrame(loop);
      };
      rafId = window.requestAnimationFrame(loop);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseleave', onMouseLeave);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none fixed inset-0 overflow-hidden z-0"
      style={{
        background:
          'linear-gradient(145deg, #EEF3FB 0%, #E6EEF9 50%, #EDF2FA 100%)',
      }}
    >
      {/* Rich Midnight / Electric Blue & Gold atmospheric glows */}
      <div
        className="absolute -top-44 -right-36 w-[640px] h-[640px] rounded-full opacity-70"
        style={{
          background:
            'radial-gradient(circle, rgba(37, 99, 235, 0.2) 0%, rgba(37, 99, 235, 0) 68%)',
        }}
      />
      <div
        className="absolute -bottom-48 -left-32 w-[600px] h-[600px] rounded-full opacity-65"
        style={{
          background:
            'radial-gradient(circle, rgba(234, 179, 8, 0.19) 0%, rgba(234, 179, 8, 0) 68%)',
        }}
      />
      <div
        className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[540px] h-[420px] rounded-full opacity-45"
        style={{
          background:
            'radial-gradient(ellipse, rgba(10, 17, 40, 0.08) 0%, rgba(10, 17, 40, 0) 70%)',
        }}
      />

      {/* Live Bold & Sparkling Interconnected Internet Network Canvas */}
      <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  );
};
