// Skyline silhouette: [x, y, width] for each building, heights run to the ground (y = 120).
const buildings: [number, number, number][] = [
    [0, 85, 60], [55, 70, 45], [95, 80, 35], [125, 60, 50], [170, 75, 30], [195, 55, 55], [245, 72, 40],
    [280, 50, 60], [335, 65, 35], [365, 45, 70], [430, 68, 40], [465, 55, 50], [510, 40, 65], [570, 70, 35],
    [600, 52, 55], [650, 62, 45], [690, 42, 70], [755, 65, 40], [790, 50, 55], [840, 35, 75], [910, 60, 45],
    [950, 48, 60], [1005, 70, 38], [1038, 52, 52], [1085, 38, 68], [1148, 62, 42], [1185, 48, 58], [1238, 55, 50],
    [1283, 42, 65], [1343, 68, 40], [1378, 58, 62],
];
const antennas: [number, number, number][] = [
    [152, 60, 35], [222, 55, 25], [310, 50, 18], [395, 45, 15], [540, 40, 10], [725, 42, 12], [875, 35, 5], [1118, 38, 8], [1313, 42, 12],
];

// Deterministic window grid so the skyline looks the same on every render.
const windows = buildings.flatMap(([x, y, w], bi) => {
    const out: { x: number; y: number; d: number }[] = [];
    for (let wy = y + 6; wy < 112; wy += 8) {
        for (let wx = x + 6; wx < x + w - 6; wx += 7) {
            const n = Math.sin(bi * 91.7 + wx * 12.9 + wy * 78.2) * 43758.5;
            if (n - Math.floor(n) > 0.82) out.push({ x: wx, y: wy, d: (n * 7) % 6 });
        }
    }
    return out;
});

export function Skyline() {
    return (
        <svg className="skyline" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true">
            <defs>
                <linearGradient id="bldg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#0c2a28" />
                    <stop offset="100%" stopColor="#05120f" />
                </linearGradient>
            </defs>
            {antennas.map(([x, y1, y2], i) => (
                <g key={i}>
                    <line x1={x} y1={y1} x2={x} y2={y2} stroke="#1a4a40" strokeWidth="1.5" />
                    <circle cx={x} cy={y2 - 1} r="2" className="skyline__beacon" style={{ animationDelay: `${i * 0.4}s` }} />
                </g>
            ))}
            {buildings.map(([x, y, w], i) => (
                <rect key={i} x={x} y={y} width={w} height={120 - y} fill="url(#bldg)" />
            ))}
            {windows.map((win, i) => (
                <rect key={i} x={win.x} y={win.y} width="3" height="3" className="skyline__window" style={{ animationDelay: `${win.d}s` }} />
            ))}
        </svg>
    );
}

export default function Footer() {
    return (
        <footer className="footer">
            <Skyline />
            <div className="footer__bar">
                <span>© {new Date().getFullYear()} Munirah Muda</span>
                <span>Built with React, TypeScript &amp; Motion — with ♥</span>
            </div>
        </footer>
    );
}
