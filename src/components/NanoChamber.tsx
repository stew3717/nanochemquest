import { useEffect, useRef } from 'react';
import {
  ELEMENTS,
  MOLECULES,
  type ElementSymbol,
  type NanoConfig,
  type PhaseState,
} from '../data/chemistryData';

interface Particle {
  moleculeId: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  vAngle: number;
  baseX: number;
  baseY: number;
  phaseOffset: number;
  radius: number;
}

interface NanoChamberProps {
  config: NanoConfig;
  label?: string;
  playing?: boolean;
  height?: number;
  compact?: boolean;
  showSymbols?: boolean;
  className?: string;
  /** Optional subtle accent tint on border */
  tone?: 'neutral' | 'physical' | 'chemical' | 'error';
}

function getPhaseShort(phase: PhaseState): string {
  switch (phase) {
    case 'solid':
      return '(s) Solid';
    case 'solid-powder':
      return '(s) Powder';
    case 'liquid':
      return '(l) Liquid';
    case 'gas':
      return '(g) Gas';
    case 'aqueous':
      return '(aq) Aqueous';
  }
}

function buildParticles(
  config: NanoConfig,
  width: number,
  height: number,
  compact: boolean
): Particle[] {
  const list: string[] = [];
  for (const sp of config.species) {
    for (let i = 0; i < sp.count; i++) {
      list.push(sp.moleculeId);
    }
  }

  const total = list.length;
  const scale = compact ? 0.78 : 1.0;
  const particles: Particle[] = [];

  if (total === 0) return particles;

  // Deterministic seeded pseudo-random helper so initial frames feel clean and stable
  let seed = total * 97 + config.phase.length * 31 + list[0].charCodeAt(0) * 13;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  if (config.phase === 'solid') {
    const cols = Math.max(1, Math.min(4, Math.ceil(Math.sqrt(total * 1.35))));
    const rows = Math.ceil(total / cols);
    const spacingX = Math.min(48 * scale, (width - 56 * scale) / Math.max(1, cols));
    const spacingY = Math.min(42 * scale, (height * 0.56) / Math.max(1, rows));
    const startX = width / 2 - ((cols - 1) * spacingX) / 2;
    const startY = height - 28 * scale - (rows - 1) * spacingY;

    list.forEach((moleculeId, i) => {
      const tpl = MOLECULES[moleculeId];
      const r = (tpl?.radius || 16) * scale;
      const col = i % cols;
      const row = Math.floor(i / cols);
      const offsetRow = row % 2 === 1 && cols > 1 ? spacingX * 0.14 : 0;
      const bx = startX + col * spacingX + offsetRow;
      const by = startY + row * spacingY;
      particles.push({
        moleculeId,
        x: bx,
        y: by,
        vx: 0,
        vy: 0,
        angle: (rand() - 0.5) * 0.14,
        vAngle: 0,
        baseX: bx,
        baseY: by,
        phaseOffset: rand() * Math.PI * 2,
        radius: r,
      });
    });
  } else if (config.phase === 'solid-powder') {
    // Cluster into spaced mini-piles along the bottom
    list.forEach((moleculeId, i) => {
      const tpl = MOLECULES[moleculeId];
      const r = (tpl?.radius || 16) * scale;
      const frac = total === 1 ? 0.5 : i / (total - 1);
      const bx = width * 0.18 + frac * width * 0.64;
      const by = height - r - 18 * scale - (i % 2) * (compact ? 14 : 20);
      particles.push({
        moleculeId,
        x: bx,
        y: by,
        vx: 0,
        vy: 0,
        angle: (rand() - 0.5) * 1.1,
        vAngle: 0,
        baseX: bx,
        baseY: by,
        phaseOffset: rand() * Math.PI * 2,
        radius: r,
      });
    });
  } else if (config.phase === 'liquid') {
    const liquidTop = height * 0.36;
    const cols = Math.max(2, Math.ceil(Math.sqrt(total * 1.6)));
    const rows = Math.ceil(total / cols);
    const cellW = (width - 56 * scale) / cols;
    const cellH = (height - liquidTop - 32 * scale) / rows;
    list.forEach((moleculeId, i) => {
      const tpl = MOLECULES[moleculeId];
      const r = (tpl?.radius || 16) * scale;
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = 28 * scale + cellW * (col + 0.5) + (rand() - 0.5) * 12;
      const y = liquidTop + 14 * scale + cellH * (row + 0.5) + (rand() - 0.5) * 10;
      const ang = rand() * Math.PI * 2;
      const spd = (0.34 + rand() * 0.25) * scale;
      particles.push({
        moleculeId,
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        angle: (rand() - 0.5) * Math.PI,
        vAngle: (rand() - 0.5) * 0.015,
        baseX: x,
        baseY: y,
        phaseOffset: rand() * Math.PI * 2,
        radius: r,
      });
    });
  } else if (config.phase === 'aqueous') {
    const liquidTop = height * 0.16;
    const cols = Math.max(2, Math.ceil(Math.sqrt(total * 1.5)));
    const rows = Math.ceil(total / cols);
    const cellW = (width - 48 * scale) / cols;
    const cellH = (height - liquidTop - 32 * scale) / rows;
    list.forEach((moleculeId, i) => {
      const tpl = MOLECULES[moleculeId];
      const r = (tpl?.radius || 16) * scale;
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = 24 * scale + cellW * (col + 0.5) + (rand() - 0.5) * 14;
      const y = liquidTop + 14 * scale + cellH * (row + 0.5) + (rand() - 0.5) * 10;
      const ang = rand() * Math.PI * 2;
      const spd = (0.42 + rand() * 0.3) * scale;
      particles.push({
        moleculeId,
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        angle: (rand() - 0.5) * Math.PI,
        vAngle: (rand() - 0.5) * 0.016,
        baseX: x,
        baseY: y,
        phaseOffset: rand() * Math.PI * 2,
        radius: r,
      });
    });
  } else {
    // Gas: fast, full volume
    const cols = Math.max(2, Math.ceil(Math.sqrt(total * 1.6)));
    const rows = Math.ceil(total / cols);
    const cellW = (width - 48 * scale) / cols;
    const cellH = (height - 48 * scale) / rows;
    list.forEach((moleculeId, i) => {
      const tpl = MOLECULES[moleculeId];
      const r = (tpl?.radius || 16) * scale;
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = 24 * scale + cellW * (col + 0.5) + (rand() - 0.5) * 16;
      const y = 24 * scale + cellH * (row + 0.5) + (rand() - 0.5) * 16;
      const ang = rand() * Math.PI * 2;
      const spd = (0.95 + rand() * 0.65) * scale;
      particles.push({
        moleculeId,
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        angle: rand() * Math.PI * 2,
        vAngle: (rand() - 0.5) * 0.025,
        baseX: x,
        baseY: y,
        phaseOffset: rand() * Math.PI * 2,
        radius: r,
      });
    });
  }

  return particles;
}

export function NanoChamber({
  config,
  label,
  playing = true,
  height = 186,
  compact = false,
  showSymbols = true,
  className = '',
  tone = 'neutral',
}: NanoChamberProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = Math.max(180, wrap.clientWidth || 260);
    let particles = buildParticles(config, width, height, compact);
    let rafId = 0;
    let t = 0;

    // Tiny decorative background solvent dots for aqueous medium
    const solventDots =
      config.phase === 'aqueous'
        ? Array.from({ length: 18 }, (_, i) => ({
            x: ((i * 61.7 + 19) % 92) / 100,
            y: 0.2 + ((i * 37.3 + 7) % 74) / 100,
          }))
        : [];

    const resize = () => {
      if (!wrap || !canvas) return;
      width = Math.max(180, wrap.clientWidth || 260);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      particles = buildParticles(config, width, height, compact);
    };

    resize();

    const drawMolecule = (p: Particle, time: number) => {
      const tpl = MOLECULES[p.moleculeId];
      if (!tpl) return;
      const scale = compact ? 0.78 : 1.0;

      ctx.save();
      let drawX = p.x;
      let drawY = p.y;
      if (config.phase === 'solid' || config.phase === 'solid-powder') {
        const amp = prefersReduced || !playing ? 0 : 1.45 * scale;
        drawX += Math.sin(time * 0.14 + p.phaseOffset) * amp;
        drawY += Math.cos(time * 0.17 + p.phaseOffset * 1.3) * amp;
      }

      ctx.translate(drawX, drawY);
      ctx.rotate(p.angle);

      // Draw bonds first
      for (const bond of tpl.bonds) {
        const a = tpl.atoms[bond.a];
        const b = tpl.atoms[bond.b];
        const ax = a.dx * scale;
        const ay = a.dy * scale;
        const bx = b.dx * scale;
        const by = b.dy * scale;
        const dx = bx - ax;
        const dy = by - ay;
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len;
        const ny = dx / len;

        ctx.strokeStyle = '#64748B';
        ctx.lineCap = 'round';
        const order = bond.order || 1;
        ctx.lineWidth = compact ? 2 : 2.6;
        if (order === 1) {
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(bx, by);
          ctx.stroke();
        } else if (order === 2) {
          const off = 2.1 * scale;
          for (const s of [-1, 1]) {
            ctx.beginPath();
            ctx.moveTo(ax + nx * off * s, ay + ny * off * s);
            ctx.lineTo(bx + nx * off * s, by + ny * off * s);
            ctx.stroke();
          }
        } else {
          const off = 3.0 * scale;
          ctx.lineWidth = compact ? 1.5 : 1.9;
          for (const s of [-1, 0, 1]) {
            ctx.beginPath();
            ctx.moveTo(ax + nx * off * s, ay + ny * off * s);
            ctx.lineTo(bx + nx * off * s, by + ny * off * s);
            ctx.stroke();
          }
        }
      }

      // Draw atoms
      for (const atom of tpl.atoms) {
        const style = ELEMENTS[atom.el as ElementSymbol];
        if (!style) continue;
        const ax = atom.dx * scale;
        const ay = atom.dy * scale;
        const r = style.radius * scale;

        // Crisp subtle specular gradient
        const grad = ctx.createRadialGradient(ax - r * 0.3, ay - r * 0.32, r * 0.1, ax, ay, r);
        grad.addColorStop(0, '#FFFFFF');
        grad.addColorStop(0.28, style.color);
        grad.addColorStop(1, style.color);

        ctx.beginPath();
        ctx.arc(ax, ay, r, 0, Math.PI * 2);
        ctx.fillStyle = style.symbol === 'H' ? style.color : grad;
        ctx.fill();
        ctx.lineWidth = compact ? 1.1 : 1.4;
        ctx.strokeStyle = style.stroke;
        ctx.stroke();

        // Charge marker (+ / -) for ions
        if (atom.charge) {
          ctx.save();
          ctx.translate(ax + r * 0.72, ay - r * 0.72);
          ctx.rotate(-p.angle);
          ctx.fillStyle = '#0F172A';
          ctx.font = `700 ${compact ? 9 : 11}px "IBM Plex Mono", monospace`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(atom.charge === '-' ? '−' : '+', 0, 0);
          ctx.restore();
        }

        // Draw element symbol cleanly on larger non-compact spheres
        if (showSymbols && !compact && r >= 8.5) {
          ctx.save();
          ctx.translate(ax, ay);
          ctx.rotate(-p.angle);
          ctx.fillStyle = style.textColor;
          ctx.font = `600 ${r >= 11 ? 8.5 : 7.5}px "IBM Plex Mono", monospace`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(style.symbol, 0, 0.5);
          ctx.restore();
        }
      }

      ctx.restore();
    };

    const drawBackdrop = () => {
      // Base lab glass fill
      ctx.fillStyle = '#FBFCFD';
      ctx.fillRect(0, 0, width, height);

      // Subtle grid dot matrix (lab notebook feel)
      ctx.fillStyle = 'rgba(100, 116, 139, 0.14)';
      const step = 20;
      for (let gx = step; gx < width; gx += step) {
        for (let gy = step; gy < height; gy += step) {
          ctx.fillRect(gx, gy, 1.2, 1.2);
        }
      }

      if (config.phase === 'liquid') {
        const yTop = height * 0.34;
        ctx.fillStyle = 'rgba(14, 116, 144, 0.08)';
        ctx.fillRect(0, yTop, width, height - yTop);
        ctx.strokeStyle = 'rgba(14, 116, 144, 0.28)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(0, yTop);
        ctx.bezierCurveTo(width * 0.3, yTop + 3, width * 0.7, yTop - 3, width, yTop);
        ctx.stroke();
      } else if (config.phase === 'aqueous') {
        const yTop = height * 0.14;
        ctx.fillStyle = 'rgba(2, 132, 199, 0.09)';
        ctx.fillRect(0, yTop, width, height - yTop);
        ctx.strokeStyle = 'rgba(2, 132, 199, 0.28)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(0, yTop);
        ctx.lineTo(width, yTop);
        ctx.stroke();

        // Faint background solvent molecules
        ctx.fillStyle = 'rgba(14, 116, 144, 0.16)';
        for (const d of solventDots) {
          ctx.beginPath();
          ctx.arc(d.x * width, d.y * height, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    const stepPhysics = () => {
      if (config.phase === 'solid' || config.phase === 'solid-powder') return;

      const pad = 10;
      const topBound =
        config.phase === 'liquid' ? height * 0.37 : config.phase === 'aqueous' ? height * 0.17 : pad;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.angle += p.vAngle;

        if (p.x - p.radius < pad) {
          p.x = pad + p.radius;
          p.vx = Math.abs(p.vx);
        } else if (p.x + p.radius > width - pad) {
          p.x = width - pad - p.radius;
          p.vx = -Math.abs(p.vx);
        }

        if (p.y - p.radius < topBound) {
          p.y = topBound + p.radius;
          p.vy = Math.abs(p.vy);
        } else if (p.y + p.radius > height - pad) {
          p.y = height - pad - p.radius;
          p.vy = -Math.abs(p.vy);
        }
      }

      // Soft elastic separation so molecules never pile on top of each other
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i];
          const b = particles[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy);
          const minDist = a.radius + b.radius + (compact ? 2 : 4);
          if (dist > 0.01 && dist < minDist) {
            const nx = dx / dist;
            const ny = dy / dist;
            const overlap = (minDist - dist) * 0.5;
            a.x -= nx * overlap;
            a.y -= ny * overlap;
            b.x += nx * overlap;
            b.y += ny * overlap;

            const dvx = b.vx - a.vx;
            const dvy = b.vy - a.vy;
            const vn = dvx * nx + dvy * ny;
            if (vn < 0) {
              a.vx += vn * nx;
              a.vy += vn * ny;
              b.vx -= vn * nx;
              b.vy -= vn * ny;
            }
          }
        }
      }
    };

    const renderFrame = () => {
      drawBackdrop();
      for (const p of particles) {
        drawMolecule(p, t);
      }
    };

    const loop = () => {
      if (playing && !prefersReduced) {
        t += 1;
        stepPhysics();
      }
      renderFrame();
      rafId = requestAnimationFrame(loop);
    };

    renderFrame();
    if (playing && !prefersReduced) {
      rafId = requestAnimationFrame(loop);
    }

    const observer = new ResizeObserver(() => {
      resize();
      renderFrame();
    });
    observer.observe(wrap);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [config, height, compact, playing, showSymbols]);

  const borderClass =
    tone === 'physical'
      ? 'border-[#0E7490]/35'
      : tone === 'chemical'
      ? 'border-[#C2410C]/35'
      : tone === 'error'
      ? 'border-[#B91C1C]/45'
      : 'border-[#DDE3EA]';

  return (
    <div className={`flex flex-col ${className}`}>
      {(label || config.phase) && (
        <div className="flex items-center justify-between gap-2 mb-1.5 text-xs">
          <span className="font-medium text-[#111827] truncate">{label || ''}</span>
          <span className="font-mono text-[11px] text-[#64748B] whitespace-nowrap shrink-0">
            {getPhaseShort(config.phase)}
          </span>
        </div>
      )}
      <div
        ref={wrapRef}
        className={`relative w-full overflow-hidden rounded-lg border ${borderClass} bg-[#FBFCFD]`}
        style={{ height }}
      >
        <canvas ref={canvasRef} className="block w-full h-full" />
      </div>
      {config.caption && !compact && (
        <p className="mt-1.5 text-xs text-[#64748B] leading-snug">{config.caption}</p>
      )}
    </div>
  );
}
