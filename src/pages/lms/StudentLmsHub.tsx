import { useContext, useEffect, useState } from 'react';
import { BookOpen, FileText, Award, CheckSquare, Megaphone, Download, ExternalLink, Send, Play, Pin } from 'lucide-react';
import toast from 'react-hot-toast';
import client from '../../api/client';
import { AuthContext } from '../../context/AuthContext';
import { downloadProtectedFile, lmsApi } from '../../api/lms';
import type {
  AnnouncementDto,
  AssignmentDto,
  AssignmentSubmissionDto,
  CourseMaterialDto,
  QuizAttemptDto,
  QuizDto,
  StartQuizResponse,
  StudentGradebookDto
} from '../../api/lms';

type Tab = 'materials' | 'assignments' | 'grades' | 'quizzes' | 'announcements';

interface SubjectOption {
  id: number;
  name: string;
}

const StudentLmsHub = () => {
  const auth = useContext(AuthContext);
  const [tab, setTab] = useState<Tab>('materials');

  // Materials
  const [subjects, setSubjects] = useState<SubjectOption[]>([]);
  const [selectedSubjectId, setSelectedSubjectId] = useState<number>(0);
  const [materials, setMaterials] = useState<CourseMaterialDto[]>([]);

  // Assignments
  const [assignments, setAssignments] = useState<AssignmentDto[]>([]);
  const [submissions, setSubmissions] = useState<AssignmentSubmissionDto[]>([]);
  const [activeAssignmentId, setActiveAssignmentId] = useState<number | null>(null);
  const [answerText, setAnswerText] = useState('');
  const [submitFile, setSubmitFile] = useState<File | null>(null);

  // Grades
  const [gradebook, setGradebook] = useState<StudentGradebookDto | null>(null);

  // Quizzes
  const [quizzes, setQuizzes] = useState<QuizDto[]>([]);
  const [attempts, setAttempts] = useState<QuizAttemptDto[]>([]);
  const [activeQuiz, setActiveQuiz] = useState<StartQuizResponse | null>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, string>>({});

  // Announcements
  const [announcements, setAnnouncements] = useState<AnnouncementDto[]>([]);

  const loadSubjectsFromTimetable = async () => {
    try {
      const username = auth?.user?.username;
      if (!username) return;
      const res = await client.get(`/api/v1/student/attendance/stats`);
      const details = res.data?.subjectDetails || [];
      const list: SubjectOption[] = details.map((d: any) => ({ id: d.subjectId, name: d.subjectName }));
      setSubjects(list);
      if (list.length > 0 && !selectedSubjectId) {
        setSelectedSubjectId(list[0].id);
      }
    } catch {
      // ignore if stats empty
    }
  };

  useEffect(() => {
    loadSubjectsFromTimetable();
  }, []);

  useEffect(() => {
    if (tab === 'materials' && selectedSubjectId) {
      lmsApi.getMaterialsBySubject(selectedSubjectId).then((r) => setMaterials(r.data?.data || [])).catch(() => { });
    } else if (tab === 'assignments') {
      lmsApi.getStudentAssignments().then((r) => setAssignments(r.data?.data || [])).catch(() => { });
      lmsApi.getMySubmissions().then((r) => setSubmissions(r.data?.data || [])).catch(() => { });
    } else if (tab === 'grades') {
      lmsApi.getStudentGradebook().then((r) => setGradebook(r.data?.data || null)).catch(() => { });
    } else if (tab === 'quizzes') {
      lmsApi.getStudentQuizzes().then((r) => setQuizzes(r.data?.data || [])).catch(() => { });
      lmsApi.getMyQuizAttempts().then((r) => setAttempts(r.data?.data || [])).catch(() => { });
    } else if (tab === 'announcements') {
      lmsApi.getStudentAnnouncements().then((r) => setAnnouncements(r.data?.data || [])).catch(() => { });
    }
  }, [tab, selectedSubjectId]);

  const handleSubmitAssignment = async (assignmentId: number) => {
    const fd = new FormData();
    if (answerText.trim()) fd.append('answerText', answerText.trim());
    if (submitFile) fd.append('file', submitFile);

    try {
      await lmsApi.submitAssignment(assignmentId, fd);
      toast.success('Topshiriq yuborildi!');
      setActiveAssignmentId(null);
      setAnswerText('');
      setSubmitFile(null);
      const r = await lmsApi.getMySubmissions();
      setSubmissions(r.data?.data || []);
    } catch (e: any) {
      toast.error(e.response?.data?.message || 'Yuborishda xatolik');
    }
  };

  const handleStartQuiz = async (quizId: number) => {
    try {
      const res = await lmsApi.startQuiz(quizId);
      setActiveQuiz(res.data?.data || null);
      setQuizAnswers({});
    } catch (e: any) {
      toast.error(e.response?.data?.message || 'Testni boshlab bo‘lmadi');
    }
  };

  const handleSubmitQuiz = async () => {
    if (!activeQuiz) return;
    try {
      const res = await lmsApi.submitQuiz(activeQuiz.attemptId, quizAnswers);
      const result: QuizAttemptDto = res.data?.data;
      toast.success(`Natija: ${result.score} / ${result.maxScore} (${result.correctCount}/${result.totalQuestions})`);
      setActiveQuiz(null);
      setQuizAnswers({});
      const att = await lmsApi.getMyQuizAttempts();
      setAttempts(att.data?.data || []);
    } catch (e: any) {
      toast.error(e.response?.data?.message || 'Testni yakunlashda xatolik');
    }
  };

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'materials', label: 'Materiallar', icon: <BookOpen size={16} /> },
    { id: 'assignments', label: 'Vazifalar', icon: <FileText size={16} /> },
    { id: 'grades', label: 'Baholar & GPA', icon: <Award size={16} /> },
    { id: 'quizzes', label: 'Testlar', icon: <CheckSquare size={16} /> },
    { id: 'announcements', label: 'E’lonlar', icon: <Megaphone size={16} /> }
  ];

  return (
    <div className="space-y-6 pb-12">
      <div className="flex items-center gap-4">
        <div className="p-3 bg-emerald-500/10 rounded-2xl border border-emerald-500/20 text-emerald-400">
          <BookOpen size={28} />
        </div>
        <div>
          <h1 className="text-3xl font-black text-[var(--text-primary)] uppercase italic tracking-tighter">
            Talaba <span className="text-emerald-400">LMS</span>
          </h1>
          <p className="text-[10px] text-[var(--text-secondary)] font-mono uppercase tracking-[0.25em]">
            Materiallar • Vazifalar • Baholar • Testlar
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider border transition ${tab === t.id
              ? 'bg-emerald-500 text-black border-emerald-500'
              : 'bg-[var(--surface-card)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:text-[var(--text-primary)]'
              }`}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {/* MATERIALS TAB */}
      {tab === 'materials' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={selectedSubjectId}
              onChange={(e) => setSelectedSubjectId(Number(e.target.value))}
              className="bg-[var(--surface-card)] border border-[var(--border-subtle)] rounded-xl px-4 py-2.5 text-sm text-[var(--text-primary)]"
            >
              <option value={0}>Fanni tanlang</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>

          {materials.length === 0 ? (
            <div className="p-8 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] text-center text-[var(--text-secondary)]">
              Tanlangan fan bo‘yicha materiallar topilmadi.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {materials.map((m) => (
                <div key={m.id} className="p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400">
                      {m.type}
                    </span>
                    <span className="text-[11px] font-mono text-[var(--text-secondary)]">{m.createdAt}</span>
                  </div>
                  <h3 className="font-bold text-lg text-[var(--text-primary)]">{m.title}</h3>
                  {m.topicTitle && <p className="text-xs text-emerald-400">Mavzu: {m.topicTitle}</p>}
                  {m.description && <p className="text-sm text-[var(--text-secondary)]">{m.description}</p>}
                  <div className="pt-2 flex flex-wrap gap-2">
                    {m.downloadUrl && (
                      <button
                        onClick={() => downloadProtectedFile(m.downloadUrl!, m.fileName || 'material')}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/15 text-emerald-400 text-xs font-bold hover:bg-emerald-500 hover:text-black transition"
                      >
                        <Download size={14} /> {m.fileName || 'Yuklab olish'}
                      </button>
                    )}
                    {m.externalUrl && (
                      <a
                        href={m.externalUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500/15 text-cyan-400 text-xs font-bold hover:bg-cyan-500 hover:text-black transition"
                      >
                        <ExternalLink size={14} /> Havolani ochish
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ASSIGNMENTS TAB */}
      {tab === 'assignments' && (
        <div className="space-y-4">
          {assignments.length === 0 ? (
            <div className="p-8 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] text-center text-[var(--text-secondary)]">
              Guruhingiz uchun topshiriqlar yo‘q.
            </div>
          ) : (
            assignments.map((a) => {
              const sub = submissions.find((s) => s.assignmentId === a.id);
              const isOpen = activeAssignmentId === a.id;
              return (
                <div key={a.id} className="p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 mr-2">
                        {a.subjectName}
                      </span>
                      <span className="text-xs font-mono text-[var(--text-secondary)]">Muddat: {a.dueDate}</span>
                    </div>
                    <span className="text-xs font-black text-emerald-400">Max ball: {a.maxScore}</span>
                  </div>
                  <h3 className="font-bold text-lg text-[var(--text-primary)]">{a.title}</h3>
                  {a.description && <p className="text-sm text-[var(--text-secondary)]">{a.description}</p>}

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    {a.attachmentUrl && (
                      <button
                        onClick={() => downloadProtectedFile(a.attachmentUrl!, a.attachmentName || 'assignment')}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 text-xs font-bold hover:bg-white/10"
                      >
                        <Download size={14} /> {a.attachmentName}
                      </button>
                    )}

                    {sub ? (
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="px-2.5 py-1 rounded-lg bg-cyan-500/15 text-cyan-400 font-bold">
                          Holat: {sub.status}
                        </span>
                        {sub.score !== undefined && sub.score !== null && (
                          <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-400 font-black">
                            Ball: {sub.score} / {sub.maxScore}
                          </span>
                        )}
                        {sub.feedback && <span className="text-[var(--text-secondary)]">Izoh: {sub.feedback}</span>}
                      </div>
                    ) : null}

                    {sub?.status !== 'GRADED' && (
                      <button
                        onClick={() => setActiveAssignmentId(isOpen ? null : a.id)}
                        className="ml-auto flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500 text-black text-xs font-black uppercase"
                      >
                        <Send size={14} /> {sub ? 'Qayta yuborish' : 'Topshirish'}
                      </button>
                    )}
                  </div>

                  {isOpen && (
                    <div className="pt-3 border-t border-[var(--border-subtle)] space-y-3">
                      <textarea
                        rows={3}
                        placeholder="Javob matni..."
                        value={answerText}
                        onChange={(e) => setAnswerText(e.target.value)}
                        className="w-full bg-[var(--surface-input)] border border-[var(--border-subtle)] rounded-xl p-3 text-sm text-[var(--text-primary)]"
                      />
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <input
                          type="file"
                          onChange={(e) => setSubmitFile(e.target.files?.[0] || null)}
                          className="text-xs text-[var(--text-secondary)]"
                        />
                        <button
                          onClick={() => handleSubmitAssignment(a.id)}
                          className="px-4 py-2 rounded-xl bg-emerald-500 text-black font-black text-xs uppercase"
                        >
                          Yuborish
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* GRADES TAB */}
      {tab === 'grades' && (
        <div className="space-y-5">
          {gradebook && (
            <div className="p-6 rounded-3xl border border-emerald-500/25 bg-emerald-500/5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-mono uppercase text-[var(--text-secondary)]">Umumiy GPA</p>
                <p className="text-4xl font-black text-emerald-400">{gradebook.overallGpa}</p>
              </div>
              <div className="text-right">
                <p className="font-bold text-[var(--text-primary)]">{gradebook.fullName}</p>
                <p className="text-xs text-[var(--text-secondary)]">{gradebook.groupName || ''}</p>
              </div>
            </div>
          )}

          {!gradebook || gradebook.subjects.length === 0 ? (
            <div className="p-8 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] text-center text-[var(--text-secondary)]">
              Hozircha baholar mavjud emas.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {gradebook.subjects.map((s) => (
                <div key={`${s.subjectId}-${s.semester}`} className="p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-[var(--text-primary)]">{s.subjectName}</h3>
                    <span className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-400 font-black text-xs">
                      {s.numericGrade} ({s.letterGrade}) • {s.percentage}%
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] font-mono">
                    Semestr {s.semester} • Ball: {s.earnedScore} / {s.maxPossibleScore} • GPA: {s.gpaPoint}
                  </p>
                  {s.records.length > 0 && (
                    <div className="space-y-1.5 pt-2 border-t border-[var(--border-subtle)]">
                      {s.records.map((r) => (
                        <div key={r.id} className="flex items-center justify-between text-xs">
                          <span className="text-[var(--text-secondary)]">{r.gradeType} {r.comment ? `— ${r.comment}` : ''}</span>
                          <span className="font-bold text-[var(--text-primary)]">{r.score}/{r.maxScore}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* QUIZZES TAB */}
      {tab === 'quizzes' && (
        <div className="space-y-6">
          {activeQuiz ? (
            <div className="p-6 rounded-3xl border border-emerald-500/30 bg-[var(--surface-card)] space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-black text-[var(--text-primary)]">{activeQuiz.quiz.title}</h2>
                  <p className="text-xs text-[var(--text-secondary)]">Davomiyligi: {activeQuiz.quiz.durationMinutes} daqiqa</p>
                </div>
                <button
                  onClick={() => setActiveQuiz(null)}
                  className="text-xs text-red-400 font-bold"
                >
                  Yopish
                </button>
              </div>

              <div className="space-y-4">
                {activeQuiz.questions.map((q, idx) => (
                  <div key={q.id} className="p-4 rounded-2xl border border-[var(--border-subtle)] space-y-3">
                    <p className="font-bold text-[var(--text-primary)]">
                      {idx + 1}. {q.questionText} <span className="text-xs text-emerald-400">({q.points} ball)</span>
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {(['A', 'B', 'C', 'D'] as const).map((opt) => {
                        const text = q[`option${opt}` as keyof typeof q] as string;
                        const selected = quizAnswers[q.id] === opt;
                        return (
                          <button
                            key={opt}
                            onClick={() => setQuizAnswers({ ...quizAnswers, [q.id]: opt })}
                            className={`text-left p-3 rounded-xl border text-sm transition ${selected
                              ? 'border-emerald-500 bg-emerald-500/20 text-emerald-300 font-bold'
                              : 'border-[var(--border-subtle)] hover:bg-white/5 text-[var(--text-primary)]'
                              }`}
                          >
                            <span className="font-black mr-2">{opt})</span> {text}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={handleSubmitQuiz}
                className="px-6 py-3 rounded-xl bg-emerald-500 text-black font-black text-xs uppercase tracking-wider"
              >
                Testni yakunlash
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {quizzes.map((q) => (
                  <div key={q.id} className="p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] space-y-2">
                    <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400">
                      {q.subjectName}
                    </span>
                    <h3 className="font-bold text-lg text-[var(--text-primary)]">{q.title}</h3>
                    <p className="text-xs text-[var(--text-secondary)]">
                      {q.durationMinutes} daqiqa • Max urinish: {q.maxAttempts}
                    </p>
                    <button
                      onClick={() => handleStartQuiz(q.id)}
                      className="mt-2 flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500 text-black font-black text-xs uppercase"
                    >
                      <Play size={14} /> Boshlash
                    </button>
                  </div>
                ))}
              </div>

              {attempts.length > 0 && (
                <div className="space-y-2">
                  <h3 className="font-bold text-sm uppercase text-[var(--text-secondary)]">Mening urinishlarim</h3>
                  {attempts.map((a) => (
                    <div key={a.id} className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] flex items-center justify-between text-sm">
                      <div>
                        <p className="font-bold text-[var(--text-primary)]">{a.quizTitle}</p>
                        <p className="text-xs text-[var(--text-secondary)]">{a.submittedAt || a.startedAt}</p>
                      </div>
                      <span className="font-black text-emerald-400">
                        {a.score} / {a.maxScore} ({a.correctCount}/{a.totalQuestions})
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* ANNOUNCEMENTS TAB */}
      {tab === 'announcements' && (
        <div className="space-y-3">
          {announcements.length === 0 ? (
            <div className="p-8 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] text-center text-[var(--text-secondary)]">
              Hozircha e’lonlar yo‘q.
            </div>
          ) : (
            announcements.map((a) => (
              <div key={a.id} className="p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    {a.isPinned && <Pin size={14} className="text-emerald-400" />}
                    <span className="font-bold text-emerald-400">{a.authorName}</span>
                    {a.subjectName && <span className="px-2 py-0.5 rounded bg-white/5">{a.subjectName}</span>}
                  </div>
                  <span className="font-mono text-[var(--text-secondary)]">{a.createdAt}</span>
                </div>
                <h3 className="font-bold text-lg text-[var(--text-primary)]">{a.title}</h3>
                <p className="text-sm text-[var(--text-secondary)] whitespace-pre-line">{a.content}</p>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default StudentLmsHub;
