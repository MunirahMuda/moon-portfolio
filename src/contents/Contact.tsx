import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import SectionHeading from '../components/SectionHeading';
import { asset, contacts } from '../data';

const ease = [0.22, 1, 0.36, 1] as const;

export default function Contact() {
    const ref = useRef<HTMLElement>(null);
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] });
    // the moon rises over the skyline as you reach the bottom of the page
    const moonY = useTransform(scrollYProgress, [0, 1], ['70%', '0%']);
    const moonGlow = useTransform(scrollYProgress, [0.3, 1], [0, 1]);

    return (
        <section id="contact" ref={ref} className="section contact">
            <div className="contact__moon-wrap" aria-hidden="true">
                <motion.div className="contact__moon" style={{ y: moonY }}>
                    <motion.div className="contact__halo" style={{ opacity: moonGlow }} />
                    <img src={asset('moonPicV3.webp')} alt="" />
                </motion.div>
            </div>

            <SectionHeading index={4} eyebrow="Contact" title="Let's talk" phase={0.5} />

            <motion.p
                className="contact__lede"
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, ease }}
            >
                Feel free to reach out — I'd love to connect. Or maybe share a cuppa.
            </motion.p>

            <ul className="links">
                {contacts.map((c, i) => (
                    <motion.li
                        key={c.label}
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true, margin: '-40px' }}
                        transition={{ duration: 0.7, delay: i * 0.08, ease }}
                    >
                        <a
                            href={c.href}
                            className="link-row"
                            {...(c.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                        >
                            <span className="link-row__label">{c.label}</span>
                            <span className="link-row__value">{c.value}</span>
                            <span className="link-row__arrow" aria-hidden="true">↗</span>
                        </a>
                    </motion.li>
                ))}
            </ul>
        </section>
    );
}
