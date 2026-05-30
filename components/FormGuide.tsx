export function FormGuide({ guide }: { guide: ("W" | "D" | "L")[] }) {
  const color = (r: string) =>
    r === "W" ? "bg-pitch text-[#04130b]" : r === "D" ? "bg-gold/80 text-[#1a1300]" : "bg-magenta/80 text-white";
  return (
    <div className="flex gap-1">
      {guide.map((r, i) => (
        <span
          key={i}
          className={`w-5 h-5 grid place-items-center rounded text-[10px] font-bold ${color(r)}`}
        >
          {r}
        </span>
      ))}
    </div>
  );
}
