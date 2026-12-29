import React from "react";

export function VolleyballIcon({
  className = "h-4 w-4",
  style,
}: {
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      style={style}
    >
      <circle cx="12" cy="12" r="9.5" />
      <path d="M12 2.5c-2.6 3.5-3.4 7-2.2 10.6" />
      <path d="M3.2 15.2c3.5-.7 6.8-.1 9.8 1.9" />
      <path d="M20.2 7.4c-3.2 1-5.8 3.2-7.6 6.4" />
      <path d="M7.8 3.7c1.9 2.3 3.1 4.6 3.6 7.1" />
      <path d="M16.8 20c-1.1-2.8-2.6-5.2-4.6-7.2" />
      <path d="M3 10.2c2.6-.3 5.1.3 7.5 1.8" />
    </svg>
  );
}
