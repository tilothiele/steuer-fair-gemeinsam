'use client';

import { useState } from 'react';
import type { User } from '@steuer-fair/shared';
import { ProfileApiService } from '../../services/api';

interface ProfileFormProps {
	user: User;
	onProfileUpdate: (updatedUser: User) => void;
}

function ProfileFields ({
	user,
	onProfileUpdate,
}: ProfileFormProps) {
	const [name, setName] = useState(user.name || '');
	const [steuernummer, setSteuernummer] = useState(user.steuernummer || '');
	const [isLoading, setIsLoading] = useState(false);
	const [message, setMessage] = useState<{
		type: 'success' | 'error';
		text: string;
	} | null>(null);

	const handleSubmit = async (event: React.FormEvent) => {
		event.preventDefault();
		setIsLoading(true);
		setMessage(null);

		try {
			const updatedUser = await ProfileApiService.updateProfile(
				user.loginId,
				name.trim() || undefined,
				steuernummer.trim() || undefined
			);

			onProfileUpdate(updatedUser);
			setMessage({ type: 'success', text: 'Profil gespeichert.' });
		} catch (error) {
			setMessage({
				type: 'error',
				text:
					error instanceof Error
						? error.message
						: 'Profil konnte nicht gespeichert werden.',
			});
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<form onSubmit={handleSubmit} className="field-stack">
			<div>
				<label className="form-label" htmlFor="login-id">
					Login-ID
				</label>
				<input
					id="login-id"
					type="text"
					value={user.loginId}
					disabled
					className="input-field"
				/>
				<p className="field-hint">Kommt aus der Anmeldung.</p>
			</div>

			<div>
				<label className="form-label" htmlFor="profile-name">
					Name
				</label>
				<input
					id="profile-name"
					type="text"
					value={name}
					onChange={(event) => setName(event.target.value)}
					className="input-field"
					placeholder="Vor- und Nachname"
					autoComplete="name"
				/>
			</div>

			<div>
				<label className="form-label" htmlFor="steuernummer">
					Steuernummer
				</label>
				<input
					id="steuernummer"
					type="text"
					value={steuernummer}
					onChange={(event) => setSteuernummer(event.target.value)}
					className="input-field"
					placeholder="Steuernummer"
					inputMode="numeric"
				/>
			</div>

			{message ? (
				<p
					className={
						message.type === 'success'
							? 'form-note form-note-ok'
							: 'form-note form-note-bad'
					}
					role={message.type === 'error' ? 'alert' : 'status'}
				>
					{message.text}
				</p>
			) : null}

			<div>
				<button
					type="submit"
					disabled={isLoading}
					className="btn-primary"
				>
					{isLoading ? 'Speichert…' : 'Profil speichern'}
				</button>
			</div>
		</form>
	);
}

export default function ProfileForm (props: ProfileFormProps) {
	return <ProfileFields key={props.user.loginId} {...props} />;
}
