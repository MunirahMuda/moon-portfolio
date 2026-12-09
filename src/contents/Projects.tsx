import { useRef } from 'react';
import { motion, useScroll, useTransform, type MotionValue } from 'motion/react';
import SectionHeading from '../components/SectionHeading';
import MoonPhase from '../components/MoonPhase';
import { projects, type Project } from '../data';

/** Cards pin as you scroll and stack, each earlier card shrinking back under the next. */
export default function Projects() {
    const ref = useRef<HTMLDivElement>(null);
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });

    return (
        <section id="projects" className="section">
            <SectionHeading index={2} eyebrow="Projects" title="Things I've made" phase={0.25} />
            <div ref={ref} className="stack">
                {projects.map((p, i) => (
                    <Card key={p.title} project={p} i={i} total={projects.length} progress={scrollYProgress} />
                ))}
            </div>
        </section>
    );
}

function Card({ project, i, total, progress }: { project: Project; i: number; total: number; progress: MotionValue<number> }) {
    const scale = useTransform(progress, [i / total, 1], [1, 1 - (total - 1 - i) * 0.05]);
    const filter = useTransform(progress, [i / total, 1], [1, 1 - (total - 1 - i) * 0.45], { clamp: true });
    const dim = useTransform(filter, (b) => `brightness(${b})`);
    const { title, type, description, stack, links } = project;

    return (
        <div className="stack__slot" style={{ top: `calc(12vh + ${i * 22}px)` }}>
            <motion.article
                className="project"
                style={{ scale, filter: dim }}
                initial={{ y: 80, opacity: 0 }}
                whileInView={{ y: 0, opacity: 1 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            >
                <div className="project__text">
                    <div className="project__top">
                        <span className="project__num">0{i + 1}</span>
                        <span className="chip chip--accent">{type}</span>
                    </div>
                    <h3 className="project__title">{title}</h3>
                    <p className="project__desc">{description}</p>
                    <ul className="project__stack">
                        {stack.map((s) => (
                            <li key={s} className="chip">{s}</li>
                        ))}
                    </ul>
                    {links && links.length > 0 ? (
                        <div className="project__links">
                            {links.map((l, li) => (
                                <a
                                    key={l.href}
                                    href={l.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={`btn ${li === 0 ? 'btn--solid' : ''}`}
                                >
                                    {l.label} <span aria-hidden="true">↗</span>
                                </a>
                            ))}
                        </div>
                    ) : (
                        <p className="project__private">Client work · code is private</p>
                    )}
                </div>

                <div className="project__art" aria-hidden="true">
                    <div className="project__grid" />
                    <div className="project__orbit" />
                    {/* each card shows a later phase, so the moon fills as the stack grows */}
                    <MoonPhase phase={0.5 * ((i + 1) / total)} size={120} className="project__moon" />
                </div>
            </motion.article>
        </div>
    );
}
