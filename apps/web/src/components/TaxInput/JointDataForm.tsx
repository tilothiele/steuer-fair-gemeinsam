'use client';

import type { JointTaxData } from '@steuer-fair/shared';

interface JointDataFormProps {
	jointData: JointTaxData;
	onJointDataChange: (jointData: JointTaxData) => void;
	calculationMode: 'manual' | 'calculated';
}

export const JointDataForm = ({
	jointData,
	onJointDataChange,
	calculationMode,
}: JointDataFormProps) => {
	const handleChange = (field: keyof JointTaxData, value: number) => {
		onJointDataChange({
			...jointData,
			[field]: value,
		});
	};

	const assessedLocked = calculationMode === 'calculated';

	return (
		<div className="field-stack">
			<h2>Gemeinsame Veranlagung</h2>
			<p className="section-lead">
				Die Werte der Zusammenveranlagung, einmal für beide Personen.
			</p>

			<div>
				<label className="form-label" htmlFor="gsek">
					Gemeinsames steuerpflichtiges Einkommen
				</label>
				<input
					id="gsek"
					type="number"
					value={jointData.gsek || ''}
					onChange={(event) =>
						handleChange('gsek', parseFloat(event.target.value) || 0)
					}
					placeholder="0"
					min="0"
					step="0.01"
					className="input-field"
				/>
				<p className="field-hint">Summe beider Einkommen.</p>
			</div>

			<div className="pair">
				<div>
					<label className="form-label" htmlFor="gfe">
						Einkommensteuer
					</label>
					<input
						id="gfe"
						type="number"
						value={jointData.gfe || ''}
						onChange={(event) =>
							handleChange('gfe', parseFloat(event.target.value) || 0)
						}
						placeholder="0"
						min="0"
						step="0.01"
						disabled={assessedLocked}
						className="input-field"
					/>
				</div>
				<div>
					<label className="form-label" htmlFor="gfs">
						Solidaritätszuschlag
					</label>
					<input
						id="gfs"
						type="number"
						value={jointData.gfs || ''}
						onChange={(event) =>
							handleChange('gfs', parseFloat(event.target.value) || 0)
						}
						placeholder="0"
						min="0"
						step="0.01"
						disabled={assessedLocked}
						className="input-field"
					/>
					<p className="field-hint">Zusammenveranlagung.</p>
				</div>
			</div>
		</div>
	);
};
