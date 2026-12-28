// Measurements behind /smoltrino.html. The charts and tables read from here.

export type Row = {
	label: string;
	note?: string;
	ours: number;
	theirs: number;
};

// File sizes in GB.
const SIZE = { ours: 3.769939152, theirs: 4.795427584 };

// Correct answers per benchmark, out of `asked`.
const exams = [
	{ topic: 'Knowledge', name: 'MMLU-Pro', asked: 300, ours: 238, theirs: 236 },
	{ topic: '12 languages', name: 'Global-MMLU', asked: 240, ours: 182, theirs: 181 },
	{ topic: 'Instructions', name: 'IFEval', asked: 150, ours: 140, theirs: 139 },
	{ topic: 'Fact recall', name: 'TriviaQA', asked: 150, ours: 68, theirs: 69 },
	{ topic: 'Maths', name: 'MATH-500', asked: 100, ours: 95, theirs: 98 },
	{ topic: 'Coding', name: 'HumanEval+', asked: 100, ours: 89, theirs: 92 },
	{ topic: 'Tool calls', name: 'BFCL', asked: 200, ours: 187, theirs: 193 },
];

export const scores: Row[] = exams.map((e) => ({
	label: e.topic,
	note: `${e.name}, ${e.asked} questions`,
	ours: (100 * e.ours) / e.asked,
	theirs: (100 * e.theirs) / e.asked,
}));

const mean = (side: 'ours' | 'theirs') =>
	scores.reduce((sum, s) => sum + s[side], 0) / scores.length;

// Benchmark points per GB of file.
export const density: Row[] = [
	{
		label: 'All seven',
		note: 'average',
		ours: mean('ours') / SIZE.ours,
		theirs: mean('theirs') / SIZE.theirs,
	},
	...exams.map((e, i) => ({
		label: e.name,
		ours: scores[i].ours / SIZE.ours,
		theirs: scores[i].theirs / SIZE.theirs,
	})),
];

// Tokens per second.
export const nearlyFull: Row[] = [
	{ label: '7.5 GB free', ours: 97.6, theirs: 88.0 },
	{ label: '6.8 GB free', ours: 85.3, theirs: 74.8 },
	{ label: '6.2 GB free', ours: 74.5, theirs: 66.0 },
];

export const writing: Row[] = [
	{ label: 'One chat', note: 'no guessing ahead', ours: 139.8, theirs: 136.2 },
	{ label: 'One chat', note: 'with speculative decoding helper head', ours: 217.5, theirs: 207.8 },
	{ label: '4 chats together', ours: 251.7, theirs: 232.0 },
	{ label: '8 chats together', ours: 311.6, theirs: 335.2 },
];

// Peak graphics memory, measured in MiB, shown in GB.
const gb = (mib: number) => (mib * 1.048576) / 1000;

export const peakMemory: Row[] = [
	{ label: 'One chat', note: 'room for 40,960 tokens', ours: gb(6456), theirs: gb(10554) },
	{ label: 'One chat with speculative decoding helper head', note: 'room for 32,768 tokens', ours: gb(6022), theirs: gb(10856) },
	{ label: '8 chats', note: 'room for 32,768 tokens each', ours: gb(7850), theirs: gb(11296) },
];

export const speedTable = [
	['RTX 5070', '139.4', '145.1', '138.8', '142.5'],
	['Laptop processor', '6.8', '8.4', '6.8', '8.3'],
];

export const memoryTable = [
	['Experts', '3.26 GB', '4.28 GB'],
	['Rest of the model', '0.83 GB', '0.83 GB'],
	['Chat history', '0.21 GB', '0.21 GB'],
	['Work space and driver', '0.39 GB', '0.42 GB'],
];

export const memoryTotals = [
	['Total after loading', '4.69 GB', '5.74 GB'],
	['Peak while writing', '4.72 GB', '5.77 GB'],
];

export const raceTable = [
	['Writing, one chat', '139.8 tokens/s', '136.2 tokens/s', 'smolcore'],
	['Writing, one chat with speculative decoding helper head', '217.5 tokens/s', '207.8 tokens/s', 'smolcore'],
	['Writing, 4 chats', '251.7 tokens/s', '232.0 tokens/s', 'smolcore'],
	['Writing, 8 chats', '311.6 tokens/s', '335.2 tokens/s', 'Fermion'],
	['First word, one chat', '0.075 s', '0.069 s', 'Fermion'],
	['First word, slowest of 4 chats', '0.178 s', '0.240 s', 'smolcore'],
	['First word, slowest of 8 chats', '0.338 s', '0.357 s', 'not decided'],
	['Reading 2,048 tokens', '1.01 s', '0.42 s', 'Fermion'],
	['Reading 8,192 tokens', '4.15 s', '1.67 s', 'Fermion'],
	['Reading 32,768 tokens', '18.1 s', '7.44 s', 'Fermion'],
];
