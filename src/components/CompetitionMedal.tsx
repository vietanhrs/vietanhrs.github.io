import { useId } from "react";
import type { Medal } from "@/lib/portfolio";

const metals = {
  First: ["1", "#996016", "#ffdb68", "#fff4bf"],
  Second: ["2", "#697d92", "#c1cedc", "#f9fdff"],
  Third: ["3", "#904222", "#e69762", "#ffdbb1"],
};

export function CompetitionMedal({ prize, category, location, year }: Medal & { year: string }) {
  const id = useId();
  const [rank, shade, base, light] = metals[prize];
  const metal = `url(#${id})`;
  return (
    <svg
      className="medal"
      viewBox="0 0 320 310"
      role="img"
      aria-label={`${prize} Prize · ${category} · ${location} · ${year}`}
      textAnchor="middle"
      fontWeight="500"
      letterSpacing="1"
    >
      <defs>
        <linearGradient id={id} x2="85%" y2="100%">
          <stop stopColor={shade} />
          <stop offset=".27" stopColor={light} />
          <stop offset=".5" stopColor={base} />
          <stop offset=".72" stopColor={light} />
          <stop offset="1" stopColor={shade} />
        </linearGradient>
      </defs>
      {[-1, 1].map((side) => (
        <g key={side} transform={`translate(160) scale(${side} 1)`}>
          <path fill={side === 1 ? "#fe5222" : "#be3119"} d="M-19 57 17 0H61L18 71Z" />
          <path stroke="#ffb35b" strokeWidth="4" d="M51 0 10 67 M26 0 -12 62" />
        </g>
      ))}
      <circle cx="160" cy="68" r="17" fill="none" stroke={metal} strokeWidth="7" />
      <g transform="translate(160 155)">
        <circle cy="5" r="85" fill={shade} />
        <circle r="85" fill={metal} />
        <circle r="79" fill="none" stroke={shade} strokeWidth="4" strokeDasharray="1 4" />
        <circle r="73" fill="none" stroke={shade} />
        <circle r="68" fill="none" stroke={light} strokeWidth="2" />
        <g fill="#271e1b">
          <text y="-36" fontSize="15">{year}</text>
          <text y="23" fontFamily="Georgia, serif" fontSize="76" fontWeight="bold">{rank}</text>
          <text y="47" fontSize="13" fontWeight="700">{prize.toUpperCase()} PRIZE</text>
          <path d="M-56 0l5-7 5 7-5 7zM46 0l5-7 5 7-5 7z" />
        </g>
      </g>
      <text x="160" y="267" fill="white" fontSize="18">{location}</text>
      <text x="160" y="291" fill={light} fontSize="14">{category.toUpperCase()}</text>
    </svg>
  );
}
