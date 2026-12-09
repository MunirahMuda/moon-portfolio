import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { asset, roleLine } from '../data';

const ease = [0.22, 1, 0.36, 1] as const;
const name = 'Munirah';

// Stadium-shaped orbit paths matching the two rings (viewBox 310 × 550).
const innerOrbit = 'M155,25 A135,135 0 0 1 290,160 L290,390 A135,135 0 0 1 20,390 L20,160 A135,135 0 0 1 155,25 Z';
const outerOrbit = 'M155,0 A155,155 0 0 1 310,155 L310,395 A155,155 0 0 1 0,395 L0,155 A155,155 0 0 1 155,0 Z';
const sparkle = '0,-5 1.5,-1.5 5,0 1.5,1.5 0,5 -1.5,1.5 -5,0 -1.5,-1.5';

export default function Hero() {
    const ref = useRef<HTMLElement>(null);
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });

    // As you scroll away, the photo sinks slowly while the text lifts and fades: depth.
    const photoY = useTransform(scrollYProgress, [0, 1], ['0%', '22%']);
    const photoRotate = useTransform(scrollYProgress, [0, 1], [0, -6]);
    const textY = useTransform(scrollYProgress, [0, 1], ['0%', '-40%']);
    const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
    const glowScale = useTransform(scrollYProgress, [0, 1], [1, 1.6]);

    return (
        <section id="top" ref={ref} className="hero">
            <motion.div className="hero__glow" style={{ scale: glowScale, opacity: fade }} aria-hidden="true" />

            <motion.div
                className="hero__portrait"
                style={{ y: photoY, rotate: photoRotate }}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 1.4, ease }}
            >
                <svg className="hero__orbits" viewBox="0 0 310 550" aria-hidden="true">
                    <defs>
                        <filter id="sparkleGlow">
                            <feGaussianBlur stdDeviation="1.5" result="blur" />
                            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
                        </filter>
                    </defs>
                    <path d={outerOrbit} fill="none" stroke="rgba(255,255,255,0.12)" />
                    <path d={innerOrbit} fill="none" stroke="rgba(255,255,255,0.22)" />
                    <polygon points={sparkle} fill="var(--teal)" filter="url(#sparkleGlow)">
                        <animateMotion dur="11s" repeatCount="indefinite" path={innerOrbit} />
                    </polygon>
                    <polygon points={sparkle} fill="var(--sky)" filter="url(#sparkleGlow)">
                        <animateMotion dur="16s" repeatCount="indefinite" begin="-8s" path={outerOrbit} />
                    </polygon>
                </svg>
                <div className="hero__pill">
                    <img src={asset('profile.webp')} alt="Portrait of Munirah smiling, in a navy hoodie" />
                </div>
            </motion.div>

            <motion.div className="hero__text" style={{ y: textY, opacity: fade }}>
                <motion.p
                    className="hero__hello"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8, delay: 0.2, ease }}
                >
                    Hello, I'm
                </motion.p>
                <h1 className="hero__name" aria-label={name}>
                    {name.split('').map((ch, i) => (
                        <span key={i} className="mask" aria-hidden="true">
                            <motion.span
                                className="mask__inner"
                                initial={{ y: '115%' }}
                                animate={{ y: '0%' }}
                                transition={{ duration: 1, delay: 0.35 + i * 0.06, ease }}
                            >
                                {ch}
                            </motion.span>
                        </span>
                    ))}
                </h1>
                <motion.p
                    className="hero__role"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 1, delay: 0.95 }}
                >
                    {roleLine[0]} <span className="dot">•</span> {roleLine[1]}
                </motion.p>
                <motion.p
                    className="hero__tagline"
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 1, delay: 1.1, ease }}
                >
                    Like the moon guiding the tide,<br />I design interfaces that move with purpose.
                </motion.p>
                <motion.div
                    className="hero__actions"
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 1, delay: 1.25, ease }}
                >
                    <a href="#contact" className="btn btn--solid">Let's talk</a>
                    <a href="#projects" className="btn">See my work</a>
                </motion.div>
            </motion.div>

            <motion.a
                href="#intro"
                className="scroll-cue"
                style={{ opacity: fade }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.8 }}
            >
                <span>Scroll</span>
                <span className="scroll-cue__line" />
            </motion.a>
        </section>
    );
}
