import { houseRules } from "@/lib/rules";

// A numbered list, because the order is the order they are read in the welcome.
export function HouseRules() {
  return (
    <ol className="grid gap-3">
      {houseRules.map((rule, i) => (
        <li key={rule.title} className="card flex gap-4 p-5">
          <span className="display text-3xl text-butter" aria-hidden="true">
            {i + 1}
          </span>
          <div>
            <p className="display text-xl">{rule.title}</p>
            <p className="mt-1 leading-relaxed text-dim">{rule.detail}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
