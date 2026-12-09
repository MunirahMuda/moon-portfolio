import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import SectionHeading from '../components/SectionHeading';
import { maybesCopy, pinnedMaybe } from '../data';
import {
    cooldownLeft, fetchMaybes, maybesEnabled, MESSAGE_MAX, NAME_MAX, sendMaybe, SendError, type Maybe, type SendProblem,
} from '../lib/maybes';

const ease = [0.22, 1, 0.36, 1] as const;

type Status = 'idle' | 'sending' | 'sent' | SendProblem;

const statusText: Record<Exclude<Status, 'idle' | 'sending'>, string> = {
    sent: 'Your maybe is in the sky now ✨ You can share another once the Moon has read it.',
    link: "Links can't go in the sky. Try it without the link.",
    rude: "Let's keep the sky kind. Try rewording your maybe.",
    busy: 'The sky is busy right now. Please try again in a few minutes.',
    error: "The sky's a bit cloudy right now. Please try again in a moment.",
};

// Constellation layout: nodes snake across rows (left→right, then right→left), with a little jitter.
// Fewer stars per row on narrower skies, so they never crowd together.
const perRowFor = (width: number) =>
    !Number.isFinite(width) || width <= 0 ? 6 : width >= 720 ? 6 : width >= 520 ? 5 : width >= 380 ? 4 : 3;
const ROW_H = 120;
const TOP = 56;

function jitter(id: string) {
    let h = 2166136261;
    for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619);
    h >>>= 0;
    return { dx: ((h % 1000) / 1000 - 0.5) * 7, dy: (((h >>> 10) % 1000) / 1000 - 0.5) * 56 };
}

function layout(ids: string[], perRow: number) {
    return ids.map((id, i) => {
        const row = Math.floor(i / perRow);
        const col = i % perRow;
        const slot = row % 2 === 0 ? col : perRow - 1 - col;
        const j = i === 0 ? { dx: 0, dy: 0 } : jitter(id);
        return { x: 8 + slot * (84 / (perRow - 1)) + j.dx, y: TOP + row * ROW_H + j.dy };
    });
}

/** Width of an element, kept up to date as the window resizes. */
function useWidth<T extends HTMLElement>() {
    const ref = useRef<T>(null);
    const [width, setWidth] = useState(1000);
    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const ro = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
        ro.observe(el);
        return () => ro.disconnect();
    }, []);
    return [ref, width] as const;
}

const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });

/** Four-point sparkle, centred on 0,0. */
const SPARKLE = 'M0,-11 C1.2,-3 3,-1.2 11,0 C3,1.2 1.2,3 0,11 C-1.2,3 -3,1.2 -11,0 C-3,-1.2 -1.2,-3 0,-11 Z';

export default function Maybes() {
    const [maybes, setMaybes] = useState<Maybe[]>([]); // newest first
    const [loadFailed, setLoadFailed] = useState(false);
    const [picked, setPicked] = useState<string | null>(null);
    const [justSent, setJustSent] = useState<string | null>(null);

    useEffect(() => {
        if (!maybesEnabled) return;
        let cancelled = false;
        fetchMaybes()
            .then((rows) => !cancelled && setMaybes(rows))
            .catch(() => !cancelled && setLoadFailed(true));
        return () => {
            cancelled = true;
        };
    }, []);

    // The chain starts at the Moon, then runs oldest → newest, and ends at the planet.
    const chain: Maybe[] = useMemo(() => [pinnedMaybe, ...[...maybes].reverse()], [maybes]);
    const [skyRef, skyWidth] = useWidth<HTMLDivElement>();
    const perRow = perRowFor(skyWidth);
    const points = useMemo(() => layout([...chain.map((m) => m.id), 'planet'], perRow), [chain, perRow]);
    const planet = points[points.length - 1];
    const height = Math.max(...points.map((p) => p.y)) + TOP;

    // Reading order for "Read another": newest first, ending with the Moon.
    const order: Maybe[] = useMemo(() => [...maybes, pinnedMaybe], [maybes]);
    const active = picked ?? order[0].id;
    const shown = order.find((m) => m.id === active) ?? pinnedMaybe;
    const position = order.findIndex((m) => m.id === active);
    const readAnother = () => setPicked(order[(position + 1) % order.length].id);

    const onSent = (m: Maybe) => {
        setMaybes((list) => [m, ...list]);
        setJustSent(m.id);
        setPicked(m.id);
    };

    return (
        <section id="maybes" className="section maybes">
            <SectionHeading index={4} eyebrow="Your maybes" title={maybesCopy.title} phase={0.44} />

            <motion.div
                className="maybes__lede"
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, ease }}
            >
                {maybesCopy.lede.map((line) => (
                    <p key={line}>{line}</p>
                ))}
            </motion.div>

            {/* The constellation */}
            <div ref={skyRef} className="constellation" style={{ height }}>
                <svg className="constellation__lines" viewBox={`0 0 100 ${height}`} preserveAspectRatio="none" aria-hidden="true">
                    {points.slice(1).map((p, i) => (
                        <motion.line
                            key={i}
                            x1={points[i].x}
                            y1={points[i].y}
                            x2={p.x}
                            y2={p.y}
                            initial={{ opacity: 0 }}
                            whileInView={{ opacity: 1 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.5, delay: 0.3 + i * 0.12 }}
                        />
                    ))}
                </svg>

                {chain.map((m, i) => {
                    const p = points[i];
                    const isMoon = m.id === pinnedMaybe.id;
                    const isActive = active === m.id;
                    const fresh = m.id === justSent;
                    return (
                        <motion.button
                            key={m.id}
                            className={`node ${isMoon ? 'node--moon' : 'node--star'} ${isActive ? 'is-active' : ''}`}
                            style={{ left: `${p.x}%`, top: p.y, ['--d' as string]: `${(i % 5) * 0.7}s` }}
                            onMouseEnter={() => setPicked(m.id)}
                            onFocus={() => setPicked(m.id)}
                            onClick={() => setPicked(m.id)}
                            aria-label={isMoon ? `The Moon's maybe` : `Maybe from ${m.name ?? maybesCopy.unsigned}`}
                            aria-pressed={isActive}
                            initial={fresh ? { y: 240, opacity: 0, scale: 0.3 } : { opacity: 0, scale: 0 }}
                            whileInView={{ y: 0, opacity: 1, scale: 1 }}
                            viewport={{ once: true }}
                            transition={fresh ? { type: 'spring', stiffness: 60, damping: 12 } : { duration: 0.6, delay: 0.2 + i * 0.12, ease }}
                        >
                            {isMoon ? (
                                <svg viewBox="-14 -14 28 28" aria-hidden="true">
                                    <circle r="10" className="node__ring" />
                                    <circle r="3.2" className="node__core" />
                                </svg>
                            ) : (
                                <svg viewBox="-14 -14 28 28" aria-hidden="true">
                                    <path d={SPARKLE} />
                                </svg>
                            )}
                        </motion.button>
                    );
                })}

                <motion.span
                    className="planet"
                    style={{ left: `${planet.x}%`, top: planet.y }}
                    aria-hidden="true"
                    initial={{ opacity: 0, rotate: -30 }}
                    whileInView={{ opacity: 1, rotate: -18 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8, delay: 0.3 + chain.length * 0.12 }}
                >
                    <svg viewBox="-20 -20 40 40">
                        <circle r="8" className="planet__body" />
                        <ellipse rx="16" ry="4.5" className="planet__ring" />
                    </svg>
                </motion.span>
            </div>

            {/* The chosen maybe */}
            <div className="maybe-reading" aria-live="polite">
                <AnimatePresence mode="wait">
                    <motion.figure
                        key={shown.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.35, ease }}
                    >
                        <blockquote>“{shown.message}”</blockquote>
                        <figcaption>
                            — {shown.name ?? maybesCopy.unsigned}
                            <span className="maybe-reading__date">{formatDate(shown.created_at)}</span>
                        </figcaption>
                    </motion.figure>
                </AnimatePresence>
                {order.length > 1 && (
                    <button className="maybe-reading__next" onClick={readAnother}>
                        Read another <span aria-hidden="true">✦</span>
                        <span className="maybe-reading__count">{position + 1}/{order.length}</span>
                    </button>
                )}
            </div>

            {maybesEnabled ? (
                <MaybeForm onSent={onSent} />
            ) : (
                <p className="maybe-form__offline">The Moon isn’t taking visitors just yet. Come back soon, stranger.</p>
            )}

            {loadFailed && <p className="maybe-form__status">Couldn’t reach the stars right now. Other strangers’ maybes will be back soon.</p>}
        </section>
    );
}

function MaybeForm({ onSent }: { onSent: (m: Maybe) => void }) {
    const [message, setMessage] = useState('');
    const [name, setName] = useState('');
    const [trap, setTrap] = useState(''); // hidden from people; bots fill it in
    const [status, setStatus] = useState<Status>('idle');
    // Seconds until this browser may send again (survives a refresh, since it's read from localStorage).
    const [wait, setWait] = useState(() => Math.ceil(cooldownLeft() / 1000));
    const resting = wait > 0;

    useEffect(() => {
        if (!resting) return;
        const tick = setInterval(() => setWait(Math.ceil(cooldownLeft() / 1000)), 250);
        return () => clearInterval(tick);
    }, [resting]);

    const submit = async (e: FormEvent) => {
        e.preventDefault();
        const text = message.trim();
        if (text.length < 3 || status === 'sending' || resting) return;
        if (trap) {
            setStatus('sent'); // pretend it worked, so bots don't learn anything
            return;
        }
        setStatus('sending');
        try {
            onSent(await sendMaybe(text, name.trim()));
            setMessage('');
            setStatus('sent');
            setWait(Math.ceil(cooldownLeft() / 1000));
        } catch (err) {
            setStatus(err instanceof SendError ? err.problem : 'error');
        }
    };

    const clock = `${Math.floor(wait / 60)}:${String(wait % 60).padStart(2, '0')}`;

    return (
        <motion.form
            className="maybe-form"
            onSubmit={submit}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.8, ease }}
        >
            <label className="maybe-form__field">
                <span className="maybe-form__label">{maybesCopy.messageLabel}</span>
                <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={maybesCopy.messagePlaceholder}
                    maxLength={MESSAGE_MAX}
                    minLength={3}
                    rows={2}
                    required
                />
                <span className="maybe-form__count">{message.length}/{MESSAGE_MAX}</span>
            </label>

            <label className="maybe-form__field">
                <span className="maybe-form__label">{maybesCopy.nameLabel}</span>
                <span className="maybe-form__row">
                    <input value={name} onChange={(e) => setName(e.target.value)} placeholder={maybesCopy.namePlaceholder} maxLength={NAME_MAX} />
                    <button
                        type="submit"
                        className={`btn btn--solid ${resting ? 'btn--resting' : ''}`}
                        disabled={status === 'sending' || resting || message.trim().length < 3}
                        aria-label={resting ? `${maybesCopy.resting} You can send another maybe in ${wait} seconds.` : undefined}
                    >
                        {status === 'sending' ? (
                            'Sending…'
                        ) : resting ? (
                            <>
                                <span className="btn__timer" style={{ ['--p' as string]: wait / 60 }} aria-hidden="true" />
                                <span>{maybesCopy.resting}</span>
                                <span className="btn__clock">{clock}</span>
                            </>
                        ) : (
                            'Send it to the sky ✦'
                        )}
                    </button>
                </span>
            </label>

            <label className="maybe-form__trap" aria-hidden="true">
                Website
                <input tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} />
            </label>

            <AnimatePresence mode="wait">
                {status !== 'idle' && status !== 'sending' && (
                    <motion.p
                        key={status}
                        className={`maybe-form__status maybe-form__status--${status === 'sent' ? 'sent' : 'warn'}`}
                        role="status"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                    >
                        {statusText[status]}
                    </motion.p>
                )}
            </AnimatePresence>
        </motion.form>
    );
}
