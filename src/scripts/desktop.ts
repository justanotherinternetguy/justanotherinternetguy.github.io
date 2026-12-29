// Extras on top of a page that works without them: the Style Manager's
// choices, the clock and date, drawers that close from outside, and windows
// that take focus, move, minimize and maximize.
const root = document.documentElement;
const $$ = <T extends HTMLElement>(sel: string, from: ParentNode = document) => [...from.querySelectorAll<T>(sel)];
const save = (key: string, value: string) => {
	try {
		localStorage.setItem(key, value);
	} catch {}
};

// ── Style Manager ──
const radios = $$<HTMLInputElement>('input[name="palette"]');
for (const radio of radios) {
	if (root.dataset.palette) radio.checked = radio.value === root.dataset.palette;
	radio.addEventListener('change', () => {
		root.dataset.palette = radio.value;
		save('palette', radio.value);
	});
}
// A saved palette that no longer exists: back to the default.
if (radios.length && !radios.some((r) => r.checked)) {
	radios[0].checked = true;
	delete root.dataset.palette;
}
const motion = document.querySelector<HTMLInputElement>('#motion');
if (motion) {
	motion.checked = root.dataset.motion !== 'off';
	motion.addEventListener('change', () => {
		if (motion.checked) delete root.dataset.motion;
		else root.dataset.motion = 'off';
		save('motion', motion.checked ? 'on' : 'off');
	});
}

// ── Clock and calendar, redrawn on the minute ──
const hour = document.querySelector<SVGElement>('.hand-h');
const minute = document.querySelector<SVGElement>('.hand-m');
const month = document.querySelector('.fp-month');
const day = document.querySelector('.fp-day');
if (hour && minute && month && day) {
	const tick = () => {
		const now = new Date();
		const m = now.getMinutes();
		minute.setAttribute('transform', `rotate(${m * 6} 24 24)`);
		hour.setAttribute('transform', `rotate(${(now.getHours() % 12) * 30 + m / 2} 24 24)`);
		month.textContent = now.toLocaleDateString('en-US', { month: 'short' });
		day.textContent = String(now.getDate());
		setTimeout(tick, 60_050 - (now.getSeconds() * 1000 + now.getMilliseconds()));
	};
	tick();
	hour.closest('svg')!.classList.add('is-set');
}

// ── Drawers close with Escape or a click anywhere else ──
const drawers = $$<HTMLDetailsElement>('.fp-drawer');
document.addEventListener('pointerdown', (e) => {
	for (const d of drawers) if (d.open && !d.contains(e.target as Node)) d.open = false;
});
document.addEventListener('keydown', (e) => {
	if (e.key !== 'Escape') return;
	for (const d of drawers)
		if (d.open) {
			d.open = false;
			d.querySelector('summary')!.focus();
		}
});

// ── Windows ──
const wins = $$('[data-win]');
const activate = (win: HTMLElement) => wins.forEach((w) => w.classList.toggle('is-inactive', w !== win));
let top = 2;
const raise = (win: HTMLElement) => {
	activate(win);
	if (win.style.translate) win.style.zIndex = String(++top);
};
const pick = (e: Event) => {
	const win = (e.target as HTMLElement).closest<HTMLElement>('[data-win]');
	if (win) raise(win);
};
document.addEventListener('pointerdown', pick);
document.addEventListener('focusin', pick);

const winOf = (el: Element) => el.closest<HTMLElement>('[data-win]');
const setMax = (win: HTMLElement, on: boolean) => {
	win.classList.toggle('is-max', on);
	const btn = win.querySelector('.win-max')!;
	btn.setAttribute('aria-label', btn.getAttribute('aria-label')!.replace(/^\w+/, on ? 'Restore' : 'Maximize'));
};
const act: Record<string, (win: HTMLElement) => void> = {
	min(win) {
		setMax(win, false);
		win.classList.add('is-icon');
		const icon = win.querySelector<HTMLElement>('.win-icon')!;
		icon.hidden = false;
		icon.focus({ preventScroll: true });
	},
	max(win) {
		setMax(win, !win.classList.contains('is-max'));
		activate(win);
	},
	restore(win) {
		setMax(win, false);
		if (!win.classList.contains('is-icon')) return;
		win.classList.remove('is-icon');
		win.querySelector<HTMLElement>('.win-icon')!.hidden = true;
		win.querySelector<HTMLElement>('.win-min')!.focus({ preventScroll: true });
	},
};

// The window menu is one popover, shared by whichever window opened it.
const menu = document.querySelector<HTMLElement>('#window-menu')!;
const items = $$<HTMLButtonElement>('button', menu);
let owner: HTMLElement | null = null;
let shut = 0;
act.menu = (win) => {
	// Clicking the button of an open menu has already dismissed it.
	if (owner === win && performance.now() - shut < 250) return;
	owner = win;
	items[0].disabled = !win.classList.contains('is-max');
	items[2].disabled = win.classList.contains('is-max');
	const at = win.querySelector('.win-menu')!.getBoundingClientRect();
	menu.style.left = `${at.left}px`;
	menu.style.top = `${at.bottom + 1}px`;
	menu.showPopover();
	items.find((i) => !i.disabled)!.focus();
};
menu.addEventListener('beforetoggle', (e) => {
	if ((e as ToggleEvent).newState === 'closed') shut = performance.now();
});
menu.addEventListener('keydown', (e) => {
	const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
	if (!step) return;
	e.preventDefault();
	const live = items.filter((i) => !i.disabled);
	const at = live.indexOf(document.activeElement as HTMLButtonElement);
	live[(at + step + live.length) % live.length].focus();
});
document.addEventListener('scroll', () => menu.matches(':popover-open') && menu.hidePopover(), { passive: true });

document.addEventListener('click', (e) => {
	const btn = (e.target as HTMLElement).closest<HTMLElement>('[data-act]');
	if (!btn) return;
	const inMenu = menu.contains(btn);
	const win = inMenu ? owner : winOf(btn);
	if (inMenu) menu.hidePopover();
	if (win) act[btn.dataset.act!]?.(win);
});

// Drag by the title; double-click it to put a moved window back, or to
// maximize one that hasn't moved.
if (matchMedia('(hover: hover) and (pointer: fine) and (min-width: 720px)').matches) {
	const at = new WeakMap<HTMLElement, [number, number]>();
	const handle = (e: Event) => {
		const title = (e.target as HTMLElement).closest('.win-title');
		return title && winOf(title);
	};
	document.addEventListener('pointerdown', (e) => {
		const win = e.button === 0 ? handle(e) : null;
		if (!win || win.classList.contains('is-max')) return;
		e.preventDefault();
		const [ox, oy] = at.get(win) ?? [0, 0];
		const sx = e.clientX - ox;
		const sy = e.clientY - oy;
		let x = ox;
		let y = oy;
		let frame = 0;
		const move = (m: PointerEvent) => {
			x = m.clientX - sx;
			y = m.clientY - sy;
			// One style write per frame, however fast the pointer reports.
			frame ||= requestAnimationFrame(() => {
				frame = 0;
				win.style.translate = `${x}px ${y}px`;
				win.style.zIndex ||= String(++top);
			});
		};
		const drop = () => {
			if (x !== ox || y !== oy) at.set(win, [x, y]);
			removeEventListener('pointermove', move);
			removeEventListener('pointerup', drop);
			removeEventListener('pointercancel', drop);
		};
		addEventListener('pointermove', move, { passive: true });
		addEventListener('pointerup', drop);
		addEventListener('pointercancel', drop);
	});
	document.addEventListener('dblclick', (e) => {
		const win = handle(e);
		if (!win) return;
		if (at.delete(win)) {
			win.style.translate = '';
			win.style.zIndex = '';
		} else act.max(win);
	});
}
