import React, { useState } from 'react';
import { 
  FolderLock, 
  Upload, 
  FileText, 
  Download, 
  Eye, 
  Search, 
  Filter, 
  Calendar, 
  CheckCircle2, 
  ShieldCheck, 
  AlertTriangle,
  Tag,
  Plus
} from './icons';
import { useApp } from '../context/AppContext';
import { DocumentCategory, DocumentRecord } from '../types';

export const DocumentManagementView: React.FC = () => {
  const { 
    t, 
    documents, 
    uploadDocument, 
    activeCompany, 
    employees,
    currentRole 
  } = useApp();

  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [previewDoc, setPreviewDoc] = useState<DocumentRecord | null>(null);

  // Upload Form
  const [docTitle, setDocTitle] = useState('');
  const [docCategory, setDocCategory] = useState<DocumentCategory>('Arbeitsvertrag');
  const [selectedEmpId, setSelectedEmpId] = useState('emp-4');
  const [expiryDate, setExpiryDate] = useState('');
  const [tagString, setTagString] = useState('Vertrag, 2026');

  const companyDocs = documents.filter(d => d.companyId === activeCompany.id);

  const filteredDocs = companyDocs.filter(d => {
    const matchesCat = selectedCategory === 'all' || d.category === selectedCategory;
    const matchesSearch = 
      d.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (d.employeeName && d.employeeName.toLowerCase().includes(searchTerm.toLowerCase())) ||
      d.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesCat && matchesSearch;
  });

  const categories: DocumentCategory[] = [
    'Arbeitsvertrag',
    'Gehaltsabrechnung',
    'AU-Bescheinigung',
    'Zertifikat',
    'Steuerunterlage',
    'Datenschutz & Richtlinien',
    'Sonstiges'
  ];

  const handleUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!docTitle.trim()) return;

    const emp = employees.find(e => e.id === selectedEmpId);

    uploadDocument({
      title: docTitle.endsWith('.pdf') ? docTitle : `${docTitle}.pdf`,
      category: docCategory,
      fileName: docTitle.endsWith('.pdf') ? docTitle : `${docTitle}.pdf`,
      fileSize: '1.2 MB',
      fileType: 'PDF',
      employeeId: emp?.id,
      employeeName: emp ? `${emp.firstName} ${emp.lastName}` : undefined,
      expiryDate: expiryDate || undefined,
      status: 'Gültig',
      tags: tagString.split(',').map(s => s.trim()).filter(Boolean),
      description: 'Manuell in den Zenomix Dokumentensafe hochgeladen'
    });

    setIsUploadModalOpen(false);
    setDocTitle('');
  };

  return (
    <div id="zenomix-documents-view" className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-white border border-slate-200/80 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-blue-50 text-blue-600 border border-blue-100">
              <FolderLock className="w-5 h-5" />
            </span>
            <h1 className="text-xl font-bold text-slate-900">{t('docVault')}</h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            DSGVO-konforme digitale Personalakten, Verträge, AU-Atteste und Betriebsdokumente für {activeCompany.name}.
          </p>
        </div>

        <button
          id="upload-doc-btn"
          onClick={() => setIsUploadModalOpen(true)}
          className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs md:text-sm font-semibold flex items-center gap-2 shadow-xs transition-colors shrink-0"
        >
          <Upload className="w-4 h-4" />
          {t('uploadDocument')}
        </button>
      </div>

      {/* Categories Horizontal Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        <button
          onClick={() => setSelectedCategory('all')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
            selectedCategory === 'all'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200/80'
          }`}
        >
          Alle Dokumente ({companyDocs.length})
        </button>
        {categories.map(cat => {
          const count = companyDocs.filter(d => d.category === cat).length;
          return (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 ${
                selectedCategory === cat
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200/80'
              }`}
            >
              <span>{cat}</span>
              <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                selectedCategory === cat ? 'bg-blue-700 text-white' : 'bg-slate-100 text-slate-600'
              }`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Documents Grid */}
      <div className="stagger grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredDocs.map(doc => (
          <div
            key={doc.id}
            className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs hover:shadow-md transition-all space-y-3.5 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 border border-blue-100">
                  <FileText className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                  {doc.category}
                </span>
              </div>

              <div className="mt-3">
                <h3 className="text-sm font-bold text-slate-900 line-clamp-1">{doc.title}</h3>
                {doc.employeeName && (
                  <p className="text-xs text-slate-500 mt-0.5">Zugeordnet: {doc.employeeName}</p>
                )}
                <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">{doc.description}</p>
              </div>

              {/* Tags */}
              {doc.tags && doc.tags.length > 0 && (
                <div className="flex flex-wrap gap-1 mt-2.5">
                  {doc.tags.map((tag, idx) => (
                    <span key={idx} className="text-[9px] font-medium px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Footer details & action */}
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-[11px] text-slate-400 font-mono">
                {doc.fileSize} • {doc.uploadDate}
              </span>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setPreviewDoc(doc)}
                  className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                  title={t('plPreview')}
                >
                  <Eye className="w-4 h-4" />
                </button>
                <button
                  onClick={() => {
                    const blob = new Blob([`Zenomix Vault PDF Payload: ${doc.title}`], { type: 'text/plain' });
                    const url = URL.createObjectURL(blob);
                    const link = document.createElement('a');
                    link.href = url;
                    link.download = doc.fileName;
                    link.click();
                  }}
                  className="p-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 transition-colors"
                  title={t('dmDownload')}
                >
                  <Download className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Document Preview Modal */}
      {previewDoc && (
        <div className="modal-backdrop">
          <div className="modal-panel modal-lg space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 min-w-0">
              <div className="flex items-center gap-2 min-w-0">
                <FileText className="w-5 h-5 text-blue-600" />
                <h3 className="text-base font-bold text-slate-900 truncate">{previewDoc.title}</h3>
              </div>
              <button 
                onClick={() => setPreviewDoc(null)}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold"
              >
                ×
              </button>
            </div>

            {/* Document Mock Viewer Container */}
            <div className="p-8 rounded-2xl bg-slate-50 border border-slate-200 text-slate-800 space-y-4 font-sans text-xs">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <span className="font-bold text-base text-blue-900">{activeCompany.name}</span>
                <span className="text-[10px] text-slate-400">{t('dmTitle')}</span>
              </div>
              <div className="space-y-1">
                <p><strong>{t('dmDocType')}</strong> {previewDoc.category}</p>
                <p><strong>{t('dmFileName')}</strong> {previewDoc.fileName}</p>
                <p><strong>{t('dmFileSize')}</strong> {previewDoc.fileSize}</p>
                <p><strong>{t('dmUploadedOn')}</strong> {previewDoc.uploadDate}</p>
                {previewDoc.employeeName && <p><strong>{t('dmEmployee')}</strong> {previewDoc.employeeName}</p>}
                <p><strong>{t('dmEncryption')}</strong> {t('dmAes')}</p>
              </div>
              <div className="p-4 rounded-xl bg-white border border-slate-200 text-slate-600 text-[11px] leading-relaxed">
                {previewDoc.description || 'Dieses Dokument wurde im gesicherten Zenomix Dokumentensafe archiviert und steht berechtigten HR-Verantwortlichen zur Verfügung.'}
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setPreviewDoc(null)}
                className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold"
              >
                {t('close')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Upload Modal */}
      {isUploadModalOpen && (
        <div className="modal-backdrop">
          <div className="modal-panel modal-lg space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Upload className="w-4 h-4" />
                </div>
                <h3 className="text-base font-bold text-slate-900">{t('uploadDocument')}</h3>
              </div>
              <button 
                onClick={() => setIsUploadModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleUpload} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">{t('dmDocName')}</label>
                <input
                  type="text"
                  required
                  value={docTitle}
                  onChange={(e) => setDocTitle(e.target.value)}
                  placeholder="z.B. Arbeitsvertrag_Verlaengerung_2026.pdf"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-1 xs:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">{t('dmCategory')}</label>
                  <select
                    value={docCategory}
                    onChange={(e) => setDocCategory(e.target.value as DocumentCategory)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                  >
                    {categories.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">{t('dmAssignEmployee')}</label>
                  <select
                    value={selectedEmpId}
                    onChange={(e) => setSelectedEmpId(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                  >
                    {employees.map(emp => (
                      <option key={emp.id} value={emp.id}>{emp.firstName} {emp.lastName}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">{t('dmTags')}</label>
                <input
                  type="text"
                  value={tagString}
                  onChange={(e) => setTagString(e.target.value)}
                  placeholder="Vertrag, Befristet, HR"
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl focus:border-blue-500 outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsUploadModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold"
                >
                  {t('cancel')}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold shadow-xs"
                >
                  {t('dmArchive')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
