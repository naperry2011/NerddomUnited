"use client";

import { useState, type ReactNode } from "react";
import { channelLabel, type Channel } from "@/lib/data";

export function ChannelFilter({
  channels,
  items,
  className,
  label,
}: {
  channels: Channel[];
  items: { key: string; channel: Channel; node: ReactNode }[];
  className: string;
  label: string;
}) {
  const [active, setActive] = useState<Channel | "all">("all");
  const shown = items.filter((i) => active === "all" || i.channel === active);

  return (
    <>
      <div className="flex flex-wrap gap-2" role="group" aria-label={label}>
        <button type="button" className="tab" aria-pressed={active === "all"} onClick={() => setActive("all")}>
          All
        </button>
        {channels.map((c) => (
          <button key={c} type="button" className="tab" aria-pressed={active === c} onClick={() => setActive(c)}>
            {channelLabel[c]}
          </button>
        ))}
      </div>
      <div className={className}>
        {shown.map((i) => (
          <div key={i.key}>{i.node}</div>
        ))}
      </div>
    </>
  );
}
