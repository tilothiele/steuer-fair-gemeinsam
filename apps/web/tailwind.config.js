/** @type {import('tailwindcss').Config} */
module.exports = {
	content: [
		'./src/pages/**/*.{js,ts,jsx,tsx,mdx}',
		'./src/components/**/*.{js,ts,jsx,tsx,mdx}',
		'./src/app/**/*.{js,ts,jsx,tsx,mdx}',
	],
	theme: {
		extend: {
			colors: {
				ink: '#1a2421',
				sheet: '#e4ebe6',
				paper: '#f7faf8',
				rule: '#c5d1c9',
				pine: '#1b4d42',
				indigo: '#3e4c7a',
				credit: '#14634a',
				debit: '#8e2f2f',
			},
			fontFamily: {
				sans: ['var(--font-plex)', 'Segoe UI', 'sans-serif'],
				display: ['var(--font-literata)', 'Georgia', 'serif'],
			},
		},
	},
	plugins: [],
};
