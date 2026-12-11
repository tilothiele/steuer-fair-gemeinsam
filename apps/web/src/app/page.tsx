'use client';

import { useEffect, useState } from 'react';
import { TaxCalculator } from '../components/TaxCalculator/TaxCalculator';
import { KeycloakLogin } from '../components/Auth/KeycloakLogin';
import { AppShell } from '../components/UI/AppShell';
import {
	getLoginId,
	getUserEmail,
	getUsername,
	initKeycloak,
	isAuthenticated,
} from '../config/keycloak';

export default function HomePage () {
	const [user, setUser] = useState<{
		id: string;
		loginId: string;
		name: string;
		email: string;
	} | null>(null);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		const initializeAuth = async () => {
			try {
				if (typeof window === 'undefined') {
					setLoading(false);
					return;
				}

				await initKeycloak();

				if (isAuthenticated()) {
					setUser({
						id: 'keycloak-user',
						loginId: getLoginId(),
						name: getUsername(),
						email: getUserEmail(),
					});
				}
			} catch (error) {
				console.error('Fehler bei der Authentifizierung:', error);
			} finally {
				setLoading(false);
			}
		};

		initializeAuth();
	}, []);

	const handleLogin = (userData: {
		id: string;
		loginId: string;
		name: string;
		email: string;
	}) => {
		setUser(userData);
	};

	const handleLogout = () => {
		setUser(null);
	};

	if (loading) {
		return (
			<div className="status-screen">
				<p>Anmeldung wird geprüft.</p>
			</div>
		);
	}

	if (!user) {
		return <KeycloakLogin onLogin={handleLogin} />;
	}

	return (
		<AppShell onLogout={handleLogout}>
			<TaxCalculator
				user={{
					id: user.id,
					loginId: user.loginId,
					name: user.name,
					createdAt: new Date(),
					lastLogin: new Date(),
				}}
			/>
		</AppShell>
	);
}
