import { useEffect, useState } from 'react';
import { BookOpen, FileText, Award, CheckSquare, Megaphone, Plus, Trash2, Download, Send, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import client from '../../api/client';
import { downloadProtectedFile, lmsApi } from '../../api/lms';
import type {
  AnnouncementDto,
  AssignmentDto,
  AssignmentSubmissionDto,
  CourseMaterialDto,
  GradeRecordDto,
  GradeType,
  QuizAttemptDto,
  QuizDto
} from '../../api/lms';

type Tab = 'materials' | 'assignments' | 'grades' | 'quizzes' | 'announcements';

interface SimpleItem {
  id: number;
  name?: string;
  title?: string;
}

interface StudentItem {
  studentId: string;
  fullName: string;
}

const TeacherLmsHub = () => {
  const [tab, setTab] = useState<Tab>('materials');
  const [subjects, setSubjects] = useState<SimpleItem[]>([]);
  const [groups, setGroups] = useState<SimpleItem[]>([]);
  const [topics, setTopics] = useState<SimpleItem[]>([]);

  // Materials
  const [matSubjectId, setMatSubjectId] = useState<number>(0);
  const [matTopicId, setMatTopicId] = useState<number>(0);
  const [matTitle, setMatTitle] = useState('');
  const [matDesc, setMatDesc] = useState('');
  const [matUrl, setMatUrl] = useState('');
  const [matFile, setMatFile] = useState<File | null>(null);
  const [materials, setMaterials] = useState<CourseMaterialDto[]>([]);

  // Assignments
  const [assignments, setAssignments] = useState<AssignmentDto[]>([]);
  const [assSubjectId, setAssSubjectId] = useState<number>(0);
  const [assGroupId, setAssGroupId] = useState<number>(0);
  const [assTitle, setAssTitle] = useState('');
  const [assDesc, setAssDesc] = useState('');
  const [assMaxScore, setAssMaxScore] = useState('100');
  const [assDueDate, setAssDueDate] = useState('');
  const [assFile, setAssFile] = useState<File | null>(null);
  const [selectedAssId, setSelectedAssId] = useState<number | null>(null);
  const [submissions, setSubmissions] = useState<AssignmentSubmissionDto[]>([]);
  const [gradeInputs, setGradeInputs] = useState<Record<number, { score: string; feedback: string }>>({});

  // Grades
  const [gradeSubjectId, setGradeSubjectId] = useState<number>(0);
  const [gradeGroupId, setGradeGroupId] = useState<number>(0);
  const [groupStudents, setGroupStudents] = useState<StudentItem[]>([]);
  const [gradeStudentId, setGradeStudentId] = useState('');
  const [gradeType, setGradeType] = useState<GradeType>('CURRENT');
  const [gradeScore, setGradeScore] = useState('');
  const [gradeMaxScore, setGradeMaxScore] = useState('100');
  const [gradeSemester, setGradeSemester] = useState('1');
  const [gradeComment, setGradeComment] = useState('');
  const [gradeRecords, setGradeRecords] = useState<GradeRecordDto[]>([]);

  // Quizzes
  const [quizzes, setQuizzes] = useState<QuizDto[]>([]);
  const [quizSubjectId, setQuizSubjectId] = useState<number>(0);
  const [quizGroupId, setQuizGroupId] = useState<number>(0);
  const [quizTitle, setQuizTitle] = useState('');
  const [quizDuration, setQuizDuration] = useState('30');
  const [quizMaxAttempts, setQuizMaxAttempts] = useState('1');
  const [activeQuizId, setActiveQuizId] = useState<number | null>(null);
  const [qText, setQText] = useState('');
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [optD, setOptD] = useState('');
  const [correctOpt, setCorrectOpt] = useState('A');
  const [qPoints, setQPoints] = useState('5');
  const [quizAttempts, setQuizAttempts] = useState<QuizAttemptDto[]>([]);

  // Announcements
  const [announcements, setAnnouncements] = useState<AnnouncementDto[]>([]);
  const [annTitle, setAnnTitle] = useState('');
  const [annContent, setAnnContent] = useState('');
  const [annGroupId, setAnnGroupId] = useState<number>(0);
  const [annSubjectId, setAnnSubjectId] = useState<number>(0);
  const [annPinned, setAnnPinned] = useState(false);

  useEffect(() => {
    client.get('/api/v1/teacher/subjects').then((r) => {
      const list = r.data || [];
      setSubjects(list);
      if (list.length > 0) {
        setMatSubjectId(list[0].id);
        setAssSubjectId(list[0].id);
        setGradeSubjectId(list[0].id);
        setQuizSubjectId(list[0].id);
      }
    }).catch(() => { });

    client.get('/api/v1/admin/get-groups').then((r) => {
      const list = r.data || [];
      setGroups(list);
      if (list.length > 0) {
        setGradeGroupId(list[0].id);
      }
    }).catch(() => { });
  }, []);

  useEffect(() => {
    if (matSubjectId) {
      client.get(`/api/v1/teacher/subjects/${matSubjectId}/topics`).then((r) => setTopics(r.data || [])).catch(() => { });
      lmsApi.getMaterialsBySubject(matSubjectId).then((r) => setMaterials(r.data?.data || [])).catch(() => { });
    }
  }, [matSubjectId]);

  useEffect(() => {
    if (tab === 'assignments') {
      lmsApi.getTeacherAssignments().then((r) => setAssignments(r.data?.data || [])).catch(() => { });
    } else if (tab === 'quizzes') {
      lmsApi.getTeacherQuizzes().then((r) => setQuizzes(r.data?.data || [])).catch(() => { });
    } else if (tab === 'announcements') {
      lmsApi.getTeacherAnnouncements().then((r) => setAnnouncements(r.data?.data || [])).catch(() => { });
    }
  }, [tab]);

  useEffect(() => {
    if (tab === 'grades' && gradeGroupId) {
      client.get('/api/v1/admin/get-students', { params: { groupId: gradeGroupId } })
        .then((r) => {
          const list = r.data || [];
          setGroupStudents(list);
          if (list.length > 0) setGradeStudentId(list[0].studentId);
        }).catch(() => { });
    }
    if (tab === 'grades' && gradeSubjectId && gradeGroupId) {
      lmsApi.getGroupGrades(gradeSubjectId, gradeGroupId)
        .then((r) => setGradeRecords(r.data?.data || [])).catch(() => { });
    }
  }, [tab, gradeSubjectId, gradeGroupId]);

  const handleUploadMaterial = async (e: React.FormEvent) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append('subjectId', String(matSubjectId));
    if (matTopicId) fd.append('topicId', String(matTopicId));
    fd.append('title', matTitle);
    if (matDesc) fd.append('description', matDesc);
    if (matUrl) fd.append('externalUrl', matUrl);
    if (matFile) fd.append('file', matFile);
    try {
      await lmsApi.uploadMaterial(fd);
      toast.success('Material yuklandi!');
      setMatTitle(''); setMatDesc(''); setMatUrl(''); setMatFile(null);
      const r = await lmsApi.getMaterialsBySubject(matSubjectId);
      setMaterials(r.data?.data || []);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Xatolik');
    }
  };

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append('subjectId', String(assSubjectId));
    if (assGroupId) fd.append('groupId', String(assGroupId));
    fd.append('title', assTitle);
    if (assDesc) fd.append('description', assDesc);
    fd.append('maxScore', assMaxScore);
    fd.append('dueDate', assDueDate.length === 16 ? `${assDueDate}:00` : assDueDate);
    if (assFile) fd.append('attachment', assFile);
    try {
      await lmsApi.createAssignment(fd);
      toast.success('Topshiriq yaratildi!');
      setAssTitle(''); setAssDesc(''); setAssFile(null);
      const r = await lmsApi.getTeacherAssignments();
      setAssignments(r.data?.data || []);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Xatolik');
    }
  };

  const handleViewSubmissions = async (assignmentId: number) => {
    setSelectedAssId(assignmentId);
    try {
      const r = await lmsApi.getAssignmentSubmissions(assignmentId);
      setSubmissions(r.data?.data || []);
    } catch {
      toast.error('Javoblarni yuklab bo‘lmadi');
    }
  };

  const handleGradeSubmission = async (subId: number) => {
    const inp = gradeInputs[subId];
    if (!inp?.score) return toast.error('Ball kiriting');
    try {
      await lmsApi.gradeSubmission(subId, Number(inp.score), inp.feedback);
      toast.success('Baholandi!');
      if (selectedAssId) handleViewSubmissions(selectedAssId);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Xatolik');
    }
  };

  const handleAddGrade = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await lmsApi.addGrade({
        studentId: gradeStudentId,
        subjectId: gradeSubjectId,
        gradeType,
        score: Number(gradeScore),
        maxScore: Number(gradeMaxScore),
        semester: Number(gradeSemester),
        comment: gradeComment || undefined
      });
      toast.success('Baho qo‘yildi!');
      setGradeScore(''); setGradeComment('');
      const r = await lmsApi.getGroupGrades(gradeSubjectId, gradeGroupId);
      setGradeRecords(r.data?.data || []);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Xatolik');
    }
  };

  const handleCreateQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await lmsApi.createQuiz({
        subjectId: quizSubjectId,
        groupId: quizGroupId || undefined,
        title: quizTitle,
        durationMinutes: Number(quizDuration),
        maxAttempts: Number(quizMaxAttempts)
      });
      toast.success('Test yaratildi!');
      setQuizTitle('');
      const r = await lmsApi.getTeacherQuizzes();
      setQuizzes(r.data?.data || []);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Xatolik');
    }
  };

  const handleAddQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeQuizId) return;
    try {
      await lmsApi.addQuizQuestion(activeQuizId, {
        questionText: qText, optionA: optA, optionB: optB, optionC: optC, optionD: optD,
        correctOption: correctOpt, points: Number(qPoints)
      });
      toast.success('Savol qo‘shildi!');
      setQText(''); setOptA(''); setOptB(''); setOptC(''); setOptD('');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Xatolik');
    }
  };

  const handleCreateAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await lmsApi.createAnnouncement({
        title: annTitle,
        content: annContent,
        subjectId: annSubjectId || undefined,
        groupId: annGroupId || undefined,
        isPinned: annPinned
      });
      toast.success('E’lon joylandi!');
      setAnnTitle(''); setAnnContent(''); setAnnPinned(false);
      const r = await lmsApi.getTeacherAnnouncements();
      setAnnouncements(r.data?.data || []);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Xatolik');
    }
  };

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'materials', label: 'Materiallar', icon: <BookOpen size={16} /> },
    { id: 'assignments', label: 'Vazifalar', icon: <FileText size={16} /> },
    { id: 'grades', label: 'Baholar', icon: <Award size={16} /> },
    { id: 'quizzes', label: 'Testlar', icon: <CheckSquare size={16} /> },
    { id: 'announcements', label: 'E’lonlar', icon: <Megaphone size={16} /> }
  ];

  const inputCls = 'w-full bg-[var(--surface-input)] border border-[var(--border-subtle)] rounded-xl px-3.5 py-2.5 text-sm text-[var(--text-primary)]';

  return (
    <div className="space-y-6 pb-12">
      <div className="flex items-center gap-4">
        <div className="p-3 bg-purple-500/10 rounded-2xl border border-purple-500/20 text-purple-400">
          <BookOpen size={28} />
        </div>
        <div>
          <h1 className="text-3xl font-black text-[var(--text-primary)] uppercase italic tracking-tighter">
            Ustoz <span className="text-purple-400">LMS</span>
          </h1>
          <p className="text-[10px] text-[var(--text-secondary)] font-mono uppercase tracking-[0.25em]">
            Materiallar • Vazifalar • Jurnal • Testlar • E’lonlar
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider border transition ${tab === t.id
              ? 'bg-purple-500 text-black border-purple-500'
              : 'bg-[var(--surface-card)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:text-[var(--text-primary)]'
              }`}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {/* MATERIALS */}
      {tab === 'materials' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form onSubmit={handleUploadMaterial} className="p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] space-y-3 h-fit">
            <h3 className="font-bold text-sm uppercase text-purple-400 flex items-center gap-2"><Plus size={16} /> Yangi material</h3>
            <select className={inputCls} value={matSubjectId} onChange={(e) => setMatSubjectId(Number(e.target.value))}>
              {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            <select className={inputCls} value={matTopicId} onChange={(e) => setMatTopicId(Number(e.target.value))}>
              <option value={0}>Mavzu (ixtiyoriy)</option>
              {topics.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}
            </select>
            <input className={inputCls} placeholder="Sarlavha" value={matTitle} onChange={(e) => setMatTitle(e.target.value)} required />
            <input className={inputCls} placeholder="Tavsif (ixtiyoriy)" value={matDesc} onChange={(e) => setMatDesc(e.target.value)} />
            <input className={inputCls} placeholder="YouTube / tashqi havola (ixtiyoriy)" value={matUrl} onChange={(e) => setMatUrl(e.target.value)} />
            <input type="file" onChange={(e) => setMatFile(e.target.files?.[0] || null)} className="text-xs text-[var(--text-secondary)]" />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-purple-500 text-black font-black text-xs uppercase">Yuklash</button>
          </form>

          <div className="lg:col-span-2 space-y-3">
            {materials.map((m) => (
              <div key={m.id} className="p-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] flex items-center justify-between gap-4">
                <div>
                  <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-purple-500/15 text-purple-400 mr-2">{m.type}</span>
                  <span className="font-bold text-[var(--text-primary)]">{m.title}</span>
                  <p className="text-xs text-[var(--text-secondary)]">{m.fileName || m.externalUrl}</p>
                </div>
                <div className="flex items-center gap-2">
                  {m.downloadUrl && (
                    <button onClick={() => downloadProtectedFile(m.downloadUrl!, m.fileName || 'file')} className="p-2 rounded-lg bg-white/5 hover:bg-white/10">
                      <Download size={15} />
                    </button>
                  )}
                  <button
                    onClick={async () => {
                      await lmsApi.deleteMaterial(m.id);
                      setMaterials((prev) => prev.filter((x) => x.id !== m.id));
                      toast.success('O‘chirildi');
                    }}
                    className="p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ASSIGNMENTS */}
      {tab === 'assignments' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form onSubmit={handleCreateAssignment} className="p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] space-y-3 h-fit">
            <h3 className="font-bold text-sm uppercase text-purple-400 flex items-center gap-2"><Plus size={16} /> Yangi vazifa</h3>
            <select className={inputCls} value={assSubjectId} onChange={(e) => setAssSubjectId(Number(e.target.value))}>
              {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            <select className={inputCls} value={assGroupId} onChange={(e) => setAssGroupId(Number(e.target.value))}>
              <option value={0}>Barcha guruhlar</option>
              {groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
            </select>
            <input className={inputCls} placeholder="Topshiriq nomi" value={assTitle} onChange={(e) => setAssTitle(e.target.value)} required />
            <textarea className={inputCls} rows={2} placeholder="Tavsif" value={assDesc} onChange={(e) => setAssDesc(e.target.value)} />
            <input className={inputCls} type="number" placeholder="Max ball" value={assMaxScore} onChange={(e) => setAssMaxScore(e.target.value)} required />
            <input className={inputCls} type="datetime-local" value={assDueDate} onChange={(e) => setAssDueDate(e.target.value)} required />
            <input type="file" onChange={(e) => setAssFile(e.target.files?.[0] || null)} className="text-xs text-[var(--text-secondary)]" />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-purple-500 text-black font-black text-xs uppercase">Yaratish</button>
          </form>

          <div className="lg:col-span-2 space-y-4">
            {assignments.map((a) => (
              <div key={a.id} className="p-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-bold text-[var(--text-primary)]">{a.title}</h4>
                    <p className="text-xs text-[var(--text-secondary)]">{a.subjectName} • {a.groupName || 'Umumiy'} • Muddat: {a.dueDate}</p>
                  </div>
                  <button
                    onClick={() => handleViewSubmissions(a.id)}
                    className="px-3 py-1.5 rounded-lg bg-purple-500/15 text-purple-400 text-xs font-bold"
                  >
                    Javoblarni ko‘rish
                  </button>
                </div>

                {selectedAssId === a.id && (
                  <div className="pt-3 border-t border-[var(--border-subtle)] space-y-2">
                    {submissions.length === 0 ? (
                      <p className="text-xs text-[var(--text-secondary)]">Hali javob topshirilmagan.</p>
                    ) : submissions.map((s) => (
                      <div key={s.id} className="p-3 rounded-xl bg-black/20 flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div>
                          <p className="font-bold text-[var(--text-primary)]">{s.studentName} ({s.status})</p>
                          {s.answerText && <p className="text-[var(--text-secondary)]">{s.answerText}</p>}
                          {s.downloadUrl && (
                            <button onClick={() => downloadProtectedFile(s.downloadUrl!, s.fileName || 'submission')} className="text-purple-400 underline mt-1">
                              {s.fileName}
                            </button>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            placeholder={`Ball/${s.maxScore}`}
                            className="w-20 bg-[var(--surface-input)] border border-[var(--border-subtle)] rounded-lg px-2 py-1"
                            value={gradeInputs[s.id]?.score ?? (s.score ?? '')}
                            onChange={(e) => setGradeInputs({ ...gradeInputs, [s.id]: { score: e.target.value, feedback: gradeInputs[s.id]?.feedback || '' } })}
                          />
                          <input
                            placeholder="Izoh"
                            className="w-28 bg-[var(--surface-input)] border border-[var(--border-subtle)] rounded-lg px-2 py-1"
                            value={gradeInputs[s.id]?.feedback ?? (s.feedback || '')}
                            onChange={(e) => setGradeInputs({ ...gradeInputs, [s.id]: { score: gradeInputs[s.id]?.score || String(s.score ?? ''), feedback: e.target.value } })}
                          />
                          <button onClick={() => handleGradeSubmission(s.id)} className="px-2.5 py-1 rounded-lg bg-purple-500 text-black font-bold">
                            Baholash
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* GRADES */}
      {tab === 'grades' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form onSubmit={handleAddGrade} className="p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] space-y-3 h-fit">
            <h3 className="font-bold text-sm uppercase text-purple-400">Baho qo‘yish</h3>
            <select className={inputCls} value={gradeSubjectId} onChange={(e) => setGradeSubjectId(Number(e.target.value))}>
              {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            <select className={inputCls} value={gradeGroupId} onChange={(e) => setGradeGroupId(Number(e.target.value))}>
              {groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
            </select>
            <select className={inputCls} value={gradeStudentId} onChange={(e) => setGradeStudentId(e.target.value)}>
              {groupStudents.map((st) => <option key={st.studentId} value={st.studentId}>{st.fullName}</option>)}
            </select>
            <select className={inputCls} value={gradeType} onChange={(e) => setGradeType(e.target.value as GradeType)}>
              <option value="CURRENT">Joriy (CURRENT)</option>
              <option value="MIDTERM">Oraliq (MIDTERM)</option>
              <option value="FINAL">Yakuniy (FINAL)</option>
              <option value="EXTRA">Qo‘shimcha (EXTRA)</option>
            </select>
            <div className="grid grid-cols-3 gap-2">
              <input className={inputCls} type="number" placeholder="Ball" value={gradeScore} onChange={(e) => setGradeScore(e.target.value)} required />
              <input className={inputCls} type="number" placeholder="Max" value={gradeMaxScore} onChange={(e) => setGradeMaxScore(e.target.value)} required />
              <input className={inputCls} type="number" placeholder="Sem" value={gradeSemester} onChange={(e) => setGradeSemester(e.target.value)} required />
            </div>
            <input className={inputCls} placeholder="Izoh (ixtiyoriy)" value={gradeComment} onChange={(e) => setGradeComment(e.target.value)} />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-purple-500 text-black font-black text-xs uppercase">Saqlash</button>
          </form>

          <div className="lg:col-span-2 space-y-2">
            {gradeRecords.map((r) => (
              <div key={r.id} className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] flex items-center justify-between text-sm">
                <div>
                  <p className="font-bold text-[var(--text-primary)]">{r.studentName} — {r.gradeType}</p>
                  <p className="text-xs text-[var(--text-secondary)]">Semestr {r.semester} {r.comment ? `• ${r.comment}` : ''}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-black text-purple-400">{r.score} / {r.maxScore}</span>
                  <button
                    onClick={async () => {
                      await lmsApi.deleteGrade(r.id);
                      setGradeRecords((prev) => prev.filter((x) => x.id !== r.id));
                    }}
                    className="p-1.5 rounded-lg bg-red-500/10 text-red-400"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* QUIZZES */}
      {tab === 'quizzes' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="space-y-4">
            <form onSubmit={handleCreateQuiz} className="p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] space-y-3">
              <h3 className="font-bold text-sm uppercase text-purple-400">Yangi test</h3>
              <select className={inputCls} value={quizSubjectId} onChange={(e) => setQuizSubjectId(Number(e.target.value))}>
                {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
              <select className={inputCls} value={quizGroupId} onChange={(e) => setQuizGroupId(Number(e.target.value))}>
                <option value={0}>Guruh (ixtiyoriy)</option>
                {groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
              </select>
              <input className={inputCls} placeholder="Test nomi" value={quizTitle} onChange={(e) => setQuizTitle(e.target.value)} required />
              <div className="grid grid-cols-2 gap-2">
                <input className={inputCls} type="number" placeholder="Daqiqa" value={quizDuration} onChange={(e) => setQuizDuration(e.target.value)} required />
                <input className={inputCls} type="number" placeholder="Urinishlar" value={quizMaxAttempts} onChange={(e) => setQuizMaxAttempts(e.target.value)} required />
              </div>
              <button type="submit" className="w-full py-2.5 rounded-xl bg-purple-500 text-black font-black text-xs uppercase">Test yaratish</button>
            </form>

            {activeQuizId && (
              <form onSubmit={handleAddQuestion} className="p-5 rounded-2xl border border-purple-500/30 bg-[var(--surface-card)] space-y-2.5">
                <h3 className="font-bold text-xs uppercase text-purple-400">Savol qo‘shish (Test #{activeQuizId})</h3>
                <textarea className={inputCls} rows={2} placeholder="Savol matni" value={qText} onChange={(e) => setQText(e.target.value)} required />
                <input className={inputCls} placeholder="Variant A" value={optA} onChange={(e) => setOptA(e.target.value)} required />
                <input className={inputCls} placeholder="Variant B" value={optB} onChange={(e) => setOptB(e.target.value)} required />
                <input className={inputCls} placeholder="Variant C" value={optC} onChange={(e) => setOptC(e.target.value)} required />
                <input className={inputCls} placeholder="Variant D" value={optD} onChange={(e) => setOptD(e.target.value)} required />
                <div className="grid grid-cols-2 gap-2">
                  <select className={inputCls} value={correctOpt} onChange={(e) => setCorrectOpt(e.target.value)}>
                    <option value="A">To‘g‘ri: A</option>
                    <option value="B">To‘g‘ri: B</option>
                    <option value="C">To‘g‘ri: C</option>
                    <option value="D">To‘g‘ri: D</option>
                  </select>
                  <input className={inputCls} type="number" placeholder="Ball" value={qPoints} onChange={(e) => setQPoints(e.target.value)} required />
                </div>
                <button type="submit" className="w-full py-2 rounded-xl bg-purple-500 text-black font-black text-xs uppercase">Savol qo‘shish</button>
              </form>
            )}
          </div>

          <div className="lg:col-span-2 space-y-3">
            {quizzes.map((q) => (
              <div key={q.id} className="p-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="font-bold text-[var(--text-primary)]">{q.title}</h4>
                    <p className="text-xs text-[var(--text-secondary)]">
                      {q.subjectName} • {q.durationMinutes} daq • {q.isPublished ? 'Nashr qilingan' : 'Qoralama'}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button onClick={() => setActiveQuizId(q.id)} className="px-3 py-1.5 rounded-lg bg-white/5 text-xs font-bold">
                      + Savol
                    </button>
                    <button
                      onClick={async () => {
                        try {
                          await lmsApi.publishQuiz(q.id, !q.isPublished);
                          toast.success(q.isPublished ? 'Qoralamaga qaytarildi' : 'Nashr qilindi!');
                          const r = await lmsApi.getTeacherQuizzes();
                          setQuizzes(r.data?.data || []);
                        } catch (e: any) {
                          toast.error(e.response?.data?.message || 'Xatolik');
                        }
                      }}
                      className="px-3 py-1.5 rounded-lg bg-purple-500/15 text-purple-400 text-xs font-bold flex items-center gap-1"
                    >
                      <CheckCircle2 size={14} /> {q.isPublished ? 'Yopish' : 'Nashr qilish'}
                    </button>
                    <button
                      onClick={async () => {
                        const r = await lmsApi.getQuizAttempts(q.id);
                        setQuizAttempts(r.data?.data || []);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-cyan-500/15 text-cyan-400 text-xs font-bold"
                    >
                      Natijalar
                    </button>
                  </div>
                </div>
              </div>
            ))}

            {quizAttempts.length > 0 && (
              <div className="p-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] space-y-2">
                <h4 className="text-xs font-bold uppercase text-cyan-400">Talabalar natijalari</h4>
                {quizAttempts.map((a) => (
                  <div key={a.id} className="flex items-center justify-between text-xs border-b border-[var(--border-subtle)] pb-1.5">
                    <span>{a.studentName} — {a.quizTitle}</span>
                    <span className="font-bold text-purple-400">{a.score}/{a.maxScore} ({a.correctCount}/{a.totalQuestions})</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ANNOUNCEMENTS */}
      {tab === 'announcements' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form onSubmit={handleCreateAnnouncement} className="p-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] space-y-3 h-fit">
            <h3 className="font-bold text-sm uppercase text-purple-400 flex items-center gap-2"><Send size={15} /> E’lon yaratish</h3>
            <input className={inputCls} placeholder="Sarlavha" value={annTitle} onChange={(e) => setAnnTitle(e.target.value)} required />
            <textarea className={inputCls} rows={4} placeholder="E’lon matni..." value={annContent} onChange={(e) => setAnnContent(e.target.value)} required />
            <select className={inputCls} value={annSubjectId} onChange={(e) => setAnnSubjectId(Number(e.target.value))}>
              <option value={0}>Fan (ixtiyoriy)</option>
              {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            <select className={inputCls} value={annGroupId} onChange={(e) => setAnnGroupId(Number(e.target.value))}>
              <option value={0}>Barcha talabalar</option>
              {groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
            </select>
            <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
              <input type="checkbox" checked={annPinned} onChange={(e) => setAnnPinned(e.target.checked)} /> Yuqoriga qadash (Pin)
            </label>
            <button type="submit" className="w-full py-2.5 rounded-xl bg-purple-500 text-black font-black text-xs uppercase">Joylashtirish</button>
          </form>

          <div className="lg:col-span-2 space-y-3">
            {announcements.map((a) => (
              <div key={a.id} className="p-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] flex items-start justify-between gap-4">
                <div>
                  <h4 className="font-bold text-[var(--text-primary)]">{a.title}</h4>
                  <p className="text-xs text-[var(--text-secondary)] mt-1">{a.content}</p>
                  <p className="text-[11px] font-mono text-purple-400 mt-1">{a.groupName || 'Barcha'} • {a.createdAt}</p>
                </div>
                <button
                  onClick={async () => {
                    await lmsApi.deleteAnnouncement(a.id);
                    setAnnouncements((prev) => prev.filter((x) => x.id !== a.id));
                  }}
                  className="p-2 rounded-lg bg-red-500/10 text-red-400"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherLmsHub;
