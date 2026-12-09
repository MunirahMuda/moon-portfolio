import { useState } from 'react';
import { motion, useScroll, useMotionValueEvent, AnimatePresence } from 'motion/react';
import MoonPhase from './MoonPhase';

/** Fixed corner moon that waxes from new to full as you scroll. Click to go back to the top. */
export default function MoonProgress() {
    const { scrollYProgress } = useScroll();
    const [p, setP] = useState(0);
    useMotionValueEvent(scrollYProgress, 'change', setP);

    return (
        <AnimatePresence>
            {p > 0.04 && (
                <motion.button
                    className="moon-progress"
                    onClick={() => window.scrollTo({ top: 0 })}
                    aria-label={`Back to top (${Math.round(p * 100)}% scrolled)`}
                    initial={{ opacity: 0, scale: 0.6 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.6 }}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.92 }}
                >
                    <MoonPhase phase={p * 0.5} size={34} />
                    <span className="moon-progress__pct">{Math.round(p * 100)}</span>
                </motion.button>
            )}
        </AnimatePresence>
    );
}
