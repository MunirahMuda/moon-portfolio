import { useEffect, useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'motion/react';

type Star = { x: number; y: number; r: number; depth: number; speed: number; phase: number };
type Shooting = { x: number; y: number; vx: number; vy: number; life: number };

/** Fixed background: a sky that darkens then glows teal as you scroll, plus parallax stars. */
export default function Sky() {
    const reduce = useReducedMotion();
    const { scrollYProgress } = useScroll();

    // dusk → deep night → tide glow near the bottom of the page
    const top = useTransform(scrollYProgress, [0, 0.5, 1], ['#0b1730', '#04060c', '#030912']);
    const bottom = useTransform(scrollYProgress, [0, 0.5, 1], ['#0a3d2e', '#060b18', '#0b4434']);
    const background = useTransform([top, bottom], ([t, b]) => `linear-gradient(180deg, ${t} 0%, ${b} 100%)`);

    return (
        <div className="sky" aria-hidden="true">
            <motion.div className="sky__gradient" style={{ background }} />
            <StarCanvas reduce={!!reduce} />
            <div className="sky__grain" />
        </div>
    );
}

function StarCanvas({ reduce }: { reduce: boolean }) {
    const ref = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = ref.current;
        const ctx = canvas?.getContext('2d');
        if (!canvas || !ctx) return;

        let w = 0, h = 0, raf = 0, t = 0;
        let stars: Star[] = [];
        let shooting: Shooting | null = null;
        let nextShot = 240 + Math.random() * 400;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        const build = () => {
            w = window.innerWidth;
            h = window.innerHeight;
            canvas.width = w * dpr;
            canvas.height = h * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            const count = Math.round((w * h) / 9000);
            stars = Array.from({ length: count }, () => {
                const depth = Math.random();
                return {
                    x: Math.random() * w,
                    y: Math.random() * h,
                    r: 0.3 + depth * 1.3,
                    depth,
                    speed: Math.random() * 0.02 + 0.004,
                    phase: Math.random() * Math.PI * 2,
                };
            });
        };

        const draw = () => {
            ctx.clearRect(0, 0, w, h);
            const sy = window.scrollY;
            for (const s of stars) {
                // nearer (bigger) stars drift faster as you scroll: parallax
                const y = (((s.y - sy * (0.04 + s.depth * 0.18)) % h) + h) % h;
                const twinkle = reduce ? 0.7 : 0.25 + 0.75 * Math.abs(Math.sin(t * s.speed + s.phase));
                ctx.beginPath();
                ctx.arc(s.x, y, s.r, 0, Math.PI * 2);
                ctx.fillStyle = `rgba(242,234,215,${(twinkle * (0.45 + s.depth * 0.55)).toFixed(3)})`;
                ctx.fill();
            }

            if (!reduce) {
                if (!shooting && --nextShot <= 0) {
                    shooting = { x: Math.random() * w * 0.7 + w * 0.2, y: Math.random() * h * 0.35, vx: -9, vy: 4, life: 1 };
                    nextShot = 420 + Math.random() * 600;
                }
                if (shooting) {
                    const s = shooting;
                    const g = ctx.createLinearGradient(s.x, s.y, s.x - s.vx * 12, s.y - s.vy * 12);
                    g.addColorStop(0, `rgba(242,234,215,${s.life})`);
                    g.addColorStop(1, 'rgba(242,234,215,0)');
                    ctx.strokeStyle = g;
                    ctx.lineWidth = 1.4;
                    ctx.beginPath();
                    ctx.moveTo(s.x, s.y);
                    ctx.lineTo(s.x - s.vx * 12, s.y - s.vy * 12);
                    ctx.stroke();
                    s.x += s.vx;
                    s.y += s.vy;
                    s.life -= 0.015;
                    if (s.life <= 0) shooting = null;
                }
            }
        };

        const loop = () => {
            draw();
            t++;
            raf = requestAnimationFrame(loop);
        };

        build();
        window.addEventListener('resize', build);
        if (reduce) {
            draw();
            const redraw = () => draw();
            window.addEventListener('scroll', redraw, { passive: true });
            window.addEventListener('resize', redraw);
            return () => {
                window.removeEventListener('resize', build);
                window.removeEventListener('scroll', redraw);
                window.removeEventListener('resize', redraw);
            };
        }
        loop();
        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener('resize', build);
        };
    }, [reduce]);

    return <canvas ref={ref} className="sky__stars" />;
}
