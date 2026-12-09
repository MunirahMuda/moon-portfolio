import { useRef } from 'react';
import { motion, useScroll, useSpring } from 'motion/react';
import SectionHeading from '../components/SectionHeading';
import { experiences, type Experience as Exp } from '../data';

const ease = [0.22, 1, 0.36, 1] as const;

export default function Experience() {
    return (
        <section id="experience" className="section">
            <SectionHeading index={1} eyebrow="Experience" title="Where I've been building" phase={0.12} />
            <div className="roles">
                {experiences.map((exp) => (
                    <Role key={exp.period} {...exp} />
                ))}
            </div>
        </section>
    );
}

function Role({ company, type, period, role, subtitle, groups }: Exp) {
    const ref = useRef<HTMLDivElement>(null);
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.75', 'end 0.55'] });
    // the timeline draws itself as you scroll; the spring keeps it smooth
    const scaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });

    return (
        <div className="role">
            <motion.aside
                className="role__meta"
                initial={{ opacity: 0, x: -24 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: '-80px' }}
                transition={{ duration: 0.8, ease }}
            >
                <p className="role__period">{period}</p>
                <h3 className="role__company">{company}</h3>
                <p className="role__type">{type}</p>
            </motion.aside>

            <div className="role__body">
                <motion.div
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-80px' }}
                    transition={{ duration: 0.8, ease }}
                >
                    <h4 className="role__title">{role}</h4>
                    {subtitle && <p className="role__subtitle">{subtitle}</p>}
                </motion.div>

                <div ref={ref} className="timeline">
                    <div className="timeline__track" />
                    <motion.div className="timeline__fill" style={{ scaleY }} />
                    <ul>
                        {groups.flatMap((group, gi) => [
                            group.title ? (
                                <motion.li
                                    key={`g${gi}`}
                                    className="timeline__group"
                                    initial={{ opacity: 0, y: 16 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true, margin: '-15% 0px' }}
                                    transition={{ duration: 0.7, ease }}
                                >
                                    <span>{group.title}</span>
                                    {group.period && <span className="timeline__group-period">{group.period}</span>}
                                </motion.li>
                            ) : null,
                            ...group.points.map((point, i) => (
                                <motion.li
                                    key={`${gi}-${i}`}
                                    className="timeline__item"
                                    initial={{ opacity: 0, x: 28 }}
                                    whileInView={{ opacity: 1, x: 0 }}
                                    viewport={{ once: true, margin: '-12% 0px' }}
                                    transition={{ duration: 0.7, ease }}
                                >
                                    <motion.span
                                        className="timeline__node"
                                        initial={{ scale: 0 }}
                                        whileInView={{ scale: 1 }}
                                        viewport={{ once: true, margin: '-12% 0px' }}
                                        transition={{ type: 'spring', stiffness: 400, damping: 18, delay: 0.1 }}
                                    />
                                    {point}
                                </motion.li>
                            )),
                        ])}
                    </ul>
                </div>
            </div>
        </div>
    );
}
