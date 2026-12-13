import React, { useState } from 'react';
import toast from 'react-hot-toast';
import QRCode from 'react-qr-code';
import {
  FileText,
  Plus,
  Send,
  CheckCircle2,
  XCircle,
  Lock,
  ShieldCheck,
  Download,
  Search,
  ExternalLink,
  Save,
} from 'lucide-react';
import {
  academicApi,
  type AcademicDocumentType,
  type DocumentDetailsView,
} from '../../api/academic';
import { ROLE_LABELS } from '../../constants/roles';

const DOC_TYPES: { value: AcademicDocumentType; label: string }[] = [
  { value: 'WORKLOAD', label: "O'quv yuklama (WORKLOAD)" },
  { value: 'SYLLABUS', label: 'Sillabus (SYLLABUS)' },
  { value: 'CURRICULUM', label: "O'quv reja (CURRICULUM)" },
  { value: 'INDIVIDUAL_PLAN', label: 'Shaxsiy reja (INDIVIDUAL_PLAN)' },
  { value: 'GRADE_SHEET', label: 'Imtihon qaydnomasi (GRADE_SHEET)' },
];

const AcademicWorkflowPage: React.FC = () => {
  const [lookupId, setLookupId] = useState('');
  const [details, setDetails] = useState<DocumentDetailsView | null>(null);
  const [loading, setLoading] = useState(false);

  // Draft yaratish formasi
  const [tenantId, setTenantId] = useState('default');
  const [facultyId, setFacultyId] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [docType, setDocType] = useState<AcademicDocumentType>('WORKLOAD');
  const [title, setTitle] = useState('');
  const [contentJson, setContentJson] = useState('{\n  "semester": 1,\n  "totalHours": 120\n}');

  // Tasdiqlash / Rad etish izohi
  const [actionComment, setActionComment] = useState('');
  const [rejectReason, setRejectReason] = useState('');

  const loadDocument = async (id: number) => {
    setLoading(true);
    try {
      const res = await academicApi.getDocumentDetails(id);
      setDetails(res);
      setLookupId(String(id));
      setTitle(res.document.title);
      setContentJson(res.document.contentJson);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Hujjatni yuklashda xatolik');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateDraft = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return toast.error('Hujjat nomini kiriting');
    setLoading(true);
    try {
      const created = await academicApi.createDraft({
        tenantId: tenantId.trim() || 'default',
        facultyId: facultyId ? Number(facultyId) : null,
        departmentId: departmentId ? Number(departmentId) : null,
        documentType: docType,
        title: title.trim(),
        contentJson,
      });
      toast.success(`Qoralama yaratildi: ${created.documentCode}`);
      await loadDocument(created.id);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Yaratishda xatolik');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateDraft = async () => {
    if (!details) return;
    setLoading(true);
    try {
      await academicApi.updateDraft(details.document.id, { title, contentJson });
      toast.success('Qoralama yangilandi');
      await loadDocument(details.document.id);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Yangilashda xatolik');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!details) return;
    setLoading(true);
    try {
      await academicApi.submitDocument(details.document.id, actionComment || undefined);
      toast.success('Hujjat tasdiqlash zanjiriga yuborildi va qulflandi (LOCKED)');
      setActionComment('');
      await loadDocument(details.document.id);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Yuborishda xatolik');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async () => {
    if (!details) return;
    setLoading(true);
    try {
      await academicApi.approveDocument(details.document.id, actionComment || undefined);
      toast.success('Bosqich kriptografik imzo bilan tasdiqlandi');
      setActionComment('');
      await loadDocument(details.document.id);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Tasdiqlash huquqi yo'q yoki xatolik");
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async () => {
    if (!details) return;
    if (!rejectReason.trim()) return toast.error('Rad etish sababi (izoh) majburiy!');
    setLoading(true);
    try {
      await academicApi.rejectDocument(details.document.id, rejectReason.trim());
      toast.success('Hujjat oldingi bosqichga qaytarildi');
      setRejectReason('');
      await loadDocument(details.document.id);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Rad etishda xatolik');
    } finally {
      setLoading(false);
    }
  };

  const doc = details?.document;
  const verifyUrl = doc ? `${window.location.origin}/verify/${doc.documentCode}` : '';

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-cyan-400">
            :academic • Approval Chain & Non-Repudiation
          </span>
          <h1 className="text-2xl md:text-3xl font-black tracking-tight mt-1">
            Akademik Hujjat Aylanishi
          </h1>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (lookupId) loadDocument(Number(lookupId));
          }}
          className="flex gap-2"
        >
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" />
            <input
              type="number"
              value={lookupId}
              onChange={(e) => setLookupId(e.target.value)}
              placeholder="Hujjat ID..."
              className="pl-9 pr-3 py-2 rounded-xl bg-[var(--surface-card)] border border-[var(--border-subtle)] text-sm w-40 focus:outline-none focus:border-cyan-500"
            />
          </div>
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-[var(--surface-card)] border border-[var(--border-subtle)] hover:border-cyan-500/50 text-sm font-bold"
          >
            Ochish
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Chap panel: Yangi hujjat yaratish / Tahrirlash */}
        <form
          onSubmit={handleCreateDraft}
          className="lg:col-span-5 p-6 rounded-2xl bg-[var(--surface-card)] border border-[var(--border-subtle)] space-y-4 h-fit"
        >
          <div className="flex items-center gap-2 font-bold text-cyan-400">
            <Plus size={18} /> Yangi Hujjat Qoralamasi
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs text-[var(--text-secondary)] block mb-1">Tenant ID</label>
              <input
                value={tenantId}
                onChange={(e) => setTenantId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[var(--surface-base)] border border-[var(--border-subtle)] text-sm"
              />
            </div>
            <div>
              <label className="text-xs text-[var(--text-secondary)] block mb-1">Faculty ID</label>
              <input
                type="number"
                value={facultyId}
                onChange={(e) => setFacultyId(e.target.value)}
                placeholder="ixtiyoriy"
                className="w-full px-3 py-2 rounded-xl bg-[var(--surface-base)] border border-[var(--border-subtle)] text-sm"
              />
            </div>
            <div>
              <label className="text-xs text-[var(--text-secondary)] block mb-1">Dept ID</label>
              <input
                type="number"
                value={departmentId}
                onChange={(e) => setDepartmentId(e.target.value)}
                placeholder="ixtiyoriy"
                className="w-full px-3 py-2 rounded-xl bg-[var(--surface-base)] border border-[var(--border-subtle)] text-sm"
              />
            </div>
          </div>

          <div>
            <label className="text-xs text-[var(--text-secondary)] block mb-1">Hujjat turi</label>
            <select
              value={docType}
              onChange={(e) => setDocType(e.target.value as AcademicDocumentType)}
              className="w-full px-3 py-2.5 rounded-xl bg-[var(--surface-base)] border border-[var(--border-subtle)] text-sm"
            >
              {DOC_TYPES.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs text-[var(--text-secondary)] block mb-1">Sarlavha</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Masalan: 2026-2027 Dasturiy injiniring yuklamasi"
              className="w-full px-3 py-2 rounded-xl bg-[var(--surface-base)] border border-[var(--border-subtle)] text-sm"
            />
          </div>

          <div>
            <label className="text-xs text-[var(--text-secondary)] block mb-1">Kanonik mazmun (JSON)</label>
            <textarea
              rows={5}
              value={contentJson}
              onChange={(e) => setContentJson(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[var(--surface-base)] border border-[var(--border-subtle)] text-xs font-mono"
            />
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-sm transition"
            >
              Yangi Qoralama Yaratish
            </button>
            {doc && !doc.editLocked && !doc.immutable && (
              <button
                type="button"
                onClick={handleUpdateDraft}
                disabled={loading}
                className="px-4 py-2.5 rounded-xl border border-cyan-500/40 text-cyan-400 hover:bg-cyan-500/10 font-bold text-sm inline-flex items-center gap-1.5"
              >
                <Save size={16} /> Saqlash
              </button>
            )}
          </div>
        </form>

        {/* O'ng panel: Joriy hujjat, Zanjir, Amallar va QR */}
        <div className="lg:col-span-7 space-y-6">
          {!doc ? (
            <div className="p-10 rounded-2xl bg-[var(--surface-card)] border border-[var(--border-subtle)] text-center text-[var(--text-secondary)]">
              <FileText size={40} className="mx-auto mb-3 opacity-40" />
              <p className="font-semibold">Chap tomondan yangi hujjat yarating yoki ID bo'yicha oching.</p>
            </div>
          ) : (
            <>
              <div className="p-6 rounded-2xl bg-[var(--surface-card)] border border-[var(--border-subtle)] space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs px-2.5 py-0.5 rounded-full bg-cyan-500/15 text-cyan-400 font-bold">
                        {doc.documentCode}
                      </span>
                      <span className="font-mono text-xs text-[var(--text-secondary)]">v{doc.version}</span>
                      {doc.editLocked && (
                        <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-400 font-semibold">
                          <Lock size={12} /> {doc.immutable ? 'IMMUTABLE' : 'LOCKED'}
                        </span>
                      )}
                    </div>
                    <h2 className="text-xl font-black mt-2">{doc.title}</h2>
                    <p className="text-xs text-[var(--text-secondary)] mt-1">
                      Holat: <strong className="text-[var(--text-primary)]">{doc.status}</strong> • Bosqich: {doc.currentStepOrder} • Content SHA-256: <span className="font-mono">{doc.contentHash.slice(0, 16)}...</span>
                    </p>
                  </div>

                  {doc.status === 'APPROVED' && (
                    <div className="flex items-center gap-3">
                      <div className="bg-white p-1.5 rounded-lg">
                        <QRCode value={verifyUrl} size={56} />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <button
                          onClick={() => academicApi.downloadDocumentPdf(doc.id, doc.documentCode)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs"
                        >
                          <Download size={14} /> QR PDF Yuklash
                        </button>
                        <a
                          href={`/verify/${doc.documentCode}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-xs text-cyan-400 hover:underline"
                        >
                          <ExternalLink size={12} /> Tekshiruv sahifasi
                        </a>
                      </div>
                    </div>
                  )}
                </div>

                {/* Amallar paneli */}
                {!doc.immutable && (
                  <div className="pt-4 border-t border-[var(--border-subtle)] space-y-3">
                    {(doc.status === 'DRAFT' || doc.status === 'REJECTED') && (
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          value={actionComment}
                          onChange={(e) => setActionComment(e.target.value)}
                          placeholder="Yuborish izohi (ixtiyoriy)"
                          className="flex-1 px-3 py-2 rounded-xl bg-[var(--surface-base)] border border-[var(--border-subtle)] text-sm"
                        />
                        <button
                          onClick={handleSubmit}
                          disabled={loading}
                          className="inline-flex items-center justify-center gap-2 px-5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-sm"
                        >
                          <Send size={16} /> Tasdiqlashga Yuborish
                        </button>
                      </div>
                    )}

                    {doc.status === 'IN_REVIEW' && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="flex gap-2">
                          <input
                            value={actionComment}
                            onChange={(e) => setActionComment(e.target.value)}
                            placeholder="Tasdiq izohi (ixtiyoriy)"
                            className="flex-1 px-3 py-2 rounded-xl bg-[var(--surface-base)] border border-[var(--border-subtle)] text-sm"
                          />
                          <button
                            onClick={handleApprove}
                            disabled={loading}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm"
                          >
                            <CheckCircle2 size={16} /> Tasdiqlash
                          </button>
                        </div>
                        <div className="flex gap-2">
                          <input
                            value={rejectReason}
                            onChange={(e) => setRejectReason(e.target.value)}
                            placeholder="Rad etish sababi (majburiy)"
                            className="flex-1 px-3 py-2 rounded-xl bg-[var(--surface-base)] border border-[var(--border-subtle)] text-sm"
                          />
                          <button
                            onClick={handleReject}
                            disabled={loading}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/30 font-bold text-sm"
                          >
                            <XCircle size={16} /> Qaytarish
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Workflow bosqichlari */}
              <div className="p-6 rounded-2xl bg-[var(--surface-card)] border border-[var(--border-subtle)] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-cyan-400 flex items-center gap-2">
                    <ShieldCheck size={18} /> Tasdiqlash Bosqichlari
                  </span>
                  <span className={`text-xs font-bold ${details?.chainVerification.chainValid ? 'text-emerald-400' : 'text-red-400'}`}>
                    {details?.chainVerification.chainValid ? 'Hash Zanjiri Yaxlit' : 'Hash Zanjirida Xato'}
                  </span>
                </div>

                {details?.steps.length === 0 ? (
                  <p className="text-xs text-[var(--text-secondary)]">Hujjat yuborilganda bosqichlar shablondan yaratiladi.</p>
                ) : (
                  <div className="space-y-2">
                    {details?.steps.map((s) => (
                      <div
                        key={s.id}
                        className={`p-3 rounded-xl border flex items-center justify-between text-sm ${
                          s.stepOrder === doc.currentStepOrder && doc.status === 'IN_REVIEW'
                            ? 'border-cyan-500/50 bg-cyan-500/5'
                            : 'border-[var(--border-subtle)] bg-[var(--surface-base)]'
                        }`}
                      >
                        <div>
                          <span className="font-bold">{s.stepOrder}. {s.stepTitle}</span>
                          <span className="text-xs text-[var(--text-secondary)] block">
                            Rol: {ROLE_LABELS[s.requiredRole] || s.requiredRole} • Scope: {s.scopeLevel}
                          </span>
                        </div>
                        <span
                          className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                            s.status === 'APPROVED'
                              ? 'bg-emerald-500/15 text-emerald-400'
                              : s.status === 'REJECTED'
                              ? 'bg-red-500/15 text-red-400'
                              : 'bg-slate-500/15 text-slate-300'
                          }`}
                        >
                          {s.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default AcademicWorkflowPage;
