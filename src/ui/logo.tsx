export function LogoMark({ size = 34 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="#3B50B2" />
      <path d="M8 7h6.5v18l-3.25-3L8 25z" fill="#F4C152" />
      <path d="M17.5 7H24v18h-6.5z" fill="#fff" />
    </svg>
  );
}
