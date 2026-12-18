const base = { width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };
const I = (d) => (props) => <svg {...base} {...props}>{d}</svg>;

export const Plus = I(<path d="M12 5v14M5 12h14" />);
export const Check = I(<path d="M5 12.5l4.5 4.5L19 7" />);
export const Search = I(<><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></>);
export const Trash = I(<><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 002 2h6a2 2 0 002-2l1-12M9 7V4h6v3" /></>);
export const Edit = I(<><path d="M4 20h4L19 9l-4-4L4 16v4z" /><path d="M13.5 6.5l4 4" /></>);
export const Clock = I(<><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>);
export const Alert = I(<><path d="M12 4l9 16H3L12 4z" /><path d="M12 10v4M12 17.5v.01" /></>);
export const List = I(<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01" />);
export const Calendar = I(<><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M4 10h16M9 3v4M15 3v4" /></>);
export const User = I(<><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3.5-6 8-6s8 2 8 6" /></>);
export const Logout = I(<><path d="M10 4H5a1 1 0 00-1 1v14a1 1 0 001 1h5M15 8l4 4-4 4M19 12H9" /></>);
export const Sun = I(<><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5" /></>);
export const Moon = I(<path d="M20 14.5A8 8 0 019.5 4 8 8 0 1020 14.5z" />);
export const X = I(<path d="M6 6l12 12M18 6L6 18" />);
export const Undo = I(<path d="M9 14L4 9l5-5M4 9h10a6 6 0 010 12h-3" />);
