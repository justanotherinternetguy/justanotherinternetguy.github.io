// Colour palettes for the Style Manager, straight from CDE
// (cde/programs/palettes/*.dp). Each lists its eight colour sets in CDE's
// order, and src/utils/motif.ts works out the shading of every one:
//   1  frame of the active window     5  backdrop
//   2  other frames, window bodies    6  backdrop
//   3  backdrop                       7  backdrop
//   4  text areas                     8  the Front Panel
// The first palette is the one new visitors get.
export const palettes = {
	Crimson: ['#b24d7a', '#aeb2c3', '#718ba5', '#fff7e9', '#68a6a0', '#8dadc7', '#d39798', '#9793b5'],
	Default: ['#eda870', '#999999', '#8998aa', '#686f82', '#c6b2a8', '#4992a7', '#b7878d', '#93abbf'],
	Delphinium: ['#85c4ed', '#c8c8c8', '#858cd9', '#ffffe6', '#78b4be', '#5586c3', '#ba9d91', '#90a0be'],
	DarkGold: ['#b89663', '#7a7c7f', '#535570', '#ffffe2', '#a8a8a8', '#799ca1', '#867fb5', '#6b94b2'],
	Desert: ['#e5b793', '#c2bba7', '#8c8f98', '#fdfdfa', '#9faeb5', '#6f98a2', '#739ebd', '#c4929b'],
	Grass: ['#d4c77d', '#bec6b7', '#5e9c7b', '#e2f3e2', '#a4a9aa', '#90a793', '#60879e', '#829694'],
	SkyRed: ['#cc686f', '#afc0c2', '#6da7b4', '#e1ebe1', '#6e91aa', '#8b979f', '#b7b58d', '#5e84b9'],
	PBNJ: ['#b65c61', '#d9c1b2', '#dea17f', '#f1e3d2', '#c69076', '#cba08d', '#9e86b5', '#ebd7bf'],
	Lilac: ['#d3d178', '#a5a5ac', '#a692b7', '#c3c3c9', '#a5a5ac', '#c6b1b1', '#c2c2d2', '#917e9f'],
	Golden: ['#faad49', '#4d648d', '#be826f', '#47634f', '#757ca6', '#3d7777', '#2b7985', '#b1705f'],
	NorthernSky: ['#a47591', '#1b5d6c', '#0c5a87', '#00577a', '#41525c', '#4b7b82', '#27708b', '#3d407c'],
	GrayScale: ['#c3c3c3', '#787777', '#bdbdbd', '#949493', '#bcbcbc', '#939393', '#7f7f7f', '#939393'],
} as const satisfies Record<string, readonly string[]>;

export type PaletteName = keyof typeof palettes;
export const defaultPalette = Object.keys(palettes)[0] as PaletteName;
