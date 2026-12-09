import { useEffect, useState } from 'react';
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from 'motion/react';
import LogoMoon from './LogoMoon';
import { navItems } from '../data';

export default function Nav() {
    const { scrollY } = useScroll();
    const [hidden, setHidden] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [open, setOpen] = useState(false);
    const [active, setActive] = useState<string | null>(null);

    // Slide away while scrolling down, come back on the way up.
    useMotionValueEvent(scrollY, 'change', (y) => {
        const prev = scrollY.getPrevious() ?? 0;
        setHidden(y > prev && y > 160);
        setScrolled(y > 24);
    });

    // Highlight the section in view.
    useEffect(() => {
        const io = new IntersectionObserver(
            (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
            { rootMargin: '-45% 0px -50% 0px' },
        );
        ['top', ...navItems.map((n) => n.id)].forEach((id) => {
            const el = document.getElementById(id);
            if (el) io.observe(el);
        });
        return () => io.disconnect();
    }, []);

    useEffect(() => {
        document.body.style.overflow = open ? 'hidden' : '';
        const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [open]);

    return (
        <>
            <motion.header
                className={`nav ${scrolled ? 'nav--scrolled' : ''}`}
                animate={{ y: hidden && !open ? '-110%' : '0%' }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
                <LogoMoon onClick={() => setOpen(false)} />

                <nav className="nav__links" aria-label="Main">
                    {navItems.map(({ label, id }, i) => (
                        <a key={id} href={`#${id}`} className={`nav__link ${active === id ? 'is-active' : ''}`}>
                            <span className="nav__num">0{i + 1}</span>
                            {label}
                            {active === id && <motion.span layoutId="nav-dot" className="nav__dot" />}
                        </a>
                    ))}
                </nav>

                <button
                    className={`nav__burger ${open ? 'is-open' : ''}`}
                    onClick={() => setOpen((o) => !o)}
                    aria-label={open ? 'Close menu' : 'Open menu'}
                    aria-expanded={open}
                >
                    <span />
                    <span />
                </button>
            </motion.header>

            <AnimatePresence>
                {open && (
                    <motion.div
                        className="menu"
                        initial={{ clipPath: 'circle(0% at 100% 0%)' }}
                        animate={{ clipPath: 'circle(150% at 100% 0%)' }}
                        exit={{ clipPath: 'circle(0% at 100% 0%)' }}
                        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                    >
                        <nav aria-label="Mobile">
                            {navItems.map(({ label, id }, i) => (
                                <motion.a
                                    key={id}
                                    href={`#${id}`}
                                    className="menu__link"
                                    onClick={() => setOpen(false)}
                                    initial={{ opacity: 0, y: 40 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.15 + i * 0.07, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                                >
                                    <span className="nav__num">0{i + 1}</span>
                                    {label}
                                </motion.a>
                            ))}
                        </nav>
                        <p className="menu__foot">© {new Date().getFullYear()} Munirah</p>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
