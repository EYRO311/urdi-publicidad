import { benefits } from "@/lib/config";

export function BenefitsMarquee() {
  const row = [...benefits, ...benefits];
  return (
    <div className="overflow-hidden bg-gradient-to-r from-brand via-brand to-cyan py-3 text-sm font-bold text-white shadow-xs">
      <div className="motion-reduce:animate-none flex w-max animate-[marquee_28s_linear_infinite] gap-10 pl-10">
        {row.map((b, i) => (
          <span key={i} className="whitespace-nowrap">
            <span className="mr-3 text-lime">✦</span>
            {b}
          </span>
        ))}
      </div>
      <style>{`@keyframes marquee { to { transform: translateX(-50%); } }`}</style>
    </div>
  );
}
