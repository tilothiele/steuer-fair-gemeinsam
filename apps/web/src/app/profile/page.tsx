'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { User } from '@steuer-fair/shared';
import ProfileForm from '../../components/Profile/ProfileForm';
import { AppShell } from '../../components/UI/AppShell';
import {
	getLoginId,
	getUsername,
	initKeycloak,
	isAuthenticated,
} from '../../config/keycloak';
import { ProfileApiService } from '../../services/api';

export default function ProfilePage () {
	const router = useRouter();
	const [user, setUser] = useState<User | null>(null);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		const initializeAuth = async () => {
			try {
				await initKeycloak();

				if (!isAuthenticated()) {
					router.replace('/');
					return;
				}

				const loginId = getLoginId();

				try {
					const dbUser = await ProfileApiService.getProfile(loginId);

					if (dbUser) {
						setUser({
							...dbUser,
							name: dbUser.name || getUsername(),
							loginId: dbUser.loginId || loginId,
						});
					} else {
						setUser({
							id: 'keycloak-user',
							loginId,
							name: getUsername(),
							steuernummer: undefined,
							createdAt: new Date(),
							lastLogin: new Date(),
						});
					}
				} catch (dbError) {
					console.warn(
						'Fehler beim Laden des Profils aus der Datenbank:',
						dbError
					);
					setUser({
						id: 'keycloak-user',
						loginId,
						name: getUsername(),
						steuernummer: undefined,
						createdAt: new Date(),
						lastLogin: new Date(),
					});
				}
			} catch (error) {
				console.error('Fehler bei der Authentifizierung:', error);
				router.replace('/');
			} finally {
				setLoading(false);
			}
		};

		initializeAuth();
	}, [router]);

	if (loading) {
		return (
			<div className="status-screen">
				<p>Profil wird geladen.</p>
			</div>
		);
	}

	if (!user) {
		return null;
	}

	return (
		<AppShell onLogout={() => { router.push('/'); }}>
			<header className="profile-head">
				<div>
					<h1>Profil</h1>
					<p>
						Name und Steuernummer stehen auf dem Bescheid und in
						der Berechnung.
					</p>
				</div>
				<nav className="profile-links" aria-label="Profil">
					<Link className="text-link" href="/">
						Zur Berechnung
					</Link>
					<a
						className="text-link"
						href="https://auth.swingdog.home64.de/realms/TTSOFT/account/"
						target="_blank"
						rel="noopener noreferrer"
					>
						Konto bei der Anmeldung
					</a>
				</nav>
			</header>

			<div className="profile-grid">
				<ProfileForm user={user} onProfileUpdate={setUser} />
				<aside className="profile-aside">
					<h2>Steuernummer</h2>
					{user.steuernummer ? (
						<>
							<p className="tax-figure">{user.steuernummer}</p>
							<p>
								Sie erscheint über dem Veranlagungsjahr.
							</p>
						</>
					) : (
						<p>Noch keine Steuernummer. Tragen Sie sie links ein.</p>
					)}
				</aside>
			</div>
		</AppShell>
	);
}
