const paths = {
  tree: "M12 1l-6 8h3l-5 6h4l-6 6h20l-6-6h4l-5-6h3z M12 21v2",
  gift: "M3 10v11h18V10M2 6.8h20V11H2zM12 7v14M12 7C1 8 5 -4 12 7C19 -4 23 8 12 7",
  gear: "M10 2h4l.7 2.6 2 .9 2.5-1.1 2 3.3-1.8 2.1v4.4l1.8 2.1-2 3.3-2.5-1.1-2 .9L14 22h-4l-.7-2.6-2-.9-2.5 1.1-2-3.3 1.8-2.1V9.8L2.8 7.7l2-3.3 2.5 1.1 2-.9z M15.5 12a3.5 3.5 0 1 1-7 0a3.5 3.5 0 1 1 7 0",
  menu: "M3 6h18M3 12h18M3 18h18",
  arrow: "M3 12h17m-7-7 7 7-7 7",
  music:
    "M9 17V5l12-3v14M9 17a3.5 3 0 1 1-7 0a3.5 3 0 1 1 7 0M21 16a3.5 3 0 1 1-7 0a3.5 3 0 1 1 7 0",
  mail: "M2 5h20v14H2zM2 5l10 8 10-8",
  date: "M3 5h18v16H3zM3 10h18M8 3v4m8-4v4M8 15h2m4 0h2",
  next: "M5 5v14l11-7z M19 5v14",
  prev: "M19 5v14L8 12zM5 5v14",
  play: "M6 4v16l14-8z",
  pause: "M6 5h4v14H6zM14 5h4v14h-4z",
  stop: "M5 5h14v14H5z",
  mountain: "M1 20l8-15 5 9 4-7 5 13zM6 11l3 2 3-2",
  up: "M6 15l6-6 6 6",
  close: "M5 5l14 14M5 19L19 5",
};
export const icon = (n) =>
  `<svg aria-hidden="true" viewBox="0 0 24 24" fill="${["play", "pause", "next", "prev", "stop"].includes(n) ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[n]}"/></svg>`;
document
  .querySelectorAll("[data-icon]")
  .forEach((el) => (el.outerHTML = icon(el.dataset.icon)));
