import client from './client';

export type MaterialType = 'PDF' | 'SLIDE' | 'VIDEO' | 'DOCUMENT' | 'LINK' | 'OTHER';
export type SubmissionStatus = 'SUBMITTED' | 'LATE' | 'GRADED';
export type GradeType = 'CURRENT' | 'MIDTERM' | 'FINAL' | 'EXTRA';
export type NotificationType = 'ANNOUNCEMENT' | 'ASSIGNMENT' | 'GRADE' | 'QUIZ' | 'SYSTEM';

export interface CourseMaterialDto {
  id: number;
  title: string;
  description?: string;
  type: MaterialType;
  fileName?: string;
  fileSize?: number;
  downloadUrl?: string;
  externalUrl?: string;
  subjectId: number;
  subjectName: string;
  topicId?: number;
  topicTitle?: string;
  uploadedBy?: string;
  createdAt: string;
}

export interface AssignmentDto {
  id: number;
  title: string;
  description?: string;
  maxScore: number;
  dueDate: string;
  subjectId: number;
  subjectName: string;
  groupId?: number;
  groupName?: string;
  topicId?: number;
  topicTitle?: string;
  teacherName?: string;
  attachmentName?: string;
  attachmentUrl?: string;
  createdAt: string;
}

export interface AssignmentSubmissionDto {
  id: number;
  assignmentId: number;
  assignmentTitle: string;
  studentId: string;
  studentName: string;
  answerText?: string;
  fileName?: string;
  fileSize?: number;
  downloadUrl?: string;
  submittedAt: string;
  status: SubmissionStatus;
  score?: number;
  maxScore: number;
  feedback?: string;
  gradedAt?: string;
}

export interface GradeRecordDto {
  id: number;
  studentId: string;
  studentName: string;
  subjectId: number;
  subjectName: string;
  teacherName?: string;
  gradeType: GradeType;
  score: number;
  maxScore: number;
  semester: number;
  comment?: string;
  createdAt: string;
}

export interface SubjectGradeSummaryDto {
  subjectId: number;
  subjectName: string;
  semester: number;
  earnedScore: number;
  maxPossibleScore: number;
  percentage: number;
  numericGrade: number;
  letterGrade: string;
  gpaPoint: number;
  records: GradeRecordDto[];
}

export interface StudentGradebookDto {
  studentId: string;
  fullName: string;
  groupName?: string;
  overallGpa: number;
  subjects: SubjectGradeSummaryDto[];
}

export interface QuizDto {
  id: number;
  title: string;
  description?: string;
  durationMinutes: number;
  maxAttempts: number;
  isPublished: boolean;
  startsAt?: string;
  endsAt?: string;
  subjectId: number;
  subjectName: string;
  groupId?: number;
  groupName?: string;
  topicId?: number;
  topicTitle?: string;
  teacherName?: string;
  createdAt: string;
}

export interface QuizQuestionStudentDto {
  id: number;
  questionText: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  points: number;
}

export interface QuizQuestionTeacherDto extends QuizQuestionStudentDto {
  correctOption: string;
}

export interface QuizAttemptDto {
  id: number;
  quizId: number;
  quizTitle: string;
  studentId: string;
  studentName: string;
  startedAt: string;
  submittedAt?: string;
  score: number;
  maxScore: number;
  correctCount: number;
  totalQuestions: number;
  isCompleted: boolean;
}

export interface StartQuizResponse {
  attemptId: number;
  quiz: QuizDto;
  questions: QuizQuestionStudentDto[];
}

export interface AnnouncementDto {
  id: number;
  title: string;
  content: string;
  subjectId?: number;
  subjectName?: string;
  groupId?: number;
  groupName?: string;
  authorName: string;
  isPinned: boolean;
  createdAt: string;
}

export interface NotificationDto {
  id: number;
  title: string;
  message: string;
  type: NotificationType;
  referenceId?: number;
  isRead: boolean;
  createdAt: string;
}

export const downloadProtectedFile = async (relativeUrl: string, fallbackName = 'file') => {
  const res = await client.get(relativeUrl, { responseType: 'blob' });
  const blobUrl = window.URL.createObjectURL(new Blob([res.data]));
  const link = document.createElement('a');
  link.href = blobUrl;
  const disposition = res.headers['content-disposition'];
  const match = disposition?.match(/filename="?([^"]+)"?/);
  link.setAttribute('download', match?.[1] || fallbackName);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(blobUrl);
};

export const lmsApi = {
  // Course Materials
  uploadMaterial: (formData: FormData) =>
    client.post('/api/v1/teacher/materials', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),
  deleteMaterial: (materialId: number) =>
    client.delete(`/api/v1/teacher/materials/${materialId}`),
  getMaterialsBySubject: (subjectId: number, topicId?: number) =>
    client.get(`/api/v1/materials/subject/${subjectId}`, { params: topicId ? { topicId } : undefined }),
  getMaterialsByTopic: (topicId: number) =>
    client.get(`/api/v1/materials/topic/${topicId}`),

  // Assignments
  createAssignment: (formData: FormData) =>
    client.post('/api/v1/teacher/assignments', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),
  getTeacherAssignments: () => client.get('/api/v1/teacher/assignments'),
  getAssignmentSubmissions: (assignmentId: number) =>
    client.get(`/api/v1/teacher/assignments/${assignmentId}/submissions`),
  gradeSubmission: (submissionId: number, score: number, feedback?: string) =>
    client.post(`/api/v1/teacher/assignments/submissions/${submissionId}/grade`, null, {
      params: { score, feedback }
    }),
  deleteAssignment: (assignmentId: number) =>
    client.delete(`/api/v1/teacher/assignments/${assignmentId}`),
  getStudentAssignments: () => client.get('/api/v1/student/assignments'),
  submitAssignment: (assignmentId: number, formData: FormData) =>
    client.post(`/api/v1/student/assignments/${assignmentId}/submit`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    }),
  getMySubmissions: () => client.get('/api/v1/student/assignments/submissions'),
  getAssignmentsBySubject: (subjectId: number) =>
    client.get(`/api/v1/assignments/subject/${subjectId}`),

  // Gradebook
  addGrade: (payload: {
    studentId: string;
    subjectId: number;
    gradeType: GradeType;
    score: number;
    maxScore: number;
    semester: number;
    comment?: string;
  }) => client.post('/api/v1/teacher/grades', payload),
  updateGrade: (gradeId: number, payload: { score: number; maxScore?: number; comment?: string }) =>
    client.put(`/api/v1/teacher/grades/${gradeId}`, payload),
  deleteGrade: (gradeId: number) => client.delete(`/api/v1/teacher/grades/${gradeId}`),
  getGroupGrades: (subjectId: number, groupId: number) =>
    client.get(`/api/v1/teacher/grades/subject/${subjectId}/group/${groupId}`),
  getStudentGradebook: () => client.get('/api/v1/student/grades'),
  getStudentSubjectGrades: (subjectId: number) =>
    client.get(`/api/v1/student/grades/subject/${subjectId}`),

  // Quizzes
  createQuiz: (payload: {
    subjectId: number;
    groupId?: number;
    topicId?: number;
    title: string;
    description?: string;
    durationMinutes: number;
    maxAttempts: number;
  }) => client.post('/api/v1/teacher/quizzes', payload),
  addQuizQuestion: (
    quizId: number,
    payload: {
      questionText: string;
      optionA: string;
      optionB: string;
      optionC: string;
      optionD: string;
      correctOption: string;
      points: number;
    }
  ) => client.post(`/api/v1/teacher/quizzes/${quizId}/questions`, payload),
  publishQuiz: (quizId: number, published = true) =>
    client.patch(`/api/v1/teacher/quizzes/${quizId}/publish`, null, { params: { published } }),
  getTeacherQuizzes: () => client.get('/api/v1/teacher/quizzes'),
  getQuizQuestions: (quizId: number) => client.get(`/api/v1/teacher/quizzes/${quizId}/questions`),
  getQuizAttempts: (quizId: number) => client.get(`/api/v1/teacher/quizzes/${quizId}/attempts`),
  deleteQuiz: (quizId: number) => client.delete(`/api/v1/teacher/quizzes/${quizId}`),
  getStudentQuizzes: () => client.get('/api/v1/student/quizzes'),
  startQuiz: (quizId: number) => client.post(`/api/v1/student/quizzes/${quizId}/start`),
  submitQuiz: (attemptId: number, answers: Record<number, string>) =>
    client.post(`/api/v1/student/quizzes/attempts/${attemptId}/submit`, { answers }),
  getMyQuizAttempts: () => client.get('/api/v1/student/quizzes/attempts'),

  // Announcements & Notifications
  createAnnouncement: (payload: {
    title: string;
    content: string;
    subjectId?: number;
    groupId?: number;
    isPinned?: boolean;
  }) => client.post('/api/v1/teacher/announcements', payload),
  getTeacherAnnouncements: () => client.get('/api/v1/teacher/announcements'),
  deleteAnnouncement: (announcementId: number) =>
    client.delete(`/api/v1/teacher/announcements/${announcementId}`),
  getStudentAnnouncements: () => client.get('/api/v1/student/announcements'),
  getSubjectAnnouncements: (subjectId: number) =>
    client.get(`/api/v1/announcements/subject/${subjectId}`),
  getNotifications: () => client.get('/api/v1/notifications'),
  getUnreadCount: () => client.get('/api/v1/notifications/unread-count'),
  markNotificationRead: (notificationId: number) =>
    client.patch(`/api/v1/notifications/${notificationId}/read`),
  markAllNotificationsRead: () => client.patch('/api/v1/notifications/read-all')
};
