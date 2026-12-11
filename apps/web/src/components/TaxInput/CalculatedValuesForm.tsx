'use client';

import { TaxCalculationService, type TaxPartner } from '@steuer-fair/shared';
import { balanceClass, formatBalance, formatCurrency } from '../../utils/formatters';

interface CalculatedValuesFormProps {
	partner: TaxPartner;
	title: string;
}

export const CalculatedValuesForm = ({
	partner,
	title,
}: CalculatedValuesFormProps) => {
	const displayValues =
		TaxCalculationService.calculatePartnerDisplayValues(partner);

	return (
		<div>
			<h3 className="partner-name">{title}</h3>
			<dl className="figure-list">
				<div>
					<dt>Festgesetzt</dt>
					<dd>{formatCurrency(displayValues.haetteZahlenMuessen)}</dd>
				</div>
				<div>
					<dt>Gezahlt</dt>
					<dd>{formatCurrency(displayValues.hatGezahlt)}</dd>
				</div>
				<div>
					<dt>Differenz</dt>
					<dd className={balanceClass(displayValues.differenz)}>
						{formatBalance(displayValues.differenz)}
					</dd>
				</div>
			</dl>
		</div>
	);
};
