// Small line drawings, 24×24.
export const ICON = {
    earth: 'M3 19l6-11 4 6 2-3 6 8zM9 8l1 5', water: 'M12 3s6 7 6 11.500a6 6 0 0 1-12 0C6 10 12 3 12 3', fire: 'M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 2 3 4 1-2 1-5 1-8', air: 'M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h7', plain: 'M7 11c-2-1-3-3-2-5M12 9c-1-2-1-4 0-5M17 11c2-1 3-3 2-5M7 18c0-4 3-6 5-6s5 2 5 6c-3 2-7 2-10 0',
    menu: 'M4 7h16M4 12h16M4 17h16', claw: 'M6 4c-1 6 0 11 3 16M12 3c-1 6 0 12 2 18M18 4c-1 5 0 10 1 14', dodge: 'M4 17c4 0 5-9 10-9M14 8l-1-4M14 8l-4 2M9 20h8M14 15h6', cry: 'M4 10v5h4l6 4V6L8 10zM17 9c1 2 1 5 0 7M20 6c2 4 2 9 0 13', left: 'M15 5l-7 7 7 7', right: 'M9 5l7 7-7 7', way: 'M12 2l8 18-8-5-8 5z', thumb: 'M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16M12 9v8M8 13h8', swipe: 'M4 14c3-6 8-8 15-7M15 3l4 4-4 4M6 20h7', heart: 'M12 20C5 15 3 11 5 7c2-3 6-2 7 1 1-3 5-4 7-1 2 4 0 8-7 13', star: 'M12 3l2.500 6 6.500.5-5 4 1.500 6.500L12 16.500 6.500 20 8 13.500l-5-4L9.500 9z',
};
export const icon = (k, title = '') => `<svg class="i" viewBox="0 0 24 24"${title ? ` role="img" aria-label="${title}"` : ' aria-hidden="true"'}><path d="${ICON[k] || k}"/></svg>`;
