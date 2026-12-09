import { useRef, type MouseEvent } from 'react';
import {
    motion, useAnimationFrame, useMotionValue, useScroll, useSpring, useTransform, useVelocity, useReducedMotion,
} from 'motion/react';
import SectionHeading from '../components/SectionHeading';
import { marqueeSkills as allSkills, skillCategories } from '../data';

export default function Skills() {
    return (
        <section id="skills" className="section">
            <SectionHeading index={3} eyebrow="Skills" title="My toolkit" phase={0.38} />

            <div className="marquees" aria-hidden="true">
                <Marquee items={allSkills} baseVelocity={-2} />
                <Marquee items={[...allSkills].reverse()} baseVelocity={2} outline />
            </div>

            <div className="skills">
                {skillCategories.map((cat, i) => (
                    <SkillCard key={cat.category} {...cat} i={i} />
                ))}
            </div>
        </section>
    );
}

/** Infinite row that speeds up — and flips direction — with your scroll. */
function Marquee({ items, baseVelocity, outline }: { items: string[]; baseVelocity: number; outline?: boolean }) {
    const reduce = useReducedMotion();
    const x = useMotionValue(0);
    const { scrollY } = useScroll();
    const velocity = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });
    const boost = useTransform(velocity, [-1000, 0, 1000], [-4, 0, 4], { clamp: false });
    const direction = useRef(1);
    const wrapped = useTransform(x, (v) => `${(((v % 50) - 50) % 50)}%`);

    useAnimationFrame((_, delta) => {
        if (reduce) return;
        const b = boost.get();
        if (b < 0) direction.current = -1;
        else if (b > 0) direction.current = 1;
        x.set(x.get() + direction.current * baseVelocity * (1 + Math.abs(b)) * (delta / 1000));
    });

    const row = items.map((s, i) => (
        <span key={i} className="marquee__item">
            {s}
            <span className="marquee__star">✦</span>
        </span>
    ));

    return (
        <div className={`marquee ${outline ? 'marquee--outline' : ''}`}>
            <motion.div className="marquee__track" style={{ x: wrapped }}>
                {row}
                {row}
                {row}
                {row}
            </motion.div>
        </div>
    );
}

function SkillCard({ category, type, description, skills, i }: (typeof skillCategories)[number] & { i: number }) {
    // cursor-following spotlight via CSS variables
    const onMove = (e: MouseEvent<HTMLElement>) => {
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
        e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
    };

    return (
        <motion.article
            className="skill"
            onMouseMove={onMove}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.8, delay: (i % 2) * 0.12, ease: [0.22, 1, 0.36, 1] }}
        >
            <div className="skill__head">
                <h3>{category}</h3>
                <span className="chip chip--accent">{type}</span>
            </div>
            <p>{description}</p>
            <ul>
                {skills.map((s) => (
                    <li key={s} className="chip">{s}</li>
                ))}
            </ul>
        </motion.article>
    );
}
