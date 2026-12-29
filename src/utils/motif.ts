// Turns a CDE palette into CSS variables. The shading is Motif's own
// (XmGetColors, lib/Xm/Color.c): from one background colour it works out
// the light and dark edges of a bevel and the colour of a pressed button.
//
// One deliberate difference: Motif puts white text on mid tones that are
// too light for it. Here text is black or white, whichever reads better.
import { palettes, defaultPalette } from '../data/palettes';

type RGB = [number, number, number];

const parse = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as RGB;
const hex = (c: RGB) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
const each = (c: RGB, f: (v: number) => number) => c.map(f) as RGB;

const BLACK: RGB = [0, 0, 0];
const WHITE: RGB = [255, 255, 255];
const mix = (a: RGB, b: RGB, t: number) => a.map((v, i) => v + (b[i] - v) * t) as RGB;

// WCAG contrast.
const luminance = (c: RGB) => {
	const [r, g, b] = c.map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: RGB, b: RGB) => {
	const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
	return (hi + 0.05) / (lo + 0.05);
};
const textOn = (bg: RGB) => (contrast(BLACK, bg) >= contrast(WHITE, bg) ? BLACK : WHITE);

/** `c`, moved towards the text colour until it stands out from `bg` enough. */
const readable = (c: RGB, bg: RGB, ratio: number) => {
	const fg = textOn(bg);
	let t = 0;
	while (t < 1 && contrast(mix(c, fg, t), bg) < ratio) t += 0.04;
	return mix(c, fg, Math.min(1, t));
};

/** XmGetColors: { ts: top shadow, bs: bottom shadow, sc: select }. */
function shade(bg: RGB) {
	const [r, g, b] = bg;
	const brightness = 0.75 * ((r + g + b) / 3) + 0.25 * (0.3 * r + 0.59 * g + 0.11 * b);
	const down = (f: number) => each(bg, (v) => v * (1 - f / 100));
	const up = (f: number) => each(bg, (v) => v + ((255 - v) * f) / 100);
	if (brightness < 0.2 * 255) return { ts: up(50), bs: up(30), sc: up(15) };
	if (brightness > 0.93 * 255) return { ts: down(20), bs: down(40), sc: down(15) };
	const t = brightness / 255;
	return { ts: up(50 + 10 * t), bs: down(60 - 20 * t), sc: down(15) };
}

function variables(sets: readonly string[]) {
	const c = sets.map(parse);
	const vars: Record<string, RGB> = { ws3: c[2], ws5: c[4], ws6: c[5], ws7: c[6] };
	for (const [name, bg] of Object.entries({ active: c[0], body: c[1], text: c[3], panel: c[7] })) {
		vars[name] = bg;
		vars[`${name}-fg`] = textOn(bg);
		for (const [k, v] of Object.entries(shade(bg))) vars[`${name}-${k}`] = v;
	}
	// The held-down page button is darker than the panel, and may need the other text colour.
	vars['panel-sc-fg'] = textOn(shade(c[7]).sc);
	const text = c[3];
	const light = textOn(text) === BLACK;
	vars.link = readable(light ? [0, 56, 156] : [196, 224, 255], text, 5.5);
	vars.seen = readable(light ? [110, 38, 120] : [236, 206, 255], text, 5.5);
	vars.quiet = readable(mix(textOn(text), text, 0.38), text, 4.6);
	vars.series = readable(c[0], text, 3.2);
	vars['body-link'] = readable(light ? [0, 40, 130] : [196, 224, 255], c[1], 5);
	return Object.entries(vars).map(([k, v]) => `--${k}:${hex(v)}`).join(';');
}

/** Every palette as CSS: the default on :root, the others on [data-palette]. */
export const paletteCss = () =>
	Object.entries(palettes)
		.map(([name, sets]) => `:root${name === defaultPalette ? '' : `[data-palette="${name}"]`}{${variables(sets)}}`)
		.join('\n');
