import React from 'react';

export function LungMark({ size = 22 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 3v9" />
      <path d="M12 9c-1.5 0-3-1-4.5-1C4.5 8 3 10.8 3 15.2 3 18.4 4.8 20 7 20c2 0 3.2-1 3.5-3.2.2-1.7.3-4.2.3-5.8" />
      <path d="M12 9c1.5 0 3-1 4.5-1C19.5 8 21 10.8 21 15.2 21 18.4 19.2 20 17 20c-2 0-3.2-1-3.5-3.2-.2-1.7-.3-4.2-.3-5.8" />
    </svg>
  );
}
