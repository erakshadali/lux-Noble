import type { ReactNode } from "react";

export type PhIcon =
  | "scan" | "spine" | "neck" | "run" | "recover" | "hands" | "brain" | "kids" | "body" | "target"
  | "calendar" | "clock" | "pin" | "phone" | "chat" | "bell" | "check" | "globe" | "arrow"
  | "send" | "close" | "menu" | "star" | "shield" | "whatsapp" | "user" | "chart" | "chevron";

const PATHS: Record<PhIcon, ReactNode> = {
  scan: (
    <>
      <rect x="5" y="4" width="14" height="17" rx="2.2" />
      <path d="M9 4h6v3H9zM9 13l2 2 4-4.5" />
    </>
  ),
  spine: (
    <>
      <rect x="9" y="2.5" width="6" height="3.4" rx="1.2" />
      <rect x="8.5" y="7.4" width="7" height="3.4" rx="1.2" />
      <rect x="8" y="12.3" width="8" height="3.4" rx="1.2" />
      <rect x="8.5" y="17.2" width="7" height="3.4" rx="1.2" />
    </>
  ),
  neck: (
    <>
      <circle cx="12" cy="6.5" r="3" />
      <path d="M10.5 9.8v2.2C7.4 12.8 5 14.5 4.5 19h15c-.5-4.5-2.9-6.2-6-7V9.8" />
    </>
  ),
  run: (
    <>
      <circle cx="14.5" cy="4.5" r="2" />
      <path d="M9 21l3-6 3 1.5 1.5 4.5M12 15l-.5-4.5L8 12l-2 3.2M11.5 10.5l3.5-1 2.5 2.5 2.5.5" />
    </>
  ),
  recover: (
    <>
      <rect x="2.8" y="9" width="18.4" height="6" rx="3" transform="rotate(-35 12 12)" />
      <path d="M10.5 10.5h.01M13.5 13.5h.01M12 12h.01" strokeWidth="2.4" />
    </>
  ),
  hands: (
    <>
      <path d="M7 12V6.5a1.5 1.5 0 0 1 3 0V11M10 10.5V4.8a1.5 1.5 0 0 1 3 0V11M13 10.5V6a1.5 1.5 0 0 1 3 0v6" />
      <path d="M16 9.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-1.2a5 5 0 0 1-4-2L4.7 14.7a1.6 1.6 0 0 1 2.4-2L9 14.5" />
    </>
  ),
  brain: (
    <>
      <path d="M9.5 4A3.5 3.5 0 0 0 6 7.2 3.3 3.3 0 0 0 4.5 10c0 1.2.6 2.2 1.5 2.8A3.4 3.4 0 0 0 7 17.3 3.4 3.4 0 0 0 10.4 20c.6 0 1.1-.1 1.6-.4V4.6A3.6 3.6 0 0 0 9.5 4z" />
      <path d="M14.5 4A3.5 3.5 0 0 1 18 7.2c.9.6 1.5 1.6 1.5 2.8 0 1.2-.6 2.2-1.5 2.8a3.4 3.4 0 0 1-1 4.5A3.4 3.4 0 0 1 13.6 20c-.6 0-1.1-.1-1.6-.4" />
    </>
  ),
  body: (
    <>
      <circle cx="12" cy="4.5" r="2.2" />
      <path d="M12 7.5v7M6 9.5l6-1.5 6 1.5M12 14.5l-3.5 6.5M12 14.5l3.5 6.5" />
    </>
  ),
  target: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="4.5" />
      <circle cx="12" cy="12" r="1" />
    </>
  ),
  kids: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M8.5 14.2c.9 1.5 2 2.2 3.5 2.2s2.6-.7 3.5-2.2" />
      <path d="M9 9.5h.01M15 9.5h.01" strokeWidth="2.4" />
    </>
  ),
  calendar: (
    <>
      <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" />
      <path d="M3.5 10h17M8 3v4M16 3v4" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3.2 2" />
    </>
  ),
  pin: (
    <>
      <path d="M12 21s7-6.1 7-11.2A7 7 0 0 0 5 9.8C5 14.9 12 21 12 21z" />
      <circle cx="12" cy="9.8" r="2.4" />
    </>
  ),
  phone: <path d="M5 4h3.5l1.7 4.2-2.1 1.4a11 11 0 0 0 5.3 5.3l1.4-2.1L19 14.5V18a2 2 0 0 1-2.2 2A15 15 0 0 1 3 6.2 2 2 0 0 1 5 4z" />,
  chat: <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4v-4A2.5 2.5 0 0 1 4 13.5v-8z" />,
  bell: <path d="M6 16.5V11a6 6 0 1 1 12 0v5.5l1.5 2h-15l1.5-2zM10 20.5a2 2 0 0 0 4 0" />,
  check: <path d="M4.5 12.5l5 5 10-11" />,
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18" />
    </>
  ),
  arrow: <path d="M4 12h15M13 6l6 6-6 6" />,
  send: <path d="M3.5 11.5l17-8-6.5 17-2.5-7-8-2z" />,
  close: <path d="M5 5l14 14M19 5L5 19" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  star: <path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1.1 5.9L12 17l-5.3 2.7 1.1-5.9L3.5 9.7l5.9-.8L12 3.5z" />,
  shield: (
    <>
      <path d="M12 3l7.5 3v5.5c0 4.6-3.1 8-7.5 9.5-4.4-1.5-7.5-4.9-7.5-9.5V6L12 3z" />
      <path d="M8.5 12l2.5 2.5 4.5-5" />
    </>
  ),
  whatsapp: (
    <path d="M12 2.5a9.5 9.5 0 0 0-8.2 14.3L2.5 21.5l4.8-1.2A9.5 9.5 0 1 0 12 2.5zm5 13.3c-.2.6-1.2 1.1-1.7 1.2-.5.1-1 .2-3.1-.6-2.7-1.1-4.4-3.8-4.5-4-.1-.2-1-1.4-1-2.7s.7-1.9.9-2.2c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.7 1.9c.1.1.1.3 0 .5l-.3.5-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.2 1.6 2 1.1.9 2 1.3 2.3 1.4.3.1.5.1.6-.1l.9-1.1c.2-.2.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.7-.1 1.3z" />
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="3.6" />
      <path d="M4.5 20c.8-3.6 3.7-5.5 7.5-5.5s6.7 1.9 7.5 5.5" />
    </>
  ),
  chart: <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />,
  chevron: <path d="M6 9l6 6 6-6" />,
};

// whatsapp is a solid glyph; every other icon is a line icon.
export function Icon({ name, className = "h-5 w-5" }: { name: PhIcon; className?: string }) {
  const solid = name === "whatsapp";
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill={solid ? "currentColor" : "none"}
      stroke={solid ? "none" : "currentColor"}
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {PATHS[name]}
    </svg>
  );
}

export function Logo({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <rect width="40" height="40" rx="11" fill="#0d1b2a" />
      <path d="M9 27c4-1 5-9 9-9s4 6 7 6 4-7 6-9" fill="none" stroke="#2bd67b" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="31" cy="15" r="2.6" fill="#ff6b5a" />
    </svg>
  );
}
