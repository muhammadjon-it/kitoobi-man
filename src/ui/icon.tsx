/** The line icons of design v5; they only repeat the text next to them. */
const PATHS = {
  book: "M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11",
  open: "M12 6c-2-2-5-2-9-2v14c4 0 7 0 9 2 2-2 5-2 9-2V4c-4 0-7 0-9 2zM12 6v14",
  person: "M8 8a4 4 0 1 0 8 0a4 4 0 1 0-8 0M4 21c.7-4.5 3.6-7 8-7s7.3 2.5 8 7",
  people: "M5.5 8a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0-7 0M3 20c.5-4 2.5-6 6-6s5.5 2 6 6M16 5q3 .5 3 3.5T16 12M17.5 14.5q3 1 3.5 5.5",
  out: "M10 4H4v16h6M9 12h12M17 8l4 4-4 4",
  menu: "M4 7h16M4 12h16M4 17h16",
  search: "M4.5 11a6.5 6.5 0 1 0 13 0a6.5 6.5 0 1 0-13 0M16 16l4.5 4.5",
  eye: "M2 12q4-6.5 10-6.5T22 12q-4 6.5-10 6.5T2 12zM9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0",
  eyeOff: "M2 12q4-6.5 10-6.5T22 12q-4 6.5-10 6.5T2 12zM9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0M4 20L20 4",
  back: "M15 5l-7 7 7 7",
  lock: "M5 11h14v10H5zM8 11V8a4 4 0 0 1 8 0v3",
  file: "M12 4v12M7 11l5 5 5-5M4 20h16",
  link: "M9 15l6-6M10 7l2-2a4 4 0 0 1 6 6l-2 2M14 17l-2 2a4 4 0 0 1-6-6l2-2",
  next: "M9 5l7 7-7 7",
  plus: "M12 5v14M5 12h14",
  minus: "M5 12h14",
  send: "M21 3 3 10.5l7 3 3 7z",
  chart: "M4 20V11M10 20V4M16 20v-6M3 20h18",
  spark: "M12 3v4M12 17v4M3 12h4M17 12h4M8 8l1.5 1.5M14.5 14.5 16 16M16 8l-1.5 1.5M9.5 14.5 8 16M10 12a2 2 0 1 0 4 0a2 2 0 1 0-4 0",
  check: "M5 12.5l4.5 4.5L19 7.5",
  pencil: "M4 20l1-5L16 4l4 4L9 19z",
  cross: "M6 6l12 12M18 6L6 18",
  list: "M4 6h7v5H4zM13 6h7v5h-7zM4 13h7v5H4zM13 13h7v5h-7z",
  date: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 21 }: { name: IconName; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: "none" }}>
      <path d={PATHS[name]} />
    </svg>
  );
}
