// Draws what the shadows on the site are made of:
//   public/shade/base.webp   opaque: dried maroon, going black in pools
//   public/shade/clots.webp  transparent: glowing red spots, drifting on top
// Both repeat seamlessly. Rerun after changing a colour:
//   node scripts/shade-texture.mjs
import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';

const SIZE = 720;
const out = new URL('../public/shade/', import.meta.url);

// Small seeded generator, so a rerun gives the same tiles.
function random(seed) {
	return () => {
		seed = (seed + 0x6d2b79f5) | 0;
		let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

// Gradient noise that wraps after `period` cells.
function noise(period, seed) {
	const rnd = random(seed);
	const angles = Array.from({ length: period * period }, () => rnd() * Math.PI * 2);
	const grad = (ix, iy, x, y) => {
		const a = angles[(((iy % period) + period) % period) * period + (((ix % period) + period) % period)];
		return Math.cos(a) * x + Math.sin(a) * y;
	};
	const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);
	const mix = (a, b, t) => a + (b - a) * t;
	// u, v in 0..1 across the tile; result is roughly -1..1.
	return (u, v) => {
		const x = u * period;
		const y = v * period;
		const ix = Math.floor(x);
		const iy = Math.floor(y);
		const fx = x - ix;
		const fy = y - iy;
		return (
			1.5 *
			mix(
				mix(grad(ix, iy, fx, fy), grad(ix + 1, iy, fx - 1, fy), fade(fx)),
				mix(grad(ix, iy + 1, fx, fy - 1), grad(ix + 1, iy + 1, fx - 1, fy - 1), fade(fx)),
				fade(fy),
			)
		);
	};
}

const smooth = (a, b, x) => {
	const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
	return t * t * (3 - 2 * t);
};
const blend = (a, b, t) => a.map((c, i) => c + (b[i] - c) * t);

const GROUND = [40, 13, 21];
const BLACK = [15, 7, 12];
const RUST = [70, 20, 24];
const WINE = [52, 12, 38];

const warpX = noise(4, 11);
const warpY = noise(4, 12);
const big = noise(3, 21);
const mid = noise(9, 22);
const other = noise(5, 23);
const small = noise(24, 24);
const grain = noise(90, 25);

const base = Buffer.alloc(SIZE * SIZE * 3);
for (let y = 0; y < SIZE; y++) {
	for (let x = 0; x < SIZE; x++) {
		const u0 = x / SIZE;
		const v0 = y / SIZE;
		// Bend the field first, so the paint runs instead of sitting in blobs.
		const u = u0 + 0.09 * warpX(u0, v0);
		const v = v0 + 0.09 * warpY(u0, v0);
		const rough = 0.3 * mid(u, v) + 0.18 * small(u, v) + 0.1 * grain(u0, v0);
		let c = GROUND;
		c = blend(c, WINE, smooth(0, 0.5, other(u, v) + rough));
		c = blend(c, RUST, 0.8 * smooth(0.08, 0.5, mid(v, u) + 0.8 * rough));
		c = blend(c, BLACK, smooth(-0.12, 0.3, big(u, v) + rough));
		const light = 1 + 0.16 * grain(u0, v0) + 0.12 * small(u, v);
		base.set(c.map((k) => Math.max(0, Math.min(255, Math.round(k * light)))), (y * SIZE + x) * 3);
	}
}

// Spots of light at the bottom of it, in loose clusters. They stay dark
// enough for pale text to be read over the brightest of them.
const rnd = random(77);
const spots = [];
for (let cluster = 0; cluster < 15; cluster++) {
	const cx = rnd() * SIZE;
	const cy = rnd() * SIZE;
	const spread = 34 + rnd() * 70;
	for (let i = 0, count = 4 + rnd() * 9; i < count; i++) {
		const a = rnd() * Math.PI * 2;
		const d = spread * Math.sqrt(rnd());
		spots.push({
			x: cx + Math.cos(a) * d,
			y: cy + Math.sin(a) * d * 0.75,
			r: 3 + 13 * rnd() ** 2,
			squash: 0.65 + rnd() * 0.35,
			heat: rnd() ** 1.6,
		});
	}
}
const EMBER = [118, 18, 30];
const PINK = [172, 34, 66];
const clots = Buffer.alloc(SIZE * SIZE * 4);
for (const { x: sx, y: sy, r, squash, heat } of spots) {
	const reach = Math.ceil(r * 2.2);
	const colour = blend(EMBER, PINK, heat);
	for (let dy = -reach; dy <= reach; dy++) {
		for (let dx = -reach; dx <= reach; dx++) {
			const x = (((Math.round(sx) + dx) % SIZE) + SIZE) % SIZE;
			const y = (((Math.round(sy) + dy) % SIZE) + SIZE) % SIZE;
			const wobble = 1 + 0.35 * small(x / SIZE, y / SIZE) + 0.12 * grain(x / SIZE, y / SIZE);
			const d = Math.hypot(dx, dy / squash) / (r * wobble);
			// A dab with a soft halo.
			const alpha = 0.85 * (1 - smooth(0.7, 1.05, d)) + 0.22 * (1 - smooth(0.6, 2, d));
			const at = (y * SIZE + x) * 4;
			const before = clots[at + 3] / 255;
			if (alpha <= before) continue;
			clots.set([...colour.map(Math.round), Math.round(255 * Math.min(1, alpha))], at);
		}
	}
}

await mkdir(out, { recursive: true });
const raw = (channels) => ({ raw: { width: SIZE, height: SIZE, channels } });
await sharp(base, raw(3)).webp({ quality: 86, smartSubsample: true }).toFile(new URL('base.webp', out).pathname);
await sharp(clots, raw(4)).webp({ quality: 55, alphaQuality: 60 }).toFile(new URL('clots.webp', out).pathname);
