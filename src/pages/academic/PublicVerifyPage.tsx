import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ShieldCheck,
  ShieldAlert,
  Search,
  CheckCircle2,
  XCircle,
  Hash,
  Clock,
  FileCheck2,
  UserCheck,
  ArrowLeft,
} from 'lucide-react';
import QRCode from 'react-qr-code';
import { academicApi, type PublicDocumentVerificationView } from '../../api/academic';
import { ROLE_LABELS } from '../../constants/roles';

const PublicVerifyPage: React.FC = () => {
  const { code } = useParams<{ code?: string }>();
  const navigate = useNavigate();

  const [inputCode, setInputCode] = useState(code || '');
  const [data, setData] = useState<PublicDocumentVerificationView | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!code) return;
    setInputCode(code);
    fetchVerification(code);
  }, [code]);

  const fetchVerification = async (docCode: string) => {
    const trimmed = docCode.trim();
    if (!trimmed) return;
    setLoading(true);
    setError(null);
    try {
      const res = await academicApi.verifyDocumentByCode(trimmed);
      setData(res);
    } catch (err: any) {
      setData(null);
      setError(err?.response?.data?.message || 'Hujjat topilmadi yoki tekshiruvda xatolik yuz berdi.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputCode.trim()) return;
    navigate(`/verify/${encodeURIComponent(inputCode.trim())}`);
  };

  const allValid = Boolean(data && data.contentHashValid && data.chainValid && data.pdfHashValid);
  const verifyUrl = data ? `${window.location.origin}/verify/${data.documentCode}` : '';

  return (
    <div className="min-h-screen bg-[var(--surface-base)] text-[var(--text-primary)] p-4 md:p-10">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-[0.25em] text-cyan-400">
              Neura Ecosystem • Non-Repudiation Portal
            </span>
            <h1 className="text-2xl md:text-3xl font-black tracking-tight mt-1">
              Hujjat Kriptografik Tekshiruvi
            </h1>
          </div>
          <button
            onClick={() => navigate('/login')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] hover:bg-[var(--surface-hover)] text-sm font-semibold transition"
          >
            <ArrowLeft size={16} /> Tizimga kirish
          </button>
        </div>

        <form
          onSubmit={handleSearch}
          className="flex flex-col sm:flex-row gap-3 p-4 rounded-2xl bg-[var(--surface-card)] border border-[var(--border-subtle)]"
        >
          <div className="relative flex-1">
            <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" />
            <input
              type="text"
              value={inputCode}
              onChange={(e) => setInputCode(e.target.value)}
              placeholder="Hujjat kodini kiriting (masalan: DOC-WOR-A1B2C3D4)"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[var(--surface-base)] border border-[var(--border-subtle)] text-sm font-mono focus:outline-none focus:border-cyan-500"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-sm transition disabled:opacity-50"
          >
            {loading ? 'Tekshirilmoqda...' : 'Tekshirish'}
          </button>
        </form>

        {error && (
          <div className="p-5 rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center gap-3 text-red-400">
            <ShieldAlert size={24} className="shrink-0" />
            <div>
              <p className="font-bold">Tekshiruv muvaffaqiyatsiz</p>
              <p className="text-sm opacity-90">{error}</p>
            </div>
          </div>
        )}

        {data && (
          <div className="space-y-6">
            {/* Status Banner */}
            <div
              className={`p-6 rounded-2xl border flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                allValid
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                  : 'bg-amber-500/10 border-amber-500/30 text-amber-300'
              }`}
            >
              <div className="flex items-start gap-4">
                {allValid ? <ShieldCheck size={36} className="shrink-0 mt-0.5" /> : <ShieldAlert size={36} className="shrink-0 mt-0.5" />}
                <div>
                  <h2 className="text-xl font-black tracking-tight">
                    {allValid ? "HAQIQIY VA O'ZGARMAS HUJJAT" : 'ZANJIR YOKI HASH MOS KELMADI'}
                  </h2>
                  <p className="text-sm opacity-90 mt-1">
                    Kod: <span className="font-mono font-bold">{data.documentCode}</span> • Versiya: v{data.version} • Holat: {data.status}
                  </p>
                </div>
              </div>
              <div className="bg-white p-2 rounded-xl self-start md:self-center">
                <QRCode value={verifyUrl} size={76} />
              </div>
            </div>

            {/* Integrity Checks */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { label: 'Kanonik Content SHA-256', ok: data.contentHashValid },
                { label: 'HMAC Tasdiq Zanjiri', ok: data.chainValid },
                { label: 'PDF Fayl SHA-256', ok: data.pdfHashValid },
              ].map((item) => (
                <div
                  key={item.label}
                  className="p-4 rounded-2xl bg-[var(--surface-card)] border border-[var(--border-subtle)] flex items-center justify-between"
                >
                  <span className="text-sm font-semibold">{item.label}</span>
                  {item.ok ? (
                    <span className="inline-flex items-center gap-1 text-emerald-400 text-xs font-bold">
                      <CheckCircle2 size={16} /> Tasdiqlangan
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-red-400 text-xs font-bold">
                      <XCircle size={16} /> Xato
                    </span>
                  )}
                </div>
              ))}
            </div>

            {/* Document Metadata */}
            <div className="p-6 rounded-2xl bg-[var(--surface-card)] border border-[var(--border-subtle)] space-y-4">
              <div className="flex items-center gap-2 text-cyan-400 font-bold text-sm">
                <FileCheck2 size={18} /> Hujjat Rekvizitlari
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-[var(--text-secondary)] block text-xs">Nomi</span>
                  <span className="font-bold">{data.title}</span>
                </div>
                <div>
                  <span className="text-[var(--text-secondary)] block text-xs">Turi / Muassasa (Tenant)</span>
                  <span className="font-bold">{data.documentType} • {data.tenantId}</span>
                </div>
                <div>
                  <span className="text-[var(--text-secondary)] block text-xs">Muallif</span>
                  <span className="font-bold">{data.authorFullName}</span>
                </div>
                <div>
                  <span className="text-[var(--text-secondary)] block text-xs">Yakuniy tasdiq vaqti</span>
                  <span className="font-mono text-xs">{data.approvedAt || 'Jarayonda'}</span>
                </div>
              </div>
              <div className="pt-3 border-t border-[var(--border-subtle)] space-y-2 text-xs font-mono">
                <div className="flex items-center gap-2 break-all">
                  <Hash size={14} className="text-cyan-400 shrink-0" />
                  <span className="text-[var(--text-secondary)]">Content SHA-256:</span>
                  <span>{data.contentHash}</span>
                </div>
                {data.pdfSha256Hash && (
                  <div className="flex items-center gap-2 break-all">
                    <Hash size={14} className="text-emerald-400 shrink-0" />
                    <span className="text-[var(--text-secondary)]">PDF SHA-256:</span>
                    <span>{data.pdfSha256Hash}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Approval Chain */}
            <div className="p-6 rounded-2xl bg-[var(--surface-card)] border border-[var(--border-subtle)] space-y-4">
              <div className="flex items-center gap-2 text-cyan-400 font-bold text-sm">
                <UserCheck size={18} /> Elektron Tasdiq Zanjiri ({data.approvals.length})
              </div>
              <div className="space-y-3">
                {data.approvals.map((rec) => (
                  <div
                    key={rec.id}
                    className="p-4 rounded-xl bg-[var(--surface-base)] border border-[var(--border-subtle)] space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                            rec.action === 'REJECT'
                              ? 'bg-red-500/15 text-red-400'
                              : rec.action === 'APPROVE'
                              ? 'bg-emerald-500/15 text-emerald-400'
                              : 'bg-cyan-500/15 text-cyan-400'
                          }`}
                        >
                          {rec.action}
                        </span>
                        <span className="font-bold text-sm">{rec.actorFullName}</span>
                        <span className="text-xs text-[var(--text-secondary)]">
                          ({rec.actorPosition || ROLE_LABELS[rec.actorRole] || rec.actorRole})
                        </span>
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-mono text-[var(--text-secondary)]">
                        <Clock size={13} /> {rec.createdAtUtc}
                      </span>
                    </div>
                    {rec.comment && (
                      <p className="text-xs text-[var(--text-secondary)] italic">“{rec.comment}”</p>
                    )}
                    <div className="text-[11px] font-mono text-[var(--text-secondary)] break-all">
                      HMAC-SHA256: <span className="text-[var(--text-primary)]">{rec.approvalHash}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PublicVerifyPage;
