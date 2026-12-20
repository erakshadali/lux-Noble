import type { ReactNode } from "react";

export type AmIcon =
  | "tooth" | "sparkle" | "filling" | "root" | "braces" | "implant" | "kids" | "bolt"
  | "calendar" | "clock" | "pin" | "phone" | "chat" | "bell" | "check" | "globe" | "arrow"
  | "send" | "close" | "menu" | "star" | "shield" | "whatsapp" | "user" | "chart" | "chevron";

const TOOTH =
  "M12 5.2c-1.5-1.4-3.8-1.8-5.4-.7C4.7 5.8 4.3 8.2 4.8 10.4c.4 1.8 1 3.2 1.3 4.9.3 1.7.5 3.9 1.4 5.2.5.7 1.4.7 1.8 0 .7-1.1.9-2.8 1.5-3.8.5-.9 1.3-.9 1.8 0 .6 1 .8 2.7 1.5 3.8.4.7 1.3.7 1.8 0 .9-1.3 1.1-3.5 1.4-5.2.3-1.7.9-3.1 1.3-4.9.5-2.2.1-4.6-1.8-5.9-1.6-1.1-3.9-.7-5.4.7z";

const PATHS: Record<AmIcon, ReactNode> = {
  tooth: <path d={TOOTH} />,
  sparkle: (
    <>
      <path d="M10 3l1.9 5.1L17 10l-5.1 1.9L10 17l-1.9-5.1L3 10l5.1-1.9L10 3z" />
      <path d="M19 14l.9 2.1L22 17l-2.1.9L19 20l-.9-2.1L16 17l2.1-.9L19 14z" />
    </>
  ),
  filling: (
    <>
      <path d={TOOTH} />
      <circle cx="12" cy="10" r="2.2" />
    </>
  ),
  root: (
    <>
      <path d={TOOTH} />
      <path d="M12 8.5v5.5M10 11.5v3M14 11.5v3" />
    </>
  ),
  braces: (
    <>
      <path d="M3 12h18" />
      <rect x="4" y="8.5" width="4.5" height="7" rx="1.2" />
      <rect x="9.75" y="8.5" width="4.5" height="7" rx="1.2" />
      <rect x="15.5" y="8.5" width="4.5" height="7" rx="1.2" />
    </>
  ),
  implant: (
    <>
      <path d="M8 3.5h8v5H8z" />
      <path d="M9 11h6M9.5 13.5h5M10 16h4M11 18.5h2M12 8.5V21" />
    </>
  ),
  kids: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M8.5 14.2c.9 1.5 2 2.2 3.5 2.2s2.6-.7 3.5-2.2" />
      <path d="M9 9.5h.01M15 9.5h.01" strokeWidth="2.4" />
    </>
  ),
  bolt: <path d="M13 2.5L4.5 13.5H11l-1 8 8.5-11H12l1-8z" />,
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
export function Icon({ name, className = "h-5 w-5" }: { name: AmIcon; className?: string }) {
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
      <defs>
        <linearGradient id="amLogo" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#15b3ab" />
          <stop offset="1" stopColor="#0a6e6b" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="12" fill="url(#amLogo)" />
      <path d={TOOTH} transform="translate(8 8) scale(1)" fill="#fff" />
    </svg>
  );
}
