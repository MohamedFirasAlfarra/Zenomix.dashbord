import React, { useState } from 'react';
import {
  Scale,
  ShieldCheck,
  FileText,
  Building2,
  Mail,
  Trash2,
  Download,
  ClipboardList,
  MapPin,
  BarChart3,
  Sparkles,
  Check,
  X,
} from './icons';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { SECURITY_POLICY } from '../security/policy';
import { exportAuditCsv } from '../security/audit';

/**
 * RECHTLICHE PFLICHTANGABEN
 * -------------------------------------------------------------
 *  - § 5 DDG (ehem. § 5 TMG): Impressumspflicht
 *  - Art. 13 DSGVO: Informationspflicht bei Erhebung
 *  - Art. 30 DSGVO: Verzeichnis von Verarbeitungstätigkeiten
 *  - Art. 7 Abs. 3 DSGVO: Widerruf so einfach wie die Erteilung
 *  - Art. 15/17/20 DSGVO: Auskunft, Löschung, Datenübertragbarkeit
 *
 * ⚠️ Die Angaben unten sind PLATZHALTER. Vor dem Livegang müssen sie mit
 *    den echten Daten der Zenomix Services UG befüllt und anwaltlich
 *    geprüft werden – ein fehlerhaftes Impressum ist abmahnfähig.
 */

type Tab = 'privacy' | 'imprint' | 'register' | 'consent';

const TABS: { id: Tab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'privacy', label: 'Datenschutz', icon: ShieldCheck },
  { id: 'consent', label: 'Einwilligungen', icon: ClipboardList },
  { id: 'register', label: 'Verarbeitungsverzeichnis', icon: FileText },
  { id: 'imprint', label: 'Impressum', icon: Building2 },
];

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <section className="space-y-2">
    <h3 className="text-sm font-bold text-slate-900">{title}</h3>
    <div className="space-y-2 text-xs leading-relaxed text-slate-600">{children}</div>
  </section>
);

export const LegalView: React.FC = () => {
  const { activeCompany,
    fmtDate,
    t
  } = useApp();
  const { consent, grantConsent, withdrawConsent } = useAuth();
  const [tab, setTab] = useState<Tab>('privacy');

  const downloadAudit = () => {
    const csv = exportAuditCsv();
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `zenomix-protokoll-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const consentItems = [
    { key: 'gpsTracking' as const, icon: MapPin, label: 'Standorterfassung (Stempeluhr)' },
    { key: 'analytics' as const, icon: BarChart3, label: 'Anonyme Nutzungsstatistik' },
    { key: 'aiProcessing' as const, icon: Sparkles, label: 'KI-Assistent' },
  ];

  return (
    <div className="space-y-5 view-enter">
      {/* Kopfbereich */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex items-center gap-2.5">
          <span className="rounded-xl border border-blue-100 bg-blue-50 p-2 text-blue-600">
            <Scale className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <h1 className="fluid-title font-bold tracking-tight text-slate-900">
              Datenschutz &amp; Rechtliches
            </h1>
            <p className="mt-0.5 text-xs text-slate-500">
              Transparenz nach DSGVO, BDSG und DDG
            </p>
          </div>
        </div>

        {/* Reiter – auf Mobil horizontal scrollbar */}
        <div className="-mx-5 mt-5 overflow-x-auto px-5 sm:mx-0 sm:px-0 scrollbar-thin">
          <div className="flex min-w-max gap-1.5 rounded-xl bg-slate-100 p-1">
            {TABS.map((tb) => {
              const Icon = tb.icon;
              const active = tb.id === tab;
              return (
                <button
                  key={tb.id}
                  onClick={() => setTab(tb.id)}
                  role="tab"
                  aria-selected={active}
                  className={`flex items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${
                    active ? 'bg-white text-blue-700 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {tb.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Inhalt */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-7">
        {tab === 'privacy' && (
          <div className="max-w-3xl space-y-6">
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
              <strong>Hinweis:</strong> Dieser Text ist eine technische Vorlage und ersetzt keine
              Rechtsberatung. Vor der Veröffentlichung durch eine Fachanwältin oder einen
              Fachanwalt für IT-Recht prüfen lassen.
            </div>

            <Section title="1. Verantwortlicher">
              <p>
                {activeCompany.name}, {activeCompany.address}, {activeCompany.postalCode}{' '}
                {activeCompany.city}, {activeCompany.country}. E-Mail: {activeCompany.email}.
              </p>
            </Section>

            <Section title="2. Zwecke und Rechtsgrundlagen">
              <p>
                Die Verarbeitung von Beschäftigtendaten erfolgt zur Durchführung des
                Beschäftigungsverhältnisses (Art. 6 Abs. 1 lit. b DSGVO i. V. m. § 26 Abs. 1 BDSG),
                zur Erfüllung rechtlicher Pflichten wie Lohnsteuer und Sozialversicherung
                (Art. 6 Abs. 1 lit. c DSGVO) sowie auf Grundlage Ihrer Einwilligung
                (Art. 6 Abs. 1 lit. a DSGVO), soweit gesondert erteilt.
              </p>
            </Section>

            <Section title="3. Arbeitszeiterfassung">
              <p>
                Die Erfassung erfolgt in Umsetzung des EuGH-Urteils vom 14.05.2019 (C-55/18) und
                des BAG-Beschlusses vom 13.09.2022 (1 ABR 22/21). Aufbewahrung der Nachweise:{' '}
                {SECURITY_POLICY.retention.timeRecordsMonths} Monate gemäß § 16 Abs. 2 ArbZG.
              </p>
            </Section>

            <Section title="4. Standortdaten">
              <p>
                Die Standorterfassung ist optional und standardmäßig deaktiviert. Erfasst wird
                ausschließlich ein auf {SECURITY_POLICY.gpsPrecisionDecimals} Nachkommastellen
                gerundeter Koordinatenwert (ca. 110-Meter-Raster) zum Zeitpunkt des Stempelvorgangs.
                Eine dauerhafte Ortung oder Erstellung von Bewegungsprofilen findet nicht statt.
                Bei bestehendem Betriebsrat ist die Einführung nach § 87 Abs. 1 Nr. 6 BetrVG
                mitbestimmungspflichtig.
              </p>
            </Section>

            <Section title="5. Empfänger und Drittlandtransfer">
              <p>
                Es findet keine Übermittlung in Drittländer statt. Externe Schriftarten-CDNs wurden
                bewusst entfernt; sämtliche Ressourcen werden vom eigenen Server ausgeliefert.
              </p>
            </Section>

            <Section title="6. Speicherdauer">
              <ul className="ml-4 list-disc space-y-1">
                <li>Zeiterfassung: {SECURITY_POLICY.retention.timeRecordsMonths} Monate (§ 16 ArbZG)</li>
                <li>Lohnunterlagen: {SECURITY_POLICY.retention.payrollMonths} Monate (§ 257 HGB, GoBD)</li>
                <li>Bewerberdaten: {SECURITY_POLICY.retention.applicantMonths} Monate (AGG-Fristen)</li>
                <li>Zugriffsprotokoll: {SECURITY_POLICY.retention.auditLogMonths} Monate (Art. 32 DSGVO)</li>
              </ul>
            </Section>

            <Section title="7. Ihre Rechte">
              <p>
                Sie haben das Recht auf Auskunft (Art. 15), Berichtigung (Art. 16), Löschung
                (Art. 17), Einschränkung (Art. 18), Datenübertragbarkeit (Art. 20) und Widerspruch
                (Art. 21 DSGVO) sowie das Recht auf Beschwerde bei einer Aufsichtsbehörde
                (Art. 77 DSGVO). Zuständig ist die Landesbeauftragte für den Datenschutz
                Niedersachsen.
              </p>
            </Section>

            <Section title="8. Technische Sicherheitsmaßnahmen (Art. 32 DSGVO)">
              <ul className="ml-4 list-disc space-y-1">
                <li>Rollenbasierte Zugriffskontrolle mit feldbezogener Maskierung sensibler Daten</li>
                <li>Automatische Abmeldung nach {SECURITY_POLICY.idleTimeoutMs / 60000} Minuten Inaktivität</li>
                <li>Protokollierung aller Zugriffe auf personenbezogene Daten</li>
                <li>Schutz vor automatisierten Anmeldeversuchen (Sperre nach {SECURITY_POLICY.maxLoginAttempts} Fehlversuchen)</li>
                <li>Content-Security-Policy und Bereinigung sämtlicher Freitexteingaben</li>
                <li>Mandantentrennung auf Datenebene</li>
              </ul>
            </Section>
          </div>
        )}

        {tab === 'consent' && (
          <div className="max-w-2xl space-y-5">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Erteilte Einwilligungen</h3>
              <p className="mt-1 text-xs text-slate-500">
                {consent.decidedAt
                  ? fmtDate(consent.decidedAt, true)
                  : 'Noch keine Entscheidung getroffen.'}
              </p>
            </div>

            <div className="space-y-2">
              {consentItems.map((item) => {
                const Icon = item.icon;
                const active = consent.purposes[item.key];
                return (
                  <div
                    key={item.key}
                    className="flex items-center gap-3 rounded-xl border border-slate-200 p-3"
                  >
                    <Icon className="h-4 w-4 shrink-0 text-slate-500" />
                    <span className="min-w-0 flex-1 text-xs font-medium text-slate-800">{item.label}</span>
                    <span className={`badge ${active ? 'badge-active' : 'badge-neutral'}`}>
                      {active ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                      {active ? 'Erteilt' : 'Nicht erteilt'}
                    </span>
                    <button
                      onClick={() => grantConsent({ ...consent.purposes, [item.key]: !active })}
                      className="btn btn-secondary compact-touch shrink-0 text-[11px]"
                    >
                      {active ? 'Widerrufen' : 'Erteilen'}
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs leading-relaxed text-slate-600">
                Der Widerruf einer Einwilligung ist jederzeit möglich und wirkt für die Zukunft
                (Art. 7 Abs. 3 DSGVO). Die Rechtmäßigkeit der bis dahin erfolgten Verarbeitung
                bleibt unberührt. Ihnen entstehen durch den Widerruf keine Nachteile.
              </p>
              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                <button onClick={withdrawConsent} className="btn btn-danger">
                  <Trash2 className="h-3.5 w-3.5" />
                  Alle Einwilligungen widerrufen
                </button>
                <button onClick={downloadAudit} className="btn btn-secondary">
                  <Download className="h-3.5 w-3.5" />
                  Zugriffsprotokoll exportieren (Art. 15)
                </button>
              </div>
            </div>
          </div>
        )}

        {tab === 'register' && (
          <div className="max-w-4xl space-y-4">
            <p className="text-xs leading-relaxed text-slate-600">
              Auszug aus dem Verzeichnis von Verarbeitungstätigkeiten nach Art. 30 DSGVO.
              Das vollständige Verzeichnis wird beim Verantwortlichen geführt.
            </p>

            <div className="table-scroll rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-3 py-2.5 font-semibold">Verarbeitung</th>
                    <th className="px-3 py-2.5 font-semibold">Zweck</th>
                    <th className="px-3 py-2.5 font-semibold">Datenkategorien</th>
                    <th className="px-3 py-2.5 font-semibold">Rechtsgrundlage</th>
                    <th className="px-3 py-2.5 font-semibold">Frist</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {[
                    {
                      name: 'Stammdatenverwaltung',
                      purpose: 'Durchführung des Arbeitsverhältnisses',
                      data: 'Name, Anschrift, Kontakt, Position',
                      basis: '§ 26 Abs. 1 BDSG',
                      period: 'Vertragsdauer + 3 Jahre',
                    },
                    {
                      name: 'Arbeitszeiterfassung',
                      purpose: 'Nachweis der Arbeitszeit',
                      data: 'Stempelzeiten, Pausen, Überstunden',
                      basis: '§ 16 ArbZG, Art. 6 lit. c',
                      period: '2 Jahre',
                    },
                    {
                      name: 'Standortverifikation',
                      purpose: 'Bestätigung des Einsatzortes',
                      data: 'Gerundete Koordinaten (Einzelmessung)',
                      basis: 'Art. 6 lit. a (Einwilligung)',
                      period: '2 Jahre',
                    },
                    {
                      name: 'Entgeltabrechnung',
                      purpose: 'Lohnzahlung, Steuer, Sozialversicherung',
                      data: 'Gehalt, Steuerklasse, SV-Nr., IBAN',
                      basis: 'Art. 6 lit. c, § 257 HGB',
                      period: '6 Jahre',
                    },
                    {
                      name: 'Urlaubsverwaltung',
                      purpose: 'Gewährung und Nachweis von Urlaub',
                      data: 'Abwesenheitszeiten, Antragsgrund',
                      basis: '§ 26 Abs. 1 BDSG, BUrlG',
                      period: '3 Jahre',
                    },
                    {
                      name: 'Zugriffsprotokollierung',
                      purpose: 'IT-Sicherheit, Nachweisbarkeit',
                      data: 'Nutzerkennung, Zeitstempel, Aktion',
                      basis: 'Art. 32 DSGVO',
                      period: '12 Monate',
                    },
                  ].map((row) => (
                    <tr key={row.name} className="hover:bg-slate-50">
                      <td className="px-3 py-2.5 font-semibold text-slate-800">{row.name}</td>
                      <td className="px-3 py-2.5 text-slate-600">{row.purpose}</td>
                      <td className="px-3 py-2.5 text-slate-600">{row.data}</td>
                      <td className="px-3 py-2.5 text-slate-600">{row.basis}</td>
                      <td className="px-3 py-2.5 whitespace-nowrap text-slate-600">{row.period}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'imprint' && (
          <div className="max-w-2xl space-y-6">
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
              <strong>Platzhalter:</strong> Bitte vor dem Livegang durch die echten Registerdaten
              ersetzen. Ein unvollständiges Impressum nach § 5 DDG ist abmahnfähig.
            </div>

            <Section title="Angaben gemäß § 5 DDG">
              <p className="font-semibold text-slate-800">{activeCompany.name}</p>
              <p>
                {activeCompany.address}
                <br />
                {activeCompany.postalCode} {activeCompany.city}
                <br />
                {activeCompany.country}
              </p>
            </Section>

            <Section title="Vertreten durch">
              <p>Geschäftsführung: [Name der Geschäftsführung eintragen]</p>
            </Section>

            <Section title="Kontakt">
              <p className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-slate-400" />
                {activeCompany.email}
              </p>
              <p>Telefon: {activeCompany.phone}</p>
            </Section>

            <Section title="Registereintrag">
              <p>
                Registergericht: [Amtsgericht eintragen]
                <br />
                Registernummer: {activeCompany.registrationNumber}
                <br />
                Umsatzsteuer-ID gemäß § 27a UStG: {activeCompany.taxId}
              </p>
            </Section>

            <Section title="Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV">
              <p>[Name und vollständige Anschrift eintragen]</p>
            </Section>

            <Section title="Streitschlichtung">
              <p>
                Die Europäische Kommission stellt eine Plattform zur Online-Streitbeilegung bereit.
                Wir sind nicht bereit und nicht verpflichtet, an Streitbeilegungsverfahren vor
                einer Verbraucherschlichtungsstelle teilzunehmen.
              </p>
            </Section>
          </div>
        )}
      </div>
    </div>
  );
};
