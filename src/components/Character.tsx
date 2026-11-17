import Image from "next/image";

// The crew's own characters. The art is used as supplied: only the empty
// canvas around each drawing was trimmed.
const cast = {
  captain: { width: 637, alt: "A Nerddom United character: a bearded pirate captain in a long coat" },
  panda: { width: 584, alt: "A Nerddom United character: a panda samurai drawing a sword" },
  cat: { width: 502, alt: "A Nerddom United character: a black cat in a red jacket, with music notes" },
  wolf: { width: 669, alt: "A Nerddom United character: a wolf warrior resting on a sword" },
} as const;

export type Who = keyof typeof cast;

// Several of the characters are drawn in black, so each stands in a warm
// lamp light to stay readable on the dark page.
export function Character({ who, className = "" }: { who: Who; className?: string }) {
  return (
    <div
      className={`shrink-0 ${className}`}
      style={{ background: "radial-gradient(closest-side, rgb(243 228 210 / 0.9), rgb(243 228 210 / 0.5) 55%, transparent 82%)" }}
    >
      <Image
        src={`/characters/${who}.webp`}
        alt={cast[who].alt}
        width={cast[who].width}
        height={900}
        sizes="(min-width: 640px) 240px, 140px"
        className="h-auto w-full"
      />
    </div>
  );
}
