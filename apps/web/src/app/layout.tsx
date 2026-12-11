import type { Metadata, Viewport } from 'next';
import { IBM_Plex_Sans, Literata } from 'next/font/google';
import './globals.css';

const literata = Literata({
	subsets: ['latin', 'latin-ext'],
	display: 'swap',
	variable: '--font-literata',
});

const plex = IBM_Plex_Sans({
	subsets: ['latin', 'latin-ext'],
	weight: ['400', '500', '600'],
	display: 'swap',
	variable: '--font-plex',
});

export const metadata: Metadata = {
	title: 'Steuer fair gemeinsam',
	description:
		'Faire Aufteilung von Steuererstattungen bei gemeinsamer Veranlagung',
	keywords: [
		'Steuer',
		'Ehegatten',
		'gemeinsame Veranlagung',
		'Steuerersparnis',
		'fair',
	],
	authors: [{ name: 'Steuer Fair Team' }],
	icons: {
		icon: '/favicon.svg',
		shortcut: '/favicon.svg',
		apple: '/icon.svg',
	},
};

export const viewport: Viewport = {
	width: 'device-width',
	initialScale: 1,
	themeColor: '#e4ebe6',
};

export default function RootLayout ({
	children,
}: {
	children: React.ReactNode;
}) {
	return (
		<html lang="de" className={`${literata.variable} ${plex.variable}`}>
			<body>{children}</body>
		</html>
	);
}
