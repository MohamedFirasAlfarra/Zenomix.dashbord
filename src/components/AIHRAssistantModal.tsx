import React, { useState } from 'react';
import { 
  Sparkles, 
  X, 
  FileText, 
  Send, 
  Copy, 
  Check, 
  Briefcase, 
  Award, 
  Scale,
  RefreshCw,
  Loader2
} from './icons';
import { useApp } from '../context/AppContext';

interface AIHRAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AIHRAssistantModal: React.FC<AIHRAssistantModalProps> = ({ isOpen, onClose }) => {
  const { activeCompany, employees, t } = useApp();

  const [activeTab, setActiveTab] = useState<'job_desc' | 'reference_letter' | 'policy'>('job_desc');
  const [jobTitle, setJobTitle] = useState('Senior Personalberater / Recruiter (m/w/d)');
  const [jobDepartment, setJobDepartment] = useState('Personaldienstleistung & Zeitarbeit');
  const [empName, setEmpName] = useState(employees[0] ? `${employees[0].firstName} ${employees[0].lastName}` : 'Dr. Sarah Weber');
  const [grade, setGrade] = useState('Sehr gut (Note 1)');
  const [generatedText, setGeneratedText] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const handleGenerate = () => {
    setIsGenerating(true);
    setGeneratedText('');

    setTimeout(() => {
      if (activeTab === 'job_desc') {
        setGeneratedText(`### Stellenanzeige: ${jobTitle}
**Unternehmen:** ${activeCompany.name} | Standort: ${activeCompany.city}
**Vertragsart:** Vollzeit / Unbefristet

#### Über uns:
${activeCompany.name} ist ein modernes, dynamisch wachsendes Unternehmen im Bereich ${activeCompany.industry}. Zur Verstärkung unseres Teams am Standort ${activeCompany.city} suchen wir ab sofort engagierte Verstärkung.

#### Deine Aufgaben:
- Ganzheitliche Betreuung und Beratung unserer Kunden im Bereich Personaldisposition und Zeitarbeit
- Durchführung des gesamten Recruiting-Prozesses (Sourcing, Bewerberinterviews, Vertragserstellung)
- Koordination und Einsatzplanung der Fach- und Hilfskräfte über die Zenomix Plattform
- Sicherstellung aller arbeitsrechtlichen und tariflichen Vorgaben (BAP/iGZ)

#### Dein Profil:
- Erfolgreich abgeschlossene kaufmännische Ausbildung oder Studium
- Erste Berufserfahrung in der Personaldienstleistung oder im Recruiting
- Hohe Kommunikationsstärke, Empathie und Verhandlungsgeschick
- Sicherer Umgang mit modernen HR-Tools und Zeiterfassungssystemen

#### Wir bieten:
- Überdurchschnittliches Gehaltspaket zzgl. attraktiver Erfolgsbeteiligung
- 30 Tage Urlaub sowie flexible Arbeitszeiten mit Home-Office-Option
- Modernste IT-Ausstattung und digitale Workflows
- Firmenwagen auch zur privaten Nutzung`);
      } else if (activeTab === 'reference_letter') {
        setGeneratedText(`### QUALIFIZIERTES ARBEITSZEUGNIS

**Frau / Herr:** ${empName}  
**Beschäftigt bei:** ${activeCompany.name} (${activeCompany.city})  
**Beurteilungsnote:** ${grade}  

Herr/Frau ${empName} verfügt über ein äußerst fundiertes und umfassendes Fachwissen, welches stets mit hervorragendem Erfolg in der täglichen Praxis angewendet wurde. Neue Aufgabenstellungen erfasste Herr/Frau ${empName} jederzeit sehr rasch und fand stets ausgezeichnete Lösungen.

Die Arbeitsweise war stets in höchstem Maße geprägt von großer Selbstständigkeit, Zielstrebigkeit und Verantwortungsbewusstsein. Herr/Frau ${empName} zeigte stets eine außergewöhnlich hohe Einsatzfreude und eine vorbildliche Arbeitsmoral.

Die Qualität und Quantität der Arbeitsergebnisse lagen stets weit über den Erwartungen. Das Verhalten gegenüber Vorgesetzten, Kollegen sowie unseren Geschäftspartnern und Kunden war ausnahmslos vorbildlich.

Wir danken Herrn/Frau ${empName} für die stets hervorragende und vertrauensvolle Zusammenarbeit und wünschen für den weiteren Lebens- und Karriereweg weiterhin viel Erfolg und alles Gute.

${activeCompany.city}, den 24. August 2026  
**${activeCompany.name}**  
*Die Geschäftsleitung*`);
      } else {
        setGeneratedText(`### BETRIEBSVEREINBARUNG: HYBRID- & HOME-OFFICE-RICHTLINIE
**Geltungsbereich:** ${activeCompany.name}

1. **Präambel:** Zur Förderung von Vereinbarkeit von Familie und Beruf ermöglicht ${activeCompany.name} mobiles Arbeiten.
2. **Umfang:** Vollzeitbeschäftigte können bis zu 2 Tage pro Woche mobil arbeiten.
3. **Zeiterfassung:** Die Arbeitszeiterfassung erfolgt ausnahmslos lückenlos über die digitale Zenomix Stempeluhr (BAG-Urteil konform).
4. **Datenschutz:** Sämtliche vertraulichen HR- und Personaldaten sind auf dienstlichen Endgeräten durch 2-Faktor-Authentifizierung geschützt.

Gültig ab sofort.`);
      }
      setIsGenerating(false);
    }, 600);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-panel modal-lg space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-xs">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">{t('aiTitle')}</h3>
              <p className="text-xs text-slate-500">Automatisierte Erstellung von Stellenanzeigen, Zeugnissen & Richtlinien</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 text-lg font-bold"
          >
            ×
          </button>
        </div>

        {/* Tab Selection */}
        <div className="grid grid-cols-1 xs:grid-cols-3 gap-1.5 bg-slate-100 p-1 rounded-2xl text-xs font-semibold">
          <button
            onClick={() => { setActiveTab('job_desc'); setGeneratedText(''); }}
            className={`py-2 rounded-xl transition-all ${
              activeTab === 'job_desc' ? 'bg-white text-blue-600 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t('aiJobAd')}
          </button>
          <button
            onClick={() => { setActiveTab('reference_letter'); setGeneratedText(''); }}
            className={`py-2 rounded-xl transition-all ${
              activeTab === 'reference_letter' ? 'bg-white text-blue-600 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t('aiReference')}
          </button>
          <button
            onClick={() => { setActiveTab('policy'); setGeneratedText(''); }}
            className={`py-2 rounded-xl transition-all ${
              activeTab === 'policy' ? 'bg-white text-blue-600 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t('aiPolicy')}
          </button>
        </div>

        {/* Form parameters */}
        <div className="space-y-3 text-xs bg-slate-50 p-4 rounded-2xl border border-slate-200/60">
          {activeTab === 'job_desc' && (
            <div className="grid grid-cols-1 xs:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">{t('aiJobTitle')}</label>
                <input
                  type="text"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">{t('empDepartment')}</label>
                <input
                  type="text"
                  value={jobDepartment}
                  onChange={(e) => setJobDepartment(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                />
              </div>
            </div>
          )}

          {activeTab === 'reference_letter' && (
            <div className="grid grid-cols-1 xs:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">{t('employees')}</label>
                <select
                  value={empName}
                  onChange={(e) => setEmpName(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                >
                  {employees.map(e => (
                    <option key={e.id} value={`${e.firstName} ${e.lastName}`}>
                      {e.firstName} {e.lastName} ({e.position})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">{t('aiGrade')}</label>
                <select
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                >
                  <option value="Sehr gut (Note 1)">Sehr gut (Note 1) - Stets vollste Zufriedenheit</option>
                  <option value="Gut (Note 2)">Gut (Note 2) - Stets volle Zufriedenheit</option>
                  <option value="Befriedigend (Note 3)">Befriedigend (Note 3) - Volle Zufriedenheit</option>
                </select>
              </div>
            </div>
          )}

          <div className="flex justify-end pt-1">
            <button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold flex items-center gap-1.5 shadow-xs transition-all disabled:opacity-50"
            >
              {isGenerating ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              <span>{isGenerating ? 'Generiere Text...' : 'Text mit KI generieren'}</span>
            </button>
          </div>
        </div>

        {/* Output container */}
        {generatedText && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800">{t('aiDraft')}</span>
              <button
                onClick={handleCopy}
                className="px-2.5 py-1 text-xs rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold flex items-center gap-1 transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Kopiert!' : 'Kopieren'}</span>
              </button>
            </div>
            <div className="p-4 rounded-2xl bg-slate-900 text-slate-100 font-mono text-xs whitespace-pre-wrap max-h-72 overflow-y-auto leading-relaxed border border-slate-800">
              {generatedText}
            </div>
          </div>
        )}

        <div className="flex justify-end pt-2 border-t border-slate-100">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-semibold"
          >
            {t('close')}
          </button>
        </div>
      </div>
    </div>
  );
};
