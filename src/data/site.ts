// The site's pages and profiles, shared by the Front Panel and the home card.
import type { IconName } from '../components/Icon.astro';

/**
 * Pages are workspaces: each has its own backdrop (public/cde/<backdrop>.webp)
 * over one of the palette's workspace colours. Everything under `route/`
 * belongs to the same workspace. `onCard` also puts it on the home card.
 */
export const pages: {
	href: string;
	route: string;
	label: string;
	icon: IconName;
	backdrop: string;
	colour: 'ws3' | 'ws5' | 'ws6' | 'ws7';
	onCard?: boolean;
}[] = [
	{ href: '/', route: '', label: 'home', icon: 'files', backdrop: 'waterdrops', colour: 'ws3' },
	{ href: '/posts.html', route: 'posts', label: 'posts', icon: 'files', backdrop: 'knitlight', colour: 'ws5', onCard: true },
	{ href: '/hackathons.html', route: 'hackathons', label: 'hackathons', icon: 'run', backdrop: 'sprinkles', colour: 'ws7', onCard: true },
	{ href: '/smoltrino.html', route: 'smoltrino', label: 'smoltrino', icon: 'gears', backdrop: 'lattice', colour: 'ws6' },
	{ href: '/quotes.html', route: 'quotes', label: 'quotes', icon: 'notepad', backdrop: 'ricepaper', colour: 'ws6', onCard: true },
];

export const resume = { href: '/resume.pdf', label: 'resume', icon: 'printer' as IconName };

export const profiles: { href: string; label: string; icon: IconName; rel?: string }[] = [
	{ href: 'https://github.com/justanotherinternetguy', label: 'GitHub', icon: 'builder' },
	{ href: 'https://mastodon.social/@justanotherinternetguy', label: 'Mastodon', icon: 'mail', rel: 'me' },
	{ href: 'https://x.com/avidlinuxusr', label: 'X', icon: 'compose' },
];

/** Attributes for a link that opens in a new tab. */
export const newTab = (rel?: string) => ({
	target: '_blank',
	rel: [rel, 'noopener noreferrer'].filter(Boolean).join(' '),
});
