import { useEffect, useState } from 'react';
import { Bell, Check, CheckCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { lmsApi } from '../../api/lms';
import type { NotificationDto } from '../../api/lms';

const NotificationsPage = () => {
  const [items, setItems] = useState<NotificationDto[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const res = await lmsApi.getNotifications();
      setItems(res.data?.data || []);
    } catch {
      toast.error('Bildirishnomalarni yuklab bo‘lmadi');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleMarkRead = async (id: number) => {
    try {
      await lmsApi.markNotificationRead(id);
      setItems((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
    } catch {
      toast.error('Xatolik yuz berdi');
    }
  };

  const handleMarkAll = async () => {
    try {
      await lmsApi.markAllNotificationsRead();
      setItems((prev) => prev.map((n) => ({ ...n, isRead: true })));
      toast.success('Barcha bildirishnomalar o‘qildi');
    } catch {
      toast.error('Xatolik yuz berdi');
    }
  };

  const unreadCount = items.filter((i) => !i.isRead).length;

  return (
    <div className="space-y-6 pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-cyan-500/10 rounded-2xl border border-cyan-500/20 text-cyan-400">
            <Bell size={28} />
          </div>
          <div>
            <h1 className="text-3xl font-black text-[var(--text-primary)] uppercase italic tracking-tighter">
              Bildirishnomalar
            </h1>
            <p className="text-xs text-[var(--text-secondary)] font-mono uppercase tracking-widest">
              O‘qilmagan: {unreadCount}
            </p>
          </div>
        </div>

        {unreadCount > 0 && (
          <button
            onClick={handleMarkAll}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-500 text-black font-black text-xs uppercase tracking-wider hover:opacity-90 transition"
          >
            <CheckCheck size={16} /> Barchasini o‘qilgan qilish
          </button>
        )}
      </div>

      {loading ? (
        <div className="p-10 text-center text-[var(--text-secondary)]">Yuklanmoqda...</div>
      ) : items.length === 0 ? (
        <div className="p-12 rounded-3xl border border-[var(--border-subtle)] bg-[var(--surface-card)] text-center text-[var(--text-secondary)]">
          Hozircha bildirishnomalar yo‘q.
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((n) => (
            <div
              key={n.id}
              className={`p-5 rounded-2xl border transition flex items-start justify-between gap-4 ${n.isRead
                ? 'border-[var(--border-subtle)] bg-[var(--surface-card)] opacity-75'
                : 'border-cyan-500/30 bg-cyan-500/5'
                }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-md bg-cyan-500/15 text-cyan-400">
                    {n.type}
                  </span>
                  <span className="text-[11px] text-[var(--text-secondary)] font-mono">{n.createdAt}</span>
                </div>
                <h3 className="font-bold text-[var(--text-primary)]">{n.title}</h3>
                <p className="text-sm text-[var(--text-secondary)]">{n.message}</p>
              </div>
              {!n.isRead && (
                <button
                  onClick={() => handleMarkRead(n.id)}
                  className="shrink-0 p-2 rounded-xl bg-cyan-500/10 text-cyan-400 hover:bg-cyan-500 hover:text-black transition"
                  title="O‘qildi"
                >
                  <Check size={16} />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default NotificationsPage;
