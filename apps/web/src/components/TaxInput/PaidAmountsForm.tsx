'use client';

import type { TaxPartner } from '@steuer-fair/shared';

interface PaidAmountsFormProps {
	partner: TaxPartner;
	onPartnerChange: (partner: TaxPartner) => void;
	title: string;
}

export const PaidAmountsForm = ({
	partner,
	onPartnerChange,
	title,
}: PaidAmountsFormProps) => {
	const handleChange = (
		field: keyof TaxPartner,
		value: string | number
	) => {
		onPartnerChange({
			...partner,
			[field]: value,
		});
	};

	return (
		<div className="field-stack">
			<h3 className="partner-name">{title}</h3>

			<div>
				<label className="form-label" htmlFor={`${partner.id}-gl`}>
					Lohnsteuer
				</label>
				<input
					id={`${partner.id}-gl`}
					type="number"
					value={partner.gl || ''}
					onChange={(event) =>
						handleChange('gl', parseFloat(event.target.value) || 0)
					}
					placeholder="0"
					min="0"
					step="0.01"
					className="input-field"
				/>
			</div>

			<div>
				<label className="form-label" htmlFor={`${partner.id}-gve`}>
					Vorauszahlungen
				</label>
				<input
					id={`${partner.id}-gve`}
					type="number"
					value={partner.gve || ''}
					onChange={(event) =>
						handleChange('gve', parseFloat(event.target.value) || 0)
					}
					placeholder="0"
					min="0"
					step="0.01"
					className="input-field"
				/>
			</div>

			<div>
				<label className="form-label" htmlFor={`${partner.id}-gs`}>
					Solidaritätszuschlag
				</label>
				<input
					id={`${partner.id}-gs`}
					type="number"
					value={partner.gs || ''}
					onChange={(event) =>
						handleChange('gs', parseFloat(event.target.value) || 0)
					}
					placeholder="0"
					min="0"
					step="0.01"
					className="input-field"
				/>
			</div>
		</div>
	);
};
