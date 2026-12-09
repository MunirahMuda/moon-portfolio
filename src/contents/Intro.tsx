import { useEffect, useRef } from 'react';
import { animate, motion, useInView, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react';
import { intro, stats } from '../data';

/** The intro paragraph lights up word by word as it scrolls through the viewport. */
export default function Intro() {
    const ref = useRef<HTMLParagraphElement>(null);
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.5'] });
    const words = intro.split(' ');

    return (
        <section id="intro" className="section intro">
            <p ref={ref} className="intro__text">
                {words.map((word, i) => (
                    <Word key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>
                        {word}
                    </Word>
                ))}
            </p>

            <dl className="facts">
                {stats.map((s, i) => (
                    <motion.div
                        key={s.label}
                        className="facts__item"
                        initial={{ opacity: 0, y: 24 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, margin: '-60px' }}
                        transition={{ duration: 0.7, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] }}
                    >
                        <dt>
                            <CountUp to={s.value} />
                            {s.suffix}
                        </dt>
                        <dd>{s.label}</dd>
                    </motion.div>
                ))}
            </dl>
        </section>
    );
}

function Word({ children, progress, range }: { children: string; progress: MotionValue<number>; range: [number, number] }) {
    const opacity = useTransform(progress, range, [0.14, 1]);
    return (
        <motion.span style={{ opacity }} className="intro__word">
            {children}{' '}
        </motion.span>
    );
}

/** Counts up from 0 the first time it scrolls into view. */
function CountUp({ to }: { to: number }) {
    const ref = useRef<HTMLSpanElement>(null);
    const inView = useInView(ref, { once: true, margin: '-60px' });
    const reduce = useReducedMotion();

    useEffect(() => {
        const el = ref.current;
        if (!el || !inView) return;
        if (reduce) {
            el.textContent = String(to);
            return;
        }
        const controls = animate(0, to, {
            duration: 1.6,
            ease: [0.22, 1, 0.36, 1],
            onUpdate: (v) => (el.textContent = String(Math.round(v))),
        });
        return () => controls.stop();
    }, [inView, to, reduce]);

    return <span ref={ref}>0</span>;
}
