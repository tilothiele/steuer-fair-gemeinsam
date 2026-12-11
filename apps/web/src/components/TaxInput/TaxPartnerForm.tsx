'use client';

import type { TaxPartner } from '@steuer-fair/shared';

interface TaxPartnerFormProps {
	partner: TaxPartner;
	onPartnerChange: (partner: TaxPartner) => void;
	title: string;
	calculationMode: 'manual' | 'calculated';
}

export const TaxPartnerForm = ({
	partner,
	onPartnerChange,
	title,
	calculationMode,
}: TaxPartnerFormProps) => {
	const handleChange = (
		field: keyof TaxPartner,
		value: string | number
	) => {
		onPartnerChange({
			...partner,
			[field]: value,
		});
	};

	const assessedLocked = calculationMode === 'calculated';

	return (
		<div className="field-stack">
			<h3 className="partner-name">{title}</h3>

			<div>
				<label className="form-label" htmlFor={`${partner.id}-name`}>
					Name
				</label>
				<input
					id={`${partner.id}-name`}
					type="text"
					value={partner.name || ''}
					onChange={(event) => handleChange('name', event.target.value)}
					placeholder="Name"
					className="input-field"
					autoComplete="name"
				/>
			</div>

			<div>
				<label className="form-label" htmlFor={`${partner.id}-steuer-id`}>
					Steuer-ID
				</label>
				<input
					id={`${partner.id}-steuer-id`}
					type="text"
					value={partner.steuerId || ''}
					onChange={(event) =>
						handleChange('steuerId', event.target.value)
					}
					placeholder="Steuer-ID"
					className="input-field"
					inputMode="numeric"
				/>
			</div>

			<div>
				<label className="form-label" htmlFor={`${partner.id}-sek`}>
					Steuerpflichtiges Einkommen
				</label>
				<input
					id={`${partner.id}-sek`}
					type="number"
					value={partner.sek || ''}
					onChange={(event) =>
						handleChange('sek', parseFloat(event.target.value) || 0)
					}
					placeholder="0"
					min="0"
					step="0.01"
					className="input-field"
				/>
				<p className="field-hint">Vor Abzügen, aus dem Bescheid.</p>
			</div>

			<div>
				<label className="form-label" htmlFor={`${partner.id}-klasse`}>
					Steuerklasse
				</label>
				<select
					id={`${partner.id}-klasse`}
					value={partner.taxClass || 1}
					onChange={(event) =>
						handleChange('taxClass', parseInt(event.target.value, 10) || 1)
					}
					className="input-field"
				>
					<option value={1}>Steuerklasse 1</option>
					<option value={2}>Steuerklasse 2</option>
					<option value={3}>Steuerklasse 3</option>
					<option value={4}>Steuerklasse 4</option>
					<option value={5}>Steuerklasse 5</option>
					<option value={6}>Steuerklasse 6</option>
				</select>
			</div>

			<div className="assessed field-stack">
				<h3>
					{assessedLocked ? 'Geschätzt' : 'Festgesetzt'}
				</h3>
				<div>
					<label className="form-label" htmlFor={`${partner.id}-fee`}>
						Einkommensteuer
					</label>
					<input
						id={`${partner.id}-fee`}
						type="number"
						value={partner.fee || ''}
						onChange={(event) =>
							handleChange('fee', parseFloat(event.target.value) || 0)
						}
						placeholder="0"
						min="0"
						step="0.01"
						disabled={assessedLocked}
						className="input-field"
					/>
				</div>
				<div>
					<label className="form-label" htmlFor={`${partner.id}-fse`}>
						Solidaritätszuschlag
					</label>
					<input
						id={`${partner.id}-fse`}
						type="number"
						value={partner.fse || ''}
						onChange={(event) =>
							handleChange('fse', parseFloat(event.target.value) || 0)
						}
						placeholder="0"
						min="0"
						step="0.01"
						disabled={assessedLocked}
						className="input-field"
					/>
					<p className="field-hint">Einzelveranlagung.</p>
				</div>
			</div>
		</div>
	);
};
