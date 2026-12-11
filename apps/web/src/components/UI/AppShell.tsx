'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import {
	getUserEmail,
	getUsername,
	logout,
} from '../../config/keycloak';
import Logo from './Logo';

interface AppShellProps {
	onLogout: () => void;
	children: ReactNode;
}

export function AppShell ({ onLogout, children }: AppShellProps) {
	const pathname = usePathname();
	const username = getUsername();
	const email = getUserEmail();

	const handleLogout = () => {
		logout();
		onLogout();
	};

	return (
		<div className="app-shell">
			<a className="skip-link" href="#inhalt">
				Zum Inhalt
			</a>
			<header className="app-header">
				<div className="app-header-inner">
					<Link href="/" className="brand">
						<Logo className="brand-logo" />
						<span className="brand-name">Steuer fair gemeinsam</span>
					</Link>
					<div className="app-user">
						<div>
							<p>{username}</p>
							{email ? <p className="user-email">{email}</p> : null}
						</div>
						<nav className="app-nav" aria-label="Konto">
							<Link
								href="/profile"
								aria-current={
									pathname === '/profile' ? 'page' : undefined
								}
							>
								Profil
							</Link>
							<button type="button" onClick={handleLogout}>
								Abmelden
							</button>
						</nav>
					</div>
				</div>
			</header>
			<main id="inhalt" className="app-main">
				{children}
			</main>
			<footer className="app-footer">
				<div className="app-footer-inner">
					<p>
						Die Aufteilung ist eine Orientierung. Den Bescheid
						erlässt das Finanzamt.
					</p>
					<p>© 2026 Steuer fair gemeinsam</p>
				</div>
			</footer>
		</div>
	);
}
