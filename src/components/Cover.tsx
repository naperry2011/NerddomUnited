import Image from "next/image";
import type { Channel } from "@/lib/data";

export function Cover({
  title,
  channel,
  src,
  sizes,
  className = "",
  priority,
}: {
  title: string;
  channel: Channel;
  src?: string;
  sizes: string;
  className?: string;
  priority?: boolean;
}) {
  if (src) {
    return (
      <div className={`relative overflow-hidden bg-room ${className}`}>
        <Image src={src} alt="" fill sizes={sizes} className="object-cover" priority={priority} />
      </div>
    );
  }
  return (
    <div className={`cover-fallback ch-${channel} ${className}`} aria-hidden="true">
      <span className="text-xl sm:text-2xl">{title}</span>
    </div>
  );
}
