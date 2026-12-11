'use client';

import {
	type JointTaxData,
	type TaxCalculationResult as TaxCalculationResultType,
	type TaxPartner,
} from '@steuer-fair/shared';
import { Download } from 'lucide-react';
import {
	balanceClass,
	formatBalance,
	formatCurrency,
} from '../../utils/formatters';

interface TaxCalculationResultProps {
	result: TaxCalculationResultType;
	partnerA: TaxPartner;
	partnerB: TaxPartner;
	jointData: JointTaxData;
}

interface PartnerColumnProps {
	partner: TaxPartner;
	partnerResult: {
		haetteZahlenMuessen: number;
		mussNunZahlen: number;
		hatGezahlt: number;
		differenz: number;
	};
	partnerName: string;
	share: number;
	tone: 'a' | 'b';
}

const formatShare = (share: number) =>
	`${(share * 100).toLocaleString('de-DE', {
		minimumFractionDigits: 1,
		maximumFractionDigits: 1,
	})} %`;

const PartnerColumn = ({
	partner,
	partnerResult,
	partnerName,
	share,
	tone,
}: PartnerColumnProps) => {
	const name = partner.name || partnerName;

	return (
		<div className={tone === 'a' ? 'pair-col pair-a' : 'pair-col pair-b'}>
			<h3 className="partner-name">{name}</h3>
			<p className="share">{formatShare(share)} der gemeinsamen Steuer</p>
			<dl className="figure-list">
				<div>
					<dt>Hätte einzeln zahlen müssen</dt>
					<dd>{formatCurrency(partnerResult.haetteZahlenMuessen)}</dd>
				</div>
				<div>
					<dt>Anteil an der gemeinsamen Steuer</dt>
					<dd>{formatCurrency(partnerResult.mussNunZahlen)}</dd>
				</div>
				<div>
					<dt>Bereits gezahlt</dt>
					<dd>{formatCurrency(partnerResult.hatGezahlt)}</dd>
				</div>
				<div>
					<dt>Differenz</dt>
					<dd className={balanceClass(partnerResult.differenz)}>
						{formatBalance(partnerResult.differenz)}
					</dd>
				</div>
			</dl>
		</div>
	);
};

export const TaxCalculationResult = ({
	result,
	partnerA,
	partnerB,
	jointData,
}: TaxCalculationResultProps) => {
	const handleExport = () => {
		const data = {
			partnerA: { name: partnerA.name || 'Partner A', ...partnerA },
			partnerB: { name: partnerB.name || 'Partner B', ...partnerB },
			jointData,
			calculation: result,
			timestamp: new Date().toISOString(),
		};

		const blob = new Blob([JSON.stringify(data, null, 2)], {
			type: 'application/json',
		});
		const url = URL.createObjectURL(blob);
		const anchor = document.createElement('a');
		anchor.href = url;
		anchor.download = `steuer-berechnung-${
			new Date().toISOString().split('T')[0]
		}.json`;
		document.body.appendChild(anchor);
		anchor.click();
		document.body.removeChild(anchor);
		URL.revokeObjectURL(url);
	};

	const nameA = partnerA.name || 'Partner A';
	const nameB = partnerB.name || 'Partner B';

	return (
		<section className="result-block" aria-live="polite">
			{result.plausibilityCheck ? (
				<>
					<p className="result-amount">{formatCurrency(result.gzz)}</p>
					<p className="result-caption">
						gemeinsam zu zahlen, geteilt nach der festgesetzten Steuer
					</p>
					<div
						className="split-track"
						role="img"
						aria-label={`${nameA} ${formatShare(result.factorA)}, ${nameB} ${formatShare(result.factorB)}`}
					>
						<div
							className="split-a"
							style={{ width: `${result.factorA * 100}%` }}
						/>
						<div
							className="split-b"
							style={{ width: `${result.factorB * 100}%` }}
						/>
					</div>
					<div className="pair">
						<PartnerColumn
							partner={partnerA}
							partnerResult={result.partnerA}
							partnerName="Partner A"
							share={result.factorA}
							tone="a"
						/>
						<PartnerColumn
							partner={partnerB}
							partnerResult={result.partnerB}
							partnerName="Partner B"
							share={result.factorB}
							tone="b"
						/>
					</div>
					<dl className="figure-row">
						<div>
							<dt>Einkommen {nameA}</dt>
							<dd>{formatCurrency(partnerA.sek)}</dd>
						</div>
						<div>
							<dt>Einkommen {nameB}</dt>
							<dd>{formatCurrency(partnerB.sek)}</dd>
						</div>
						<div>
							<dt>Gemeinsames Einkommen</dt>
							<dd>{formatCurrency(jointData.gsek)}</dd>
						</div>
					</dl>
				</>
			) : (
				<>
					<h2>Aufteilung nicht möglich</h2>
					<p className="note-warn">{result.plausibilityError}</p>
				</>
			)}

			<button
				type="button"
				onClick={handleExport}
				className="btn-secondary result-export"
			>
				<Download className="w-4 h-4" aria-hidden="true" />
				JSON herunterladen
			</button>
		</section>
	);
};
