import React, { useContext, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import {
  UserPlus,
  Users,
  ShieldAlert,
  Trash2,
  Edit3,
  RefreshCw,
  Check,
  X,
} from 'lucide-react';
import { AuthContext } from '../../context/AuthContext';
import { ROLES, ROLE_LABELS } from '../../constants/roles';
import { staffApi, type StaffAccountView } from '../../api/staff';

const PRIVILEGED_ROLES: string[] = [ROLES.SUPER_ADMIN, ROLES.ADMIN];
const STAFF_ROLES: string[] = [
  ROLES.RECTOR,
  ROLES.VICE_RECTOR,
  ROLES.ACADEMIC_AFFAIRS,
  ROLES.DEAN,
  ROLES.VICE_DEAN,
  ROLES.HEAD_OF_DEPARTMENT,
  ROLES.TEACHER,
  ROLES.DECAN,
];

const StaffManagementPage: React.FC = () => {
  const auth = useContext(AuthContext);
  const userRoles = auth?.user?.roles?.length ? auth.user.roles : auth?.user?.role ? [auth.user.role] : [];
  const isSuperAdmin = userRoles.includes(ROLES.SUPER_ADMIN);

  const creatableRoles = isSuperAdmin ? [...PRIVILEGED_ROLES, ...STAFF_ROLES] : STAFF_ROLES;

  const [accounts, setAccounts] = useState<StaffAccountView[]>([]);
  const [filterRole, setFilterRole] = useState<string>('');
  const [loading, setLoading] = useState(false);

  // Create form
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<string>(isSuperAdmin ? ROLES.ADMIN : ROLES.HEAD_OF_DEPARTMENT);
  const [tenantId, setTenantId] = useState('default');
  const [facultyId, setFacultyId] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [positionTitle, setPositionTitle] = useState('');
  const [assignScope, setAssignScope] = useState(true);

  // Edit modal/inline
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editFullName, setEditFullName] = useState('');
  const [editPassword, setEditPassword] = useState('');
  const [editRole, setEditRole] = useState('');

  const loadAccounts = async (selectedRole = filterRole) => {
    setLoading(true);
    try {
      const data = await staffApi.listAccounts(isSuperAdmin, selectedRole || undefined);
      setAccounts(data);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Ro'yxatni yuklashda xatolik");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAccounts('');
  }, [isSuperAdmin]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || password.length < 6) {
      return toast.error("Login va kamida 6 belgili parol kiriting");
    }
    setLoading(true);
    try {
      await staffApi.createAccount(
        {
          username: username.trim(),
          password,
          fullName: fullName.trim() || username.trim(),
          role,
          tenantId: tenantId.trim() || 'default',
          facultyId: facultyId ? Number(facultyId) : null,
          departmentId: departmentId ? Number(departmentId) : null,
          positionTitle: positionTitle.trim() || null,
          assignScope,
        },
        isSuperAdmin
      );
      toast.success(`Foydalanuvchi yaratildi: ${username}`);
      setUsername('');
      setPassword('');
      setFullName('');
      setPositionTitle('');
      await loadAccounts();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Yaratishda xatolik');
    } finally {
      setLoading(false);
    }
  };

  const startEdit = (acc: StaffAccountView) => {
    setEditingId(acc.id);
    setEditFullName(acc.fullName);
    setEditPassword('');
    setEditRole(acc.role);
  };

  const handleSaveEdit = async (userId: number) => {
    try {
      await staffApi.updateAccount(
        userId,
        {
          fullName: editFullName.trim() || undefined,
          password: editPassword.trim() || undefined,
          role: editRole || undefined,
        },
        isSuperAdmin
      );
      toast.success('Hisob yangilandi');
      setEditingId(null);
      await loadAccounts();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Yangilashda xatolik');
    }
  };

  const handleDelete = async (userId: number, uname: string) => {
    if (!window.confirm(`${uname} hisobini o'chirishni tasdiqlaysizmi?`)) return;
    try {
      await staffApi.deleteAccount(userId);
      toast.success(`${uname} o'chirildi`);
      await loadAccounts();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "O'chirishda xatolik");
    }
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-cyan-400">
            {isSuperAdmin ? 'ROLE_SUPER_ADMIN • Platform & Admin Management' : 'ROLE_ADMIN • Academic Staff Management'}
          </span>
          <h1 className="text-2xl md:text-3xl font-black tracking-tight mt-1">
            {isSuperAdmin ? 'Super Admin, Admin va Xodimlar Boshqaruvi' : 'Akademik Xodimlar Boshqaruvi'}
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={filterRole}
            onChange={(e) => {
              setFilterRole(e.target.value);
              loadAccounts(e.target.value);
            }}
            className="px-3 py-2 rounded-xl bg-[var(--surface-card)] border border-[var(--border-subtle)] text-sm"
          >
            <option value="">Barcha rollar</option>
            {[...PRIVILEGED_ROLES, ...STAFF_ROLES, ROLES.STUDENT].map((r) => (
              <option key={r} value={r}>{ROLE_LABELS[r] || r}</option>
            ))}
          </select>
          <button
            onClick={() => loadAccounts()}
            className="p-2.5 rounded-xl bg-[var(--surface-card)] border border-[var(--border-subtle)] hover:border-cyan-500/40"
            title="Yangilash"
          >
            <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Yaratish formasi */}
        <form
          onSubmit={handleCreate}
          className="lg:col-span-5 p-6 rounded-2xl bg-[var(--surface-card)] border border-[var(--border-subtle)] space-y-4 h-fit"
        >
          <div className="flex items-center gap-2 font-bold text-cyan-400">
            <UserPlus size={18} /> Yangi Hisob Yaratish
          </div>

          {!isSuperAdmin && (
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs flex items-center gap-2">
              <ShieldAlert size={16} className="shrink-0" />
              <span>Admin va Super Admin yaratish faqat ROLE_SUPER_ADMIN uchun ruxsat etilgan.</span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-[var(--text-secondary)] block mb-1">Username (Login)</label>
              <input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="masalan: rector_tatu"
                className="w-full px-3 py-2 rounded-xl bg-[var(--surface-base)] border border-[var(--border-subtle)] text-sm"
              />
            </div>
            <div>
              <label className="text-xs text-[var(--text-secondary)] block mb-1">Parol (min 6)</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••"
                className="w-full px-3 py-2 rounded-xl bg-[var(--surface-base)] border border-[var(--border-subtle)] text-sm"
              />
            </div>
          </div>

          <div>
            <label className="text-xs text-[var(--text-secondary)] block mb-1">F.I.O (To'liq ism)</label>
            <input
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Masalan: Alisher Valiyev"
              className="w-full px-3 py-2 rounded-xl bg-[var(--surface-base)] border border-[var(--border-subtle)] text-sm"
            />
          </div>

          <div>
            <label className="text-xs text-[var(--text-secondary)] block mb-1">Asosiy Rol</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-[var(--surface-base)] border border-[var(--border-subtle)] text-sm"
            >
              {creatableRoles.map((r) => (
                <option key={r} value={r}>{ROLE_LABELS[r] || r} ({r})</option>
              ))}
            </select>
          </div>

          <div className="pt-2 border-t border-[var(--border-subtle)] space-y-3">
            <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={assignScope}
                onChange={(e) => setAssignScope(e.target.checked)}
                className="rounded border-[var(--border-subtle)]"
              />
              Tashkiliy scope (UserRoleAssignment) biriktirish
            </label>

            {assignScope && (
              <>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="text-[11px] text-[var(--text-secondary)] block mb-1">Tenant ID</label>
                    <input
                      value={tenantId}
                      onChange={(e) => setTenantId(e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-[var(--surface-base)] border border-[var(--border-subtle)] text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-[var(--text-secondary)] block mb-1">Faculty ID</label>
                    <input
                      type="number"
                      value={facultyId}
                      onChange={(e) => setFacultyId(e.target.value)}
                      placeholder="-"
                      className="w-full px-2.5 py-1.5 rounded-lg bg-[var(--surface-base)] border border-[var(--border-subtle)] text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-[var(--text-secondary)] block mb-1">Dept ID</label>
                    <input
                      type="number"
                      value={departmentId}
                      onChange={(e) => setDepartmentId(e.target.value)}
                      placeholder="-"
                      className="w-full px-2.5 py-1.5 rounded-lg bg-[var(--surface-base)] border border-[var(--border-subtle)] text-xs"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-[11px] text-[var(--text-secondary)] block mb-1">Lavozim nomi (ixtiyoriy)</label>
                  <input
                    value={positionTitle}
                    onChange={(e) => setPositionTitle(e.target.value)}
                    placeholder="Masalan: AKT fakulteti dekani"
                    className="w-full px-2.5 py-1.5 rounded-lg bg-[var(--surface-base)] border border-[var(--border-subtle)] text-xs"
                  />
                </div>
              </>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-sm transition disabled:opacity-50"
          >
            Hisobni Yaratish
          </button>
        </form>

        {/* Foydalanuvchilar ro'yxati */}
        <div className="lg:col-span-7 p-6 rounded-2xl bg-[var(--surface-card)] border border-[var(--border-subtle)] space-y-4">
          <div className="flex items-center gap-2 font-bold text-sm text-cyan-400">
            <Users size={18} /> Tizim Foydalanuvchilari ({accounts.length})
          </div>

          <div className="space-y-2.5 max-h-[650px] overflow-y-auto pr-1">
            {accounts.map((acc) => {
              const isEditing = editingId === acc.id;
              const isPriv = PRIVILEGED_ROLES.includes(acc.role);

              return (
                <div
                  key={acc.id}
                  className="p-4 rounded-xl bg-[var(--surface-base)] border border-[var(--border-subtle)] space-y-2"
                >
                  {isEditing ? (
                    <div className="space-y-2">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <input
                          value={editFullName}
                          onChange={(e) => setEditFullName(e.target.value)}
                          placeholder="F.I.O"
                          className="px-2.5 py-1.5 rounded-lg bg-[var(--surface-card)] border border-[var(--border-subtle)] text-xs"
                        />
                        <input
                          type="password"
                          value={editPassword}
                          onChange={(e) => setEditPassword(e.target.value)}
                          placeholder="Yangi parol (ixtiyoriy)"
                          className="px-2.5 py-1.5 rounded-lg bg-[var(--surface-card)] border border-[var(--border-subtle)] text-xs"
                        />
                        <select
                          value={editRole}
                          onChange={(e) => setEditRole(e.target.value)}
                          className="px-2.5 py-1.5 rounded-lg bg-[var(--surface-card)] border border-[var(--border-subtle)] text-xs"
                        >
                          {creatableRoles.map((r) => (
                            <option key={r} value={r}>{ROLE_LABELS[r] || r}</option>
                          ))}
                        </select>
                      </div>
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => setEditingId(null)}
                          className="inline-flex items-center gap-1 px-3 py-1 rounded-lg border border-[var(--border-subtle)] text-xs"
                        >
                          <X size={13} /> Bekor
                        </button>
                        <button
                          onClick={() => handleSaveEdit(acc.id)}
                          className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-emerald-500 text-slate-950 font-bold text-xs"
                        >
                          <Check size={13} /> Saqlash
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-bold text-sm">{acc.fullName || acc.username}</span>
                          <span className="text-xs font-mono text-[var(--text-secondary)]">@{acc.username}</span>
                          <span
                            className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                              acc.role === ROLES.SUPER_ADMIN
                                ? 'bg-purple-500/20 text-purple-300'
                                : acc.role === ROLES.ADMIN
                                ? 'bg-cyan-500/20 text-cyan-300'
                                : 'bg-slate-500/20 text-slate-300'
                            }`}
                          >
                            {ROLE_LABELS[acc.role] || acc.role}
                          </span>
                        </div>
                        {acc.assignments.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 mt-2">
                            {acc.assignments.map((a) => (
                              <span
                                key={a.id}
                                className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-[var(--surface-card)] border border-[var(--border-subtle)] text-[var(--text-secondary)]"
                              >
                                {ROLE_LABELS[a.role] || a.role} • {a.tenantId}
                                {a.facultyId ? ` • fac:${a.facultyId}` : ''}
                                {a.departmentId ? ` • dept:${a.departmentId}` : ''}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        {(!isPriv || isSuperAdmin) && (
                          <button
                            onClick={() => startEdit(acc)}
                            className="p-1.5 rounded-lg hover:bg-[var(--surface-hover)] text-[var(--text-secondary)] hover:text-cyan-400"
                            title="Tahrirlash"
                          >
                            <Edit3 size={15} />
                          </button>
                        )}
                        {isSuperAdmin && acc.username !== auth?.user?.username && (
                          <button
                            onClick={() => handleDelete(acc.id, acc.username)}
                            className="p-1.5 rounded-lg hover:bg-red-500/15 text-[var(--text-secondary)] hover:text-red-400"
                            title="O'chirish"
                          >
                            <Trash2 size={15} />
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StaffManagementPage;
