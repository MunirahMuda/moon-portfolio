import { motion } from 'motion/react';
import MoonPhase from './MoonPhase';

const ease = [0.22, 1, 0.36, 1] as const;

/** Eyebrow with a moon phase + a big title that rises word by word. */
export default function SectionHeading({ index, eyebrow, title, phase }: { index: number; eyebrow: string; title: string; phase: number }) {
    return (
        <header className="heading">
            <motion.div
                className="heading__eyebrow"
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-80px' }}
                transition={{ duration: 0.6, ease }}
            >
                <motion.span
                    initial={{ rotate: -90 }}
                    whileInView={{ rotate: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 1.2, ease }}
                    style={{ display: 'inline-flex' }}
                >
                    <MoonPhase phase={phase} size={22} />
                </motion.span>
                <span>0{index}</span>
                <span className="heading__rule" />
                <span>{eyebrow}</span>
            </motion.div>
            <h2 className="heading__title">
                {title.split(' ').map((word, i) => (
                    <span key={i} className="mask">
                        <motion.span
                            className="mask__inner"
                            initial={{ y: '110%' }}
                            whileInView={{ y: '0%' }}
                            viewport={{ once: true, margin: '-80px' }}
                            transition={{ duration: 0.9, delay: 0.08 * i, ease }}
                        >
                            {word}
                        </motion.span>{' '}
                    </span>
                ))}
            </h2>
        </header>
    );
}
