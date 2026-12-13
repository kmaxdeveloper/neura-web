import client from './client';

export interface ScopeAssignmentSummary {
  id: number;
  role: string;
  tenantId: string;
  facultyId?: number | null;
  departmentId?: number | null;
  positionTitle?: string | null;
}

export interface StaffAccountView {
  id: number;
  username: string;
  fullName: string;
  role: string;
  assignments: ScopeAssignmentSummary[];
}

export interface CreateStaffAccountRequest {
  username: string;
  password: string;
  fullName: string;
  role: string;
  tenantId?: string;
  facultyId?: number | null;
  departmentId?: number | null;
  positionTitle?: string | null;
  assignScope?: boolean;
}

export interface UpdateStaffAccountRequest {
  fullName?: string;
  password?: string;
  role?: string;
}

export const staffApi = {
  createAccount: async (
    payload: CreateStaffAccountRequest,
    isSuperAdmin: boolean
  ): Promise<StaffAccountView> => {
    const endpoint = isSuperAdmin ? '/api/v1/super-admin/users' : '/api/v1/admin/users/staff';
    const { data } = await client.post(endpoint, {
      tenantId: payload.tenantId || 'default',
      ...payload,
    });
    return data;
  },

  listAccounts: async (isSuperAdmin: boolean, role?: string): Promise<StaffAccountView[]> => {
    const endpoint = isSuperAdmin ? '/api/v1/super-admin/users' : '/api/v1/admin/users/staff';
    const { data } = await client.get(endpoint, {
      params: role ? { role } : undefined,
    });
    return data;
  },

  updateAccount: async (
    userId: number,
    payload: UpdateStaffAccountRequest,
    isSuperAdmin: boolean
  ): Promise<StaffAccountView> => {
    const endpoint = isSuperAdmin
      ? `/api/v1/super-admin/users/${userId}`
      : `/api/v1/admin/users/staff/${userId}`;
    const { data } = await client.put(endpoint, payload);
    return data;
  },

  deleteAccount: async (userId: number): Promise<void> => {
    await client.delete(`/api/v1/super-admin/users/${userId}`);
  },
};
