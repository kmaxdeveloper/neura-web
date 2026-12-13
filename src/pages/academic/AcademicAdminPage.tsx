import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { Shield, Trash2, UserPlus, GraduationCap, Calculator } from 'lucide-react';
import { academicApi, type GpaSummary, type UserRoleAssignment } from '../../api/academic';
import { ROLE_LABELS, ROLES } from '../../constants/roles';

const ASSIGNABLE_ROLES = [
  ROLES.TEACHER,
  ROLES.HEAD_OF_DEPARTMENT,
  ROLES.DEAN,
  ROLES.VICE_DEAN,
  ROLES.ACADEMIC_AFFAIRS,
  ROLES.VICE_RECTOR,
  ROLES.RECTOR,
];

const AcademicAdminPage: React.FC = () => {
  const [tenantId, setTenantId] = useState('default');
  const [assignments, setAssignments] = useState<UserRoleAssignment[]>([]);

  // Rol biriktirish formasi
  const [userId, setUserId] = useState('');
  const [role, setRole] = useState<string>(ROLES.HEAD_OF_DEPARTMENT);
  const [facultyId, setFacultyId] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [positionTitle, setPositionTitle] = useState('');

  // GPA hisoblash
  const [studentId, setStudentId] = useState('');
  const [gpaSummary, setGpaSummary] = useState<GpaSummary | null>(null);

  const loadTenantRoles = async () => {
    try {
      const data = await academicApi.getTenantRoles(tenantId.trim() || 'default');
      setAssignments(data);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Rollarni yuklashda xatolik');
    }
  };

  const handleAssignRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return toast.error('User ID kiriting');
    try {
      await academicApi.assignRole({
        userId: Number(userId),
        role,
        tenantId: tenantId.trim() || 'default',
        facultyId: facultyId ? Number(facultyId) : null,
        departmentId: departmentId ? Number(departmentId) : null,
        positionTitle: positionTitle.trim() || null,
      });
      toast.success('Rol va tashkiliy scope biriktirildi');
      await loadTenantRoles();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Rol biriktirishda xatolik');
    }
  };

  const handleRevoke = async (id: number) => {
    try {
      await academicApi.revokeRole(id);
      toast.success('Rol bekor qilindi');
      await loadTenantRoles();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Bekor qilishda xatolik');
    }
  };

  const handleFetchGpa = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentId.trim()) return;
    try {
      const res = await academicApi.getStudentGpa(studentId.trim(), tenantId.trim() || 'default');
      setGpaSummary(res);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'GPA hisoblashda xatolik');
    }
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6">
      <div>
        <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-cyan-400">
          :academic • RBAC Scope & GPA
        </span>
        <h1 className="text-2xl md:text-3xl font-black tracking-tight mt-1">
          Akademik Rollar va GPA Boshqaruvi
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Rol biriktirish */}
        <form
          onSubmit={handleAssignRole}
          className="lg:col-span-5 p-6 rounded-2xl bg-[var(--surface-card)] border border-[var(--border-subtle)] space-y-4 h-fit"
        >
          <div className="flex items-center gap-2 font-bold text-cyan-400">
            <UserPlus size={18} /> Foydalanuvchiga Rol + Scope Biriktirish
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-[var(--text-secondary)] block mb-1">User ID</label>
              <input
                type="number"
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                placeholder="Masalan: 12"
                className="w-full px-3 py-2 rounded-xl bg-[var(--surface-base)] border border-[var(--border-subtle)] text-sm"
              />
            </div>
            <div>
              <label className="text-xs text-[var(--text-secondary)] block mb-1">Tenant ID</label>
              <input
                value={tenantId}
                onChange={(e) => setTenantId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[var(--surface-base)] border border-[var(--border-subtle)] text-sm"
              />
            </div>
          </div>

          <div>
            <label className="text-xs text-[var(--text-secondary)] block mb-1">Akademik Rol</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-[var(--surface-base)] border border-[var(--border-subtle)] text-sm"
            >
              {ASSIGNABLE_ROLES.map((r) => (
                <option key={r} value={r}>{ROLE_LABELS[r] || r} ({r})</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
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
              <label className="text-xs text-[var(--text-secondary)] block mb-1">Department ID</label>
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
            <label className="text-xs text-[var(--text-secondary)] block mb-1">Lavozim nomi</label>
            <input
              value={positionTitle}
              onChange={(e) => setPositionTitle(e.target.value)}
              placeholder="Masalan: Dasturiy injiniring kafedrasi mudiri"
              className="w-full px-3 py-2 rounded-xl bg-[var(--surface-base)] border border-[var(--border-subtle)] text-sm"
            />
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              className="flex-1 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-sm"
            >
              Biriktirish
            </button>
            <button
              type="button"
              onClick={loadTenantRoles}
              className="px-4 py-2.5 rounded-xl border border-[var(--border-subtle)] hover:border-cyan-500/40 text-sm font-bold"
            >
              Ro'yxatni Yuklash
            </button>
          </div>
        </form>

        {/* Biriktirilgan rollar + GPA */}
        <div className="lg:col-span-7 space-y-6">
          <div className="p-6 rounded-2xl bg-[var(--surface-card)] border border-[var(--border-subtle)] space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-bold text-sm text-cyan-400 flex items-center gap-2">
                <Shield size={18} /> Faol Rol Biriktiruvlari ({assignments.length})
              </span>
            </div>

            {assignments.length === 0 ? (
              <p className="text-xs text-[var(--text-secondary)]">
                "Ro'yxatni Yuklash" tugmasini bosing yoki yangi rol biriktiring.
              </p>
            ) : (
              <div className="space-y-2">
                {assignments.map((a) => (
                  <div
                    key={a.id}
                    className="p-3.5 rounded-xl bg-[var(--surface-base)] border border-[var(--border-subtle)] flex items-center justify-between"
                  >
                    <div>
                      <span className="font-bold text-sm">{a.username} (ID: {a.userId})</span>
                      <span className="text-xs text-cyan-400 block">
                        {a.positionTitle || ROLE_LABELS[a.role] || a.role}
                      </span>
                      <span className="text-[11px] font-mono text-[var(--text-secondary)]">
                        tenant={a.tenantId} • faculty={a.facultyId ?? '-'} • dept={a.departmentId ?? '-'}
                      </span>
                    </div>
                    <button
                      onClick={() => handleRevoke(a.id)}
                      className="p-2 rounded-lg text-red-400 hover:bg-red-500/15 transition"
                      title="Bekor qilish"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <form
            onSubmit={handleFetchGpa}
            className="p-6 rounded-2xl bg-[var(--surface-card)] border border-[var(--border-subtle)] space-y-4"
          >
            <div className="flex items-center gap-2 font-bold text-emerald-400 text-sm">
              <GraduationCap size={18} /> Talaba GPA Tekshiruvi (100 ballik tizim)
            </div>
            <div className="flex gap-2">
              <input
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                placeholder="Student ID..."
                className="flex-1 px-3 py-2 rounded-xl bg-[var(--surface-base)] border border-[var(--border-subtle)] text-sm"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm"
              >
                <Calculator size={16} /> Hisoblash
              </button>
            </div>
            {gpaSummary && (
              <div className="grid grid-cols-3 gap-3 pt-2">
                <div className="p-3 rounded-xl bg-[var(--surface-base)] border border-[var(--border-subtle)]">
                  <span className="text-[11px] text-[var(--text-secondary)] block">Kreditlar</span>
                  <span className="text-lg font-black">{gpaSummary.totalCredits}</span>
                </div>
                <div className="p-3 rounded-xl bg-[var(--surface-base)] border border-[var(--border-subtle)]">
                  <span className="text-[11px] text-[var(--text-secondary)] block">GPA (4.0)</span>
                  <span className="text-lg font-black text-emerald-400">{gpaSummary.gpa}</span>
                </div>
                <div className="p-3 rounded-xl bg-[var(--surface-base)] border border-[var(--border-subtle)]">
                  <span className="text-[11px] text-[var(--text-secondary)] block">O'rtacha ball</span>
                  <span className="text-lg font-black">{gpaSummary.averageScore}</span>
                </div>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};

export default AcademicAdminPage;
