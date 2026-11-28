// Small local SVG icons: no external icon/font download is needed.
const paths = {
  grid: <>
    <rect
      x="3"
      y="3"
      width="7"
      height="7"
      rx="1" />
    <rect
      x="14"
      y="3"
      width="7"
      height="7"
      rx="1" />
    <rect
      x="3"
      y="14"
      width="7"
      height="7"
      rx="1" />
    <rect
      x="14"
      y="14"
      width="7"
      height="7"
      rx="1" />
  </>,
  layers: <>
    <path d="m12 3 10 5-10 5L2 8l10-5Z" />
    <path d="m2 12 10 5 10-5M2 16l10 5 10-5" />
  </>,
  database: <>
    <ellipse cx="12" cy="5" rx="8" ry="3" />
    <path d="M4 5v7c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12v7c0 1.7 3.6 3 8 3s8-1.3 8-3v-7" />
  </>,
  chalkboard: <>
    <rect x="3" y="4" width="18" height="13" rx="1" />
    <path d="M7 21h10M9 17v4m6-4v4M7 8h10M7 12h6" />
  </>,
  users: <>
    <circle cx="9" cy="8" r="3" />
    <path d="M3 20v-1a6 6 0 0 1 12 0v1M16 5.5a3 3 0 0 1 0 5.8M18 14a5 5 0 0 1 3 4.5V20" />
  </>,
  book: <>
    <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22V5.5Z" />
    <path d="M4 5.5V22M8 7h8M8 11h8" />
  </>,
  'book-open': <>
    <path d="M3.5 5.5A2.5 2.5 0 0 1 6 3h5.5v17H6a2.5 2.5 0 0 0-2.5 2.5V5.5Z" />
    <path d="M20.5 5.5A2.5 2.5 0 0 0 18 3h-6.5v17H18a2.5 2.5 0 0 1 2.5 2.5V5.5Z" />
    <path d="M6.5 7.5h2M15.5 7.5h2" />
  </>,
  send: <>
    <path d="m21 3-7.5 18-3.5-8-8-3.5L21 3Z" />
    <path d="M10 13 21 3" />
  </>,
  clipboard: <>
    <rect x="5" y="4" width="14" height="17" rx="2" />
    <path d="M9 4.5V3h6v1.5M8 9h8M8 13h8M8 17h5" />
  </>,
  calendar: <>
    <rect x="3" y="5" width="18" height="16" rx="2" />
    <path d="M16 3v4M8 3v4M3 10h18" />
  </>,
  info: <>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 11v5M12 8h.01" />
  </>,
  user: <>
    <circle
      cx="12"
      cy="8"
      r="4" />
    <path d="M4 21v-2a8 8 0 0 1 16 0v2" />
  </>,
  settings: <>
    <path d="M4 7h16M4 17h16" />
    <circle
      cx="9"
      cy="7"
      r="3" />
    <circle
      cx="15"
      cy="17"
      r="3" />
  </>,
  menu: <path d="M4 6h16M4 12h16M4 18h16" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  chevron: <path d="m9 5 7 7-7 7" />,
  arrow: <path d="M5 12h14m-6-6 6 6-6 6" />,
  logout: <>
    <path d="M10 4H5v16h5M10 12h11m-5-5 5 5-5 5" />
  </>,
  lock: <>
    <rect
      x="5"
      y="10"
      width="14"
      height="11"
      rx="2" />
    <path d="M8 10V7a4 4 0 0 1 8 0v3" />
    <path d="M12 14v3" />
  </>,
  eye: <>
    <path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6-10-6-10-6Z" />
    <circle cx="12" cy="12" r="2.5" />
  </>,
  'eye-off': <>
    <path d="m3 3 18 18M10.6 6.2A10.6 10.6 0 0 1 12 6c6.4 0 10 6 10 6a16 16 0 0 1-3 3.5M6.2 6.3C3.5 8.1 2 12 2 12s3.6 6 10 6a10 10 0 0 0 3-.5" />
    <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
  </>,
  sun: <>
    <circle
      cx="12"
      cy="12"
      r="4" />
    <path d="M12 2v2M12 20v2M2 12h2M20 12h2m-3-9-1.5 1.5m-11 11L3 21m0-18 1.5 1.5m15 15L21 21" />
  </>,
  check: <path d="m5 12 4 4L19 6" />,
  refresh: <>
    <path d="M20 7v5h-5M4 17v-5h5" />
    <path d="M6 7a7 7 0 0 1 12-1l2 3M4 15l2 3a7 7 0 0 0 12-1" />
  </>,
  edit: <>
    <path d="m15 4 5 5M4 20l5-1L20 8a3.5 3.5 0 0 0-5-5L4 14v6Z" />
  </>,
  trash: <>
    <path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7" />
  </>,
  plus: <path d="M12 5v14M5 12h14" />,
  mic: <><path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3Z" /><path d="M19 11a7 7 0 0 1-14 0M12 18v3m-3 0h6" /></>,
  volume: <><path d="M4 10v4h4l5 4V6l-5 4H4Z" /><path d="M17 9a4 4 0 0 1 0 6m2-9a8 8 0 0 1 0 12" /></>,
  stop: <rect x="5" y="5" width="14" height="14" rx="2" />,
  sparkles: <><path d="m12 3-1.2 4.8L6 9l4.8 1.2L12 15l1.2-4.8L18 9l-4.8-1.2L12 3Z" /><path d="m19 15-.6 2.4L16 18l2.4.6L19 21l.6-2.4L22 18l-2.4-.6L19 15ZM5 14l-.5 2L2 16.5l2.5.5L5 19l.5-2L8 16.5 5.5 16 5 14Z" /></>,
};
export function Icon({ name, size = 20, ...props }) {
  return <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.7"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    {...props}>
    {paths[name] || paths.grid}
  </svg>;
}
