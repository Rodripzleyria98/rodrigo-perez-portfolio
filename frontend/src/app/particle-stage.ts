import { Component, DestroyRef, ElementRef, afterNextRender, inject, signal, viewChild } from '@angular/core';

type Point = [number, number, number];

interface Particle {
  x: number; y: number; vx: number; vy: number;
  target: Point; color: number; size: number; phase: number;
}

const COUNT = 1500;
const COLORS = ['#70e0d4', '#b59af5', '#71d7a0', '#edf2f5'];
const FORMS = ['Terminal', 'Corazón', 'Órbitas', 'Espiral', 'Código'];
const TAU = Math.PI * 2;

/** Puntos de cada forma, en coordenadas de -1 a 1. La forma 0 es el marco alrededor de la terminal. */
function shapePoint(form: number, i: number): Point {
  const t = Math.random();
  const jitter = () => (Math.random() - 0.5) * 0.05;

  if (form === 1) {
    const a = t * TAU;
    const scale = [1, 0.68, 0.34][i % 3] / 17;
    const x = 16 * Math.sin(a) ** 3;
    const y = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a));
    return [x * scale + jitter(), y * scale + jitter(), jitter() * 3];
  }
  if (form === 2) {
    const a = t * TAU;
    const tilt = ((i % 3) * Math.PI) / 3;
    const x = Math.cos(a) * 0.9;
    const y = Math.sin(a) * 0.32;
    return [
      x * Math.cos(tilt) - y * Math.sin(tilt) + jitter(),
      x * Math.sin(tilt) + y * Math.cos(tilt) + jitter(),
      Math.sin(a) * 0.75 + jitter(),
    ];
  }
  if (form === 3) {
    const a = t * TAU * 6 + (i % 2) * Math.PI;
    const radius = 0.18 + (1 - t) * 0.68;
    return [Math.cos(a) * radius + jitter(), t * 1.9 - 0.95 + jitter(), Math.sin(a) * radius + jitter()];
  }
  if (form === 4) {
    // Segmentos que dibujan </>
    const lines = [
      [-0.45, -0.5, -0.95, 0], [-0.95, 0, -0.45, 0.5],
      [0.18, -0.65, -0.18, 0.65],
      [0.45, -0.5, 0.95, 0], [0.95, 0, 0.45, 0.5],
    ];
    const [x1, y1, x2, y2] = lines[i % lines.length];
    return [x1 + (x2 - x1) * t + jitter(), y1 + (y2 - y1) * t + jitter(), jitter() * 4];
  }
  const side = i % 4;
  const along = t * 2 - 1;
  const spread = 1 + Math.random() ** 3 * 0.14;
  return side < 2
    ? [along * spread, (side ? 1 : -1) * spread, 0]
    : [(side === 2 ? 1 : -1) * spread, along * spread, 0];
}

@Component({
  selector: 'app-particle-stage',
  template: `
    <div #stage class="stage" [class.evolved]="form() !== 0"
         (pointermove)="onPointer($event)" (pointerleave)="onLeave()">
      <div class="content" [attr.inert]="form() !== 0 ? '' : null"><ng-content /></div>
      <canvas #canvas aria-hidden="true"></canvas>
    </div>
    <div class="controls">
      <button type="button" (click)="evolve()">Evolucionar <span aria-hidden="true">✦</span></button>
      <small aria-live="polite">{{ form() + 1 }}/{{ total }} · {{ names[form()] }}</small>
    </div>
  `,
  styles: `
    :host { display: block; min-width: 0; }
    .stage { position: relative; min-height: 400px; display: grid; align-items: center; perspective: 900px; }
    .content {
      transform: rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg));
      transition: transform .2s ease-out, opacity .5s, visibility .5s;
    }
    .evolved .content { opacity: 0; visibility: hidden; transform: scale(.6); }
    canvas { position: absolute; top: -50px; left: -24px; width: calc(100% + 48px); height: calc(100% + 100px); pointer-events: none; }
    .controls { position: relative; display: flex; flex-direction: column; align-items: center; gap: 10px; margin-top: 30px; }
    button {
      cursor: pointer; font: 11px var(--mono); letter-spacing: 2px; text-transform: uppercase;
      color: #70e0d4; background: #0b211d99; border: 1px solid #70e0d455; border-radius: 99px; padding: 12px 24px;
      transition: transform .2s, box-shadow .2s, background .2s;
    }
    button:hover { transform: translateY(-2px); background: #12342e; box-shadow: 0 0 24px #70e0d455; }
    button span { margin-left: 6px; }
    small { font: 9px var(--mono); letter-spacing: 1px; color: #64717c; }
    @media (max-width: 650px) { canvas { left: -18px; width: calc(100% + 36px); } }
  `,
})
export class ParticleStage {
  protected readonly form = signal(0);
  protected readonly names = FORMS;
  protected readonly total = FORMS.length;

  private readonly stage = viewChild.required<ElementRef<HTMLElement>>('stage');
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');

  private particles: Particle[] = [];
  private context: CanvasRenderingContext2D | null = null;
  private width = 0;
  private height = 0;
  private pointer: { x: number; y: number } | null = null;
  private tiltX = 0;
  private tiltY = 0;
  private frame = 0;
  private reducedMotion = false;

  constructor() {
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      const canvas = this.canvas().nativeElement;
      this.context = canvas.getContext('2d');
      if (!this.context || typeof ResizeObserver === 'undefined') return;

      this.reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.particles = Array.from({ length: COUNT }, (_, i) => ({
        x: Math.random() * canvas.clientWidth,
        y: Math.random() * canvas.clientHeight,
        vx: 0,
        vy: 0,
        target: shapePoint(this.form(), i),
        color: i % COLORS.length,
        size: 0.8 + Math.random() * 1.6,
        phase: Math.random() * TAU,
      }));

      const resize = new ResizeObserver(() => {
        const ratio = Math.min(devicePixelRatio || 1, 2);
        this.width = canvas.clientWidth;
        this.height = canvas.clientHeight;
        canvas.width = this.width * ratio;
        canvas.height = this.height * ratio;
        this.context!.setTransform(ratio, 0, 0, ratio, 0, 0);
        if (this.reducedMotion) this.draw(0);
      });
      resize.observe(canvas);

      // Solo anima mientras la portada está a la vista.
      const visibility = new IntersectionObserver(([entry]) => {
        cancelAnimationFrame(this.frame);
        if (entry.isIntersecting && !this.reducedMotion) this.loop(performance.now());
      });
      visibility.observe(canvas);

      destroyRef.onDestroy(() => {
        cancelAnimationFrame(this.frame);
        resize.disconnect();
        visibility.disconnect();
      });
    });
  }

  protected evolve(): void {
    this.form.update((current) => (current + 1) % FORMS.length);
    this.particles.forEach((p, i) => {
      p.target = shapePoint(this.form(), i);
      p.vx += (Math.random() - 0.5) * 18;
      p.vy += (Math.random() - 0.5) * 18;
    });
    if (this.reducedMotion) this.draw(0);
  }

  protected onPointer(event: PointerEvent): void {
    if (this.reducedMotion) return;
    const canvasBox = this.canvas().nativeElement.getBoundingClientRect();
    this.pointer = { x: event.clientX - canvasBox.left, y: event.clientY - canvasBox.top };

    const stage = this.stage().nativeElement;
    const box = stage.getBoundingClientRect();
    stage.style.setProperty('--ry', `${((event.clientX - box.left) / box.width - 0.5) * 10}deg`);
    stage.style.setProperty('--rx', `${(0.5 - (event.clientY - box.top) / box.height) * 10}deg`);
  }

  protected onLeave(): void {
    this.pointer = null;
    this.stage().nativeElement.style.removeProperty('--rx');
    this.stage().nativeElement.style.removeProperty('--ry');
  }

  private loop = (time: number): void => {
    this.draw(time / 1000);
    this.frame = requestAnimationFrame(this.loop);
  };

  private draw(time: number): void {
    const ctx = this.context;
    if (!ctx) return;

    const form = this.form();
    const centerX = this.width / 2;
    const centerY = this.height / 2;
    const size = Math.min(this.width, this.height) * 0.43;

    this.tiltX += ((this.pointer ? (this.pointer.x - centerX) / this.width : 0) - this.tiltX) * 0.05;
    this.tiltY += ((this.pointer ? (this.pointer.y - centerY) / this.height : 0) - this.tiltY) * 0.05;

    // Órbitas y espiral giran completas; corazón y código se balancean para que se reconozcan.
    const yaw = form === 0 ? 0 : (form === 2 || form === 3 ? time * 0.55 : Math.sin(time * 0.7) * 0.45) + this.tiltX * 1.6;
    const pitch = form === 0 ? 0 : this.tiltY * 1.2;
    const beat = form === 1 ? 1 + Math.max(0, Math.sin(time * 3.2)) ** 6 * 0.07 : 1;

    ctx.clearRect(0, 0, this.width, this.height);
    ctx.globalCompositeOperation = 'lighter';

    for (const p of this.particles) {
      let [x, y, z] = p.target;
      let targetX: number;
      let targetY: number;
      let depth = 1;

      if (form === 0) {
        targetX = centerX + x * (centerX - 16) + Math.sin(time * 1.4 + p.phase) * 5;
        targetY = centerY + y * (centerY - 38) + Math.cos(time * 1.1 + p.phase) * 5;
      } else {
        const rx = x * Math.cos(yaw) + z * Math.sin(yaw);
        const rz = z * Math.cos(yaw) - x * Math.sin(yaw);
        const ry = y * Math.cos(pitch) - rz * Math.sin(pitch);
        depth = 3 / (3 + y * Math.sin(pitch) + rz * Math.cos(pitch));
        targetX = centerX + rx * size * depth * beat + Math.sin(time * 2 + p.phase) * 2;
        targetY = centerY + ry * size * depth * beat + Math.cos(time * 2 + p.phase) * 2;
      }

      if (this.reducedMotion) {
        p.x = targetX;
        p.y = targetY;
      } else {
        p.vx = (p.vx + (targetX - p.x) * 0.018) * 0.86;
        p.vy = (p.vy + (targetY - p.y) * 0.018) * 0.86;
        if (this.pointer) {
          const dx = p.x - this.pointer.x;
          const dy = p.y - this.pointer.y;
          const distance = Math.hypot(dx, dy) || 1;
          if (distance < 90) {
            const push = (1 - distance / 90) * 3.2;
            p.vx += (dx / distance) * push;
            p.vy += (dy / distance) * push;
          }
        }
        p.x += p.vx;
        p.y += p.vy;
      }

      ctx.globalAlpha = Math.min(1, (form === 0 ? 0.45 : 0.75) * depth * depth);
      ctx.fillStyle = COLORS[p.color];
      const dot = p.size * depth;
      ctx.fillRect(p.x, p.y, dot, dot);
    }
    ctx.globalAlpha = 1;
  }
}
