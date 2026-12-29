const DAY = 86_400_000;

/**
 * How far a post's title has broken down, 0 (whole) to 3. Counted from the
 * build, so titles go on decaying each time the site is deployed.
 */
export const decay = (date: Date) => {
	const days = (Date.now() - date.valueOf()) / DAY;
	return days < 30 ? 0 : days < 90 ? 1 : days < 180 ? 2 : 3;
};
