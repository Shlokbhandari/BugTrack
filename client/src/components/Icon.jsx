const paths = {
  bug: 'M8 8a4 4 0 0 1 8 0M9 5 6 2m9 3 3-3M6 9h12v6a6 6 0 0 1-12 0zM12 13v8M6 11 3 9M6 15H2m5 3-4 3m15-10 3-2m-3 6h4m-5 3 4 3',
  open: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 8v5m0 3v.1',
  progress: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 7v5l3 2',
  resolved: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM8 12l3 3 5-6',
  plus: 'M12 5v14M5 12h14',
  arrow: 'm9 6 6 6-6 6',
  refresh: 'M20 10a8 8 0 1 0-1 7M20 4v6h-6',
  close: 'M6 6l12 12M6 18 18 6',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
  edit: 'm4 16 13-13 4 4-13 13-5 1zM14 6l4 4',
  trash: 'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
};

export default function Icon({ name, size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}
