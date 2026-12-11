'use client';

interface CalculationModeToggleProps {
	mode: 'manual' | 'calculated';
	onModeChange: (mode: 'manual' | 'calculated') => void;
}

export const CalculationModeToggle = ({
	mode,
	onModeChange,
}: CalculationModeToggleProps) => {
	return (
		<div
			className="mode-switch"
			role="radiogroup"
			aria-label="Herkunft der Steuerbeträge"
		>
			<button
				type="button"
				role="radio"
				aria-checked={mode === 'manual'}
				className={
					mode === 'manual' ? 'mode-choice is-active' : 'mode-choice'
				}
				onClick={() => onModeChange('manual')}
			>
				Aus dem Bescheid
			</button>
			<button
				type="button"
				role="radio"
				aria-checked={mode === 'calculated'}
				className={
					mode === 'calculated'
						? 'mode-choice is-active'
						: 'mode-choice'
				}
				onClick={() => onModeChange('calculated')}
			>
				Näherung
			</button>
		</div>
	);
};
