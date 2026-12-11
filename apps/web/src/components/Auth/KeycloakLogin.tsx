'use client';

import { useState, type ReactNode } from 'react';
import {
	getLoginId,
	getUserEmail,
	getUsername,
	initKeycloak,
	isAuthenticated,
	login,
} from '../../config/keycloak';
import Logo from '../UI/Logo';

interface KeycloakLoginProps {
	onLogin: (user: {
		id: string;
		loginId: string;
		name: string;
		email: string;
	}) => void;
}

function Gate ({ children }: { children: ReactNode }) {
	return (
		<div className="gate">
			<section className="gate-pane gate-brand">
				<Logo className="brand-logo" />
				<h1>Steuer fair gemeinsam</h1>
				<p>Zwei Bescheide, ein Anteil je Person.</p>
			</section>
			<div className="gate-split" aria-hidden="true">
				<span className="gate-split-a" />
				<span className="gate-split-b" />
			</div>
			<section className="gate-pane gate-action">{children}</section>
		</div>
	);
}

export const KeycloakLogin = ({ onLogin }: KeycloakLoginProps) => {
	const [error, setError] = useState<string | null>(null);

	const handleLogin = async () => {
		try {
			setError(null);
			const authenticated = await initKeycloak();

			if (authenticated || isAuthenticated()) {
				onLogin({
					id: 'keycloak-user',
					loginId: getLoginId(),
					name: getUsername(),
					email: getUserEmail(),
				});
				return;
			}

			login();
		} catch (err) {
			console.error('Authentifizierungsfehler:', err);
			setError(
				'Die Anmeldung ist fehlgeschlagen. Versuchen Sie es erneut.'
			);
		}
	};

	return (
		<Gate>
			{error ? (
				<>
					<h2>Anmeldung nicht möglich</h2>
					<p className="note-warn">{error}</p>
					<button
						type="button"
						onClick={handleLogin}
						className="btn-primary"
					>
						Erneut versuchen
					</button>
				</>
			) : (
				<>
					<h2>Anmelden</h2>
					<p>
						Sie gelangen zur Anmeldung. Danach können Sie die
						Veranlagung öffnen.
					</p>
					<button
						type="button"
						onClick={handleLogin}
						className="btn-primary"
					>
						Anmelden
					</button>
				</>
			)}
		</Gate>
	);
};
