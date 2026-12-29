// @ts-check
import { defineConfig } from 'astro/config';
import { postImages } from './scripts/post-images.mjs';

// KaTeX also declares .woff and .ttf copies of its fonts, for browsers too old
// for this site. Without them, 40 files fewer are published.
const katexWoff2Only = {
	name: 'katex-woff2-only',
	enforce: /** @type {const} */ ('pre'),
	transform: (/** @type {string} */ code, /** @type {string} */ id) =>
		id.includes('katex.min.css')
			? code.replace(/,url\([^)]*\.(?:woff|ttf)\) format\("(?:woff|truetype)"\)/g, '')
			: undefined,
};

// https://astro.build/config
export default defineConfig({
	site: 'https://internetguy.dev',
	// internetguy.dev/resume opens the PDF (scripts/resume-sync/sync_resume.py).
	redirects: { '/resume': '/resume.pdf' },
	build: {
		// Emit /posts/<slug>.html to match the old site's URLs.
		format: 'file',
		// Each page carries only the CSS it uses (see src/styles), small enough
		// to ship inside the HTML: first paint needs one request, not two.
		inlineStylesheets: 'always',
	},
	// Compression drops line breaks next to inline tags, gluing words together.
	compressHTML: false,
	// Fetch a page when its link is hovered or focused, so the click is instant.
	prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
	// Resized WebP copies of post images; see scripts/post-images.mjs.
	integrations: [postImages()],
	vite: { plugins: [katexWoff2Only] },
	markdown: {
		// Syntax colors come from --astro-code-* variables in prose.css,
		// so code blocks share the site palette.
		shikiConfig: { theme: 'css-variables' },
	},
});
