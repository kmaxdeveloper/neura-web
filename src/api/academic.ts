import axios from 'axios';
import client from './client';

export type AcademicDocumentType =
  | 'WORKLOAD'
  | 'SYLLABUS'
  | 'CURRICULUM'
  | 'INDIVIDUAL_PLAN'
  | 'GRADE_SHEET';

export type AcademicDocumentStatus = 'DRAFT' | 'IN_REVIEW' | 'REJECTED' | 'APPROVED';
export type WorkflowStepStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'SKIPPED';
export type ApprovalAction = 'SUBMIT' | 'APPROVE' | 'REJECT';
export type ScopeLevel = 'NONE' | 'DEPARTMENT' | 'FACULTY' | 'INSTITUTION';

export interface AcademicDocument {
  id: number;
  documentCode: string;
  tenantId: string;
  facultyId?: number | null;
  departmentId?: number | null;
  authorUserId: number;
  authorFullName: string;
  documentType: AcademicDocumentType;
  title: string;
  version: number;
  contentJson: string;
  contentHash: string;
  status: AcademicDocumentStatus;
  currentStepOrder: number;
  editLocked: boolean;
  immutable: boolean;
  pdfStoragePath?: string | null;
  pdfSha256Hash?: string | null;
  createdAt: string;
  updatedAt: string;
  approvedAt?: string | null;
}

export interface WorkflowStep {
  id: number;
  stepOrder: number;
  requiredRole: string;
  scopeLevel: ScopeLevel;
  stepTitle: string;
  status: WorkflowStepStatus;
  actedByUserId?: number | null;
  actedByName?: string | null;
  actedAt?: string | null;
  comment?: string | null;
}

export interface ApprovalRecord {
  id: number;
  documentId: number;
  documentCode: string;
  documentVersion: number;
  stepOrder: number;
  action: ApprovalAction;
  actorUserId: number;
  actorUsername: string;
  actorFullName: string;
  actorRole: string;
  actorPosition: string;
  tenantId: string;
  facultyId?: number | null;
  departmentId?: number | null;
  contentHash: string;
  previousApprovalHash: string;
  approvalHash: string;
  comment?: string | null;
  createdAtUtc: string;
}

export interface ChainVerificationResult {
  contentHashValid: boolean;
  chainValid: boolean;
  brokenAtRecordId?: number | null;
}

export interface DocumentDetailsView {
  document: AcademicDocument;
  steps: WorkflowStep[];
  approvalRecords: ApprovalRecord[];
  chainVerification: ChainVerificationResult;
}

export interface PublicDocumentVerificationView {
  documentCode: string;
  tenantId: string;
  documentType: string;
  title: string;
  version: number;
  status: string;
  authorFullName: string;
  contentHash: string;
  pdfSha256Hash?: string | null;
  contentHashValid: boolean;
  chainValid: boolean;
  pdfHashValid: boolean;
  approvedAt?: string | null;
  approvals: ApprovalRecord[];
}

export interface UserRoleAssignment {
  id: number;
  userId: number;
  username: string;
  role: string;
  tenantId: string;
  facultyId?: number | null;
  departmentId?: number | null;
  positionTitle?: string | null;
  active: boolean;
  assignedBy?: string | null;
  assignedAt: string;
}

export interface GpaSummary {
  studentId: string;
  totalCredits: number;
  gpa: number;
  averageScore: number;
}

const publicClient = axios.create({
  baseURL: client.defaults.baseURL,
  timeout: 10000,
});

export const academicApi = {
  // --- Workflow & Documents ---
  createDraft: async (payload: {
    tenantId?: string;
    facultyId?: number | null;
    departmentId?: number | null;
    documentType: AcademicDocumentType;
    title: string;
    contentJson: string;
  }): Promise<AcademicDocument> => {
    const { data } = await client.post('/api/v1/academic/documents', {
      tenantId: payload.tenantId || 'default',
      ...payload,
    });
    return data;
  },

  updateDraft: async (
    id: number,
    payload: { title: string; contentJson: string }
  ): Promise<AcademicDocument> => {
    const { data } = await client.put(`/api/v1/academic/documents/${id}`, payload);
    return data;
  },

  submitDocument: async (id: number, comment?: string): Promise<AcademicDocument> => {
    const { data } = await client.post(`/api/v1/academic/documents/${id}/submit`, { comment });
    return data;
  },

  approveDocument: async (id: number, comment?: string): Promise<AcademicDocument> => {
    const { data } = await client.post(`/api/v1/academic/documents/${id}/approve`, { comment });
    return data;
  },

  rejectDocument: async (id: number, reason: string): Promise<AcademicDocument> => {
    const { data } = await client.post(`/api/v1/academic/documents/${id}/reject`, { reason });
    return data;
  },

  getDocumentDetails: async (id: number): Promise<DocumentDetailsView> => {
    const { data } = await client.get(`/api/v1/academic/documents/${id}`);
    return data;
  },

  downloadDocumentPdf: async (id: number, documentCode: string): Promise<void> => {
    const response = await client.get(`/api/v1/academic/documents/${id}/pdf`, {
      responseType: 'blob',
    });
    const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${documentCode}.pdf`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },

  // --- Public Verification ---
  verifyDocumentByCode: async (code: string): Promise<PublicDocumentVerificationView> => {
    const { data } = await publicClient.get(`/api/v1/public/documents/verify/${encodeURIComponent(code)}`);
    return data;
  },

  // --- RBAC & Scope Role Assignments ---
  assignRole: async (payload: {
    userId: number;
    role: string;
    tenantId: string;
    facultyId?: number | null;
    departmentId?: number | null;
    positionTitle?: string | null;
  }): Promise<UserRoleAssignment> => {
    const { data } = await client.post('/api/v1/academic/admin/roles/assign', payload);
    return data;
  },

  revokeRole: async (assignmentId: number): Promise<void> => {
    await client.delete(`/api/v1/academic/admin/roles/${assignmentId}`);
  },

  getUserRoles: async (userId: number): Promise<UserRoleAssignment[]> => {
    const { data } = await client.get(`/api/v1/academic/admin/roles/user/${userId}`);
    return data;
  },

  getTenantRoles: async (tenantId: string): Promise<UserRoleAssignment[]> => {
    const { data } = await client.get(`/api/v1/academic/admin/roles/tenant/${encodeURIComponent(tenantId)}`);
    return data;
  },

  // --- Academic Structure, Workloads & GPA ---
  createAcademicYear: async (payload: {
    tenantId: string;
    code: string;
    startDate: string;
    endDate: string;
  }) => {
    const { data } = await client.post('/api/v1/academic/structure/years', payload);
    return data;
  },

  createSemester: async (payload: {
    tenantId: string;
    academicYearId: number;
    semesterNumber: number;
    name: string;
    startDate: string;
    endDate: string;
  }) => {
    const { data } = await client.post('/api/v1/academic/structure/semesters', payload);
    return data;
  },

  createTeachingAssignment: async (payload: {
    tenantId: string;
    semesterId: number;
    teacherId: number;
    subjectId: number;
    facultyId?: number | null;
    departmentId?: number | null;
    patokName?: string | null;
    lectureHours: number;
    practiceHours: number;
    labHours: number;
  }) => {
    const { data } = await client.post('/api/v1/academic/structure/workloads', payload);
    return data;
  },

  recordGrade: async (payload: {
    tenantId: string;
    semesterId: number;
    subjectId: number;
    studentId: string;
    credits: number;
    currentScore: number;
    midtermScore: number;
    finalScore: number;
  }) => {
    const { data } = await client.post('/api/v1/academic/structure/grades', payload);
    return data;
  },

  getStudentGpa: async (studentId: string, tenantId = 'default', semesterId?: number): Promise<GpaSummary> => {
    const { data } = await client.get(`/api/v1/academic/structure/gpa/${encodeURIComponent(studentId)}`, {
      params: { tenantId, ...(semesterId ? { semesterId } : {}) },
    });
    return data;
  },
};
