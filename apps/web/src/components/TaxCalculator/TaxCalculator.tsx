'use client';

import React, { useState, useEffect } from 'react';
import { TaxPartner, TaxCalculationResult, JointTaxData, User } from '@steuer-fair/shared';
import { TaxCalculationService } from '@steuer-fair/shared';
import { TaxPartnerForm } from '../TaxInput/TaxPartnerForm';
import { JointDataForm } from '../TaxInput/JointDataForm';
import { CalculationModeToggle } from '../TaxInput/CalculationModeToggle';
import { PaidAmountsForm } from '../TaxInput/PaidAmountsForm';
import { CalculatedValuesForm } from '../TaxInput/CalculatedValuesForm';
import { TaxCalculationResult as TaxResultComponent } from './TaxCalculationResult';
import { TaxApiService } from '../../services/api';
import { LoadingSpinner } from '../UI/LoadingSpinner';
import { ErrorMessage } from '../UI/ErrorMessage';
import { FileDown } from 'lucide-react';

interface TaxCalculatorProps {
  user?: User;
}

export const TaxCalculator: React.FC<TaxCalculatorProps> = ({ user }) => {
  const [partnerA, setPartnerA] = useState<TaxPartner>({
    id: 'A',
    name: '',
    steuerId: '',
    sek: 0,
    taxClass: 1,
    fee: 0,
    fse: 0,
    gl: 0,
    gve: 0,
    gs: 0
  });

  const [partnerB, setPartnerB] = useState<TaxPartner>({
    id: 'B',
    name: '',
    steuerId: '',
    sek: 0,
    taxClass: 1,
    fee: 0,
    fse: 0,
    gl: 0,
    gve: 0,
    gs: 0
  });

  const [jointData, setJointData] = useState<JointTaxData>({
    gsek: 0,
    gfe: 0,
    gfs: 0,
    calculationMode: 'manual'
  });

  const [calculationMode, setCalculationMode] = useState<'manual' | 'calculated'>('manual');

  const [year, setYear] = useState<number>(2024);

  const [result, setResult] = useState<TaxCalculationResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [pending, setPending] = useState<'save' | 'calc' | 'pdf' | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Abgeleitete Festsetzung bleibt im Formularzustand, weil Speichern,
  // PDF und die Anzeige dieselben Felder lesen.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    // Nur berechnen wenn calculationMode auf 'calculated' steht
    if (calculationMode === 'calculated') {
      // Berechne Steuern für Partner A
      const partnerATaxes = TaxCalculationService.calculateIndividualTax(partnerA);
      setPartnerA(prev => ({
        ...prev,
        fee: partnerATaxes.fee,
        fse: partnerATaxes.fse
      }));

      // Berechne Steuern für Partner B
      const partnerBTaxes = TaxCalculationService.calculateIndividualTax(partnerB);
      setPartnerB(prev => ({
        ...prev,
        fee: partnerBTaxes.fee,
        fse: partnerBTaxes.fse  // ← Tippfehler korrigiert
      }));

      // Berechne gemeinsame Steuern
      const jointTaxes = TaxCalculationService.calculateJointTax(jointData);
      setJointData(prev => ({
        ...prev,
        gfe: jointTaxes.gfe,
        gfs: jointTaxes.gfs
      }));
    }
    // Kein else-Block nötig - bei 'manual' werden die Werte nicht überschrieben
    // Vollständige Partnerobjekte würden die Ableitung neu anstoßen.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [calculationMode, partnerA.sek, partnerB.sek, jointData.gsek]);
  /* eslint-enable react-hooks/set-state-in-effect */

  const handleCalculate = async () => {
    if (!user) {
      setError('Benutzer nicht angemeldet');
      return;
    }

    setLoading(true);
    setPending('calc');
    setError(null);

    try {
      const calculationResult = await TaxApiService.calculateTax(partnerA, partnerB, jointData, year, user.id);
      setResult(calculationResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ein Fehler ist aufgetreten');
    } finally {
      setLoading(false);
      setPending(null);
    }
  };

  const handleSave = async () => {
    if (!user) {
      setError('Benutzer nicht angemeldet');
      return;
    }

    setLoading(true);
    setPending('save');
    setError(null);

    try {
              await TaxApiService.saveTaxData(partnerA, partnerB, jointData, year, user.loginId);
      setError(null);
      // Optional: Erfolgsmeldung anzeigen
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Fehler beim Speichern');
    } finally {
      setLoading(false);
      setPending(null);
    }
  };

  // Lade Daten beim Jahrwechsel
  useEffect(() => {
    if (user) {
      const loadData = async () => {
        try {
          const savedData = await TaxApiService.loadTaxData(user.loginId, year);
          if (savedData) {
            setPartnerA(savedData.partnerA);
            setPartnerB(savedData.partnerB);
            setJointData(savedData.jointData);
          } else {
            // Keine Daten für dieses Jahr - Formular zurücksetzen
            setPartnerA({
              id: 'A',
              name: '',
              steuerId: '',
              sek: 0,
              taxClass: 1,
              fee: 0,
              fse: 0,
              gl: 0,
              gve: 0,
              gs: 0
            });
            setPartnerB({
              id: 'B',
              name: '',
              steuerId: '',
              sek: 0,
              taxClass: 1,
              fee: 0,
              fse: 0,
              gl: 0,
              gve: 0,
              gs: 0
            });
            setJointData({
              gsek: 0,
              gfe: 0,
              gfs: 0,
              calculationMode: 'manual'
            });
          }
        } catch (err) {
          console.error('Fehler beim Laden der Daten:', err);
        }
      };

      loadData();
    }
  }, [year, user]);

  const handleReset = () => {
    setPartnerA({
      id: 'A',
      name: '',
      steuerId: '',
      sek: 0,
      taxClass: 1,
      fee: 0,
      fse: 0,
      gl: 0,
      gve: 0,
      gs: 0
    });
    setPartnerB({
      id: 'B',
      name: '',
      steuerId: '',
      sek: 0,
      taxClass: 1,
      fee: 0,
      fse: 0,
      gl: 0,
      gve: 0,
      gs: 0
    });
    setJointData({
      gsek: 0,
      gfe: 0,
      gfs: 0,
      calculationMode: 'manual'
    });
    setCalculationMode('manual');
    setYear(2024);
    setResult(null);
    setError(null);
  };

  const handlePdfDownload = async () => {
    if (!user) {
      setError('Benutzer nicht angemeldet');
      return;
    }

    if (!partnerA.sek && !partnerB.sek) {
      setError('Bitte geben Sie mindestens ein steuerpflichtiges Einkommen ein');
      return;
    }

    setLoading(true);
    setPending('pdf');
    setError(null);

    try {
      await TaxApiService.downloadPdf(
        partnerA,
        partnerB,
        jointData,
        year,
        user.loginId
      );
    } catch (error) {
      setError(error instanceof Error ? error.message : 'PDF-Download fehlgeschlagen');
    } finally {
      setLoading(false);
      setPending(null);
    }
  };

  const nameA = partnerA.name || 'Partner A';
  const nameB = partnerB.name || 'Partner B';

  return (
    <div className="ledger">
      <header className="ledger-head">
        <div>
          <h1>Veranlagung {year}</h1>
          <p>
            Tragen Sie beide Bescheide ein. Die gemeinsame Steuer wird
            nach dem Anteil der festgesetzten Beträge geteilt.
          </p>
          {user?.steuernummer ? (
            <p className="tax-id">Steuernummer {user.steuernummer}</p>
          ) : null}
        </div>
        <div className="year-field">
          <label className="form-label" htmlFor="veranlagungsjahr">
            Jahr
          </label>
          <select
            id="veranlagungsjahr"
            value={year}
            onChange={(event) => setYear(parseInt(event.target.value, 10))}
            className="input-field"
          >
            {[2024, 2023, 2022, 2021, 2020].map((yearOption) => (
              <option key={yearOption} value={yearOption}>
                {yearOption}
              </option>
            ))}
          </select>
        </div>
      </header>

      <CalculationModeToggle
        mode={calculationMode}
        onModeChange={setCalculationMode}
      />
      <p className={calculationMode === 'calculated' ? 'note-warn' : 'note'}>
        {calculationMode === 'manual'
          ? 'Einkommensteuer und Solidaritätszuschlag übernehmen Sie aus dem Bescheid.'
          : 'Die Näherung nutzt eine grobe Formel mit dem Grundfreibetrag 2024. Sie ersetzt den Bescheid nicht.'}
      </p>

      <section className="section-block">
        <h2>Personen</h2>
        <div className="pair">
          <div className="pair-col pair-a">
            <TaxPartnerForm
              partner={partnerA}
              onPartnerChange={setPartnerA}
              title={nameA}
              calculationMode={calculationMode}
            />
          </div>
          <div className="pair-col pair-b">
            <TaxPartnerForm
              partner={partnerB}
              onPartnerChange={setPartnerB}
              title={nameB}
              calculationMode={calculationMode}
            />
          </div>
        </div>
      </section>

      <section className="joint-band">
        <JointDataForm
          jointData={jointData}
          onJointDataChange={setJointData}
          calculationMode={calculationMode}
        />
      </section>

      <section className="section-block">
        <h2>Bereits gezahlt</h2>
        <p className="section-lead">
          Lohnsteuer, Vorauszahlungen und Solidaritätszuschlag, die schon
          geleistet wurden.
        </p>
        <div className="pair">
          <div className="pair-col pair-a">
            <PaidAmountsForm
              partner={partnerA}
              onPartnerChange={setPartnerA}
              title={nameA}
            />
          </div>
          <div className="pair-col pair-b">
            <PaidAmountsForm
              partner={partnerB}
              onPartnerChange={setPartnerB}
              title={nameB}
            />
          </div>
        </div>
      </section>

      <section className="section-block">
        <h2>Zwischenstand</h2>
        <p className="section-lead">
          Festgesetzte Steuer der Einzelveranlagung gegen das bereits
          Gezahlte. Die faire Aufteilung folgt mit der Berechnung.
        </p>
        <div className="pair">
          <div className="pair-col pair-a">
            <CalculatedValuesForm partner={partnerA} title={nameA} />
          </div>
          <div className="pair-col pair-b">
            <CalculatedValuesForm partner={partnerB} title={nameB} />
          </div>
        </div>
      </section>

      <div className="ledger-actions">
        <div className="action-group">
          <button type="button" onClick={handleReset} className="btn-secondary">
            Eingaben leeren
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={loading}
            className="btn-secondary"
          >
            {pending === 'save' ? (
              <>
                <LoadingSpinner size="sm" />
                Speichert…
              </>
            ) : (
              'Speichern'
            )}
          </button>
          <button
            type="button"
            onClick={handlePdfDownload}
            disabled={loading || (!partnerA.sek && !partnerB.sek)}
            className="btn-secondary"
          >
            {pending === 'pdf' ? (
              <>
                <LoadingSpinner size="sm" />
                PDF wird erstellt…
              </>
            ) : (
              <>
                <FileDown className="w-4 h-4" aria-hidden="true" />
                PDF herunterladen
              </>
            )}
          </button>
        </div>
        <button
          type="button"
          onClick={handleCalculate}
          disabled={loading}
          className="btn-primary"
        >
          {pending === 'calc' ? (
            <>
              <LoadingSpinner size="sm" />
              Berechnet…
            </>
          ) : (
            'Aufteilung berechnen'
          )}
        </button>
      </div>

      {error ? <ErrorMessage message={error} /> : null}

      {result ? (
        <TaxResultComponent
          result={result}
          partnerA={partnerA}
          partnerB={partnerB}
          jointData={jointData}
        />
      ) : null}
    </div>
  );
};
