/**
 * A moon drawn at a given phase.
 * phase: 0 = new moon, 0.25 = first quarter, 0.5 = full (waxing only — that's all the site needs).
 */
export default function MoonPhase({ phase, size = 28, className }: { phase: number; size?: number; className?: string }) {
    const p = Math.min(Math.max(phase, 0), 0.5);
    const r = 10;
    const c = 12;
    // Terminator is an ellipse whose x-radius shrinks to 0 at the quarter, then grows again.
    const rx = Math.abs(Math.cos(2 * Math.PI * p)) * r;
    const gibbous = p > 0.25 ? 1 : 0;
    const lit = `M ${c} ${c - r} A ${r} ${r} 0 0 1 ${c} ${c + r} A ${rx} ${r} 0 0 ${gibbous} ${c} ${c - r} Z`;

    return (
        <svg className={className} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
            <circle cx={c} cy={c} r={r} fill="rgba(255,255,255,0.06)" stroke="rgba(242,234,215,0.35)" strokeWidth="0.6" />
            {p > 0.001 && <path d={lit} fill="var(--moon)" />}
        </svg>
    );
}
