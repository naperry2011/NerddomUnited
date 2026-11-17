import { useId, type CSSProperties } from "react";
import { sealMotto, sealName, sealStrokes } from "./seal-paths";

const C = 500;
const rings = [
  { r: 460, w: 7 },
  { r: 392, w: 4 },
  { r: 296, w: 9 },
  { r: 272, w: 4 },
];
const DOTS = 120;
const round = (n: number) => Math.round(n * 100) / 100;
const delay = (seconds: number) => ({ "--d": `${seconds}s` }) as CSSProperties;

// The community's seal. The shapes are fixed: change the motion or the finish
// here, never the drawing.
export function Seal({ className }: { className?: string }) {
  const id = useId();
  const sepX = 340 * Math.cos((7 * Math.PI) / 180);
  const sepY = C - 340 * Math.sin((7 * Math.PI) / 180);

  return (
    <svg
      viewBox="0 0 1000 1000"
      className={`seal ${className ?? ""}`}
      role="img"
      aria-label="The Nerddom United seal. We die together, we respawn together, nerds for life."
    >
      <defs>
        {sealStrokes.map((s, i) => (
          <mask key={i} id={`${id}-m${i}`} maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="1000">
            <path
              className="seal-draw"
              style={delay([1.3, 1.75, 2.75][i])}
              d={s.centre}
              pathLength={1}
              fill="none"
              stroke="#fff"
              strokeWidth={s.width}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </mask>
        ))}
      </defs>

      <g fill="none" stroke="currentColor" transform={`rotate(-90 ${C} ${C})`}>
        {rings.map((ring, i) => (
          <circle
            key={ring.r}
            className="seal-draw"
            style={delay(i * 0.14)}
            cx={C}
            cy={C}
            r={ring.r}
            strokeWidth={ring.w}
            pathLength={1}
          />
        ))}
      </g>

      <g fill="currentColor">
        <g className="seal-fade" style={delay(0.7)}>
          {Array.from({ length: DOTS }, (_, i) => {
            const a = (i / DOTS) * Math.PI * 2;
            return <circle key={i} cx={round(C + 427 * Math.sin(a))} cy={round(C - 427 * Math.cos(a))} r="4.4" />;
          })}
        </g>
        <path className="seal-fade" style={delay(0.95)} d={sealName} />
        <g className="seal-fade" style={delay(1.15)}>
          <circle cx={round(C - sepX)} cy={round(sepY)} r="14" />
          <circle cx={round(C + sepX)} cy={round(sepY)} r="14" />
        </g>
        <path className="seal-fade" style={delay(1.25)} d={sealMotto} />
        <g className="seal-glyph">
          {sealStrokes.map((s, i) => (
            <g key={i} className={i === 2 ? "seal-power" : undefined}>
              <path d={s.outline} mask={`url(#${id}-m${i})`} />
            </g>
          ))}
        </g>
      </g>
    </svg>
  );
}
