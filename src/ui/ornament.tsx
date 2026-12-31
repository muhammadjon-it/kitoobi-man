import { useId } from "react";

/** The pattern of design v5: amber on dark blue, pale on blue. */
export function Ornament({ colour = "#F4C152", className }: { colour?: string; className?: string }) {
  // The name must be free of the signs that React puts into its ids, because it stands inside url(#…).
  const id = `ornament-${useId().replace(/\W/g, "")}`;
  return (
    <svg className={className} width="100%" height="38" aria-hidden="true" style={{ display: "block" }}>
      <defs>
        <pattern id={id} width="38" height="38" patternUnits="userSpaceOnUse">
          <g transform="scale(.8636)" fill="none" stroke={colour} strokeWidth="1.8">
            <path d="M9 9h26v26H9z" />
            <path d="M22 3.6 40.4 22 22 40.4 3.6 22z" />
            <circle cx="22" cy="22" r="4.5" fill={colour} stroke="none" />
            <path d="M-3.6 22H3.6M40.4 22h7.2" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="38" fill={`url(#${id})`} />
    </svg>
  );
}
