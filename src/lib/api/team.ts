import api from './axios';
import type { ApiResponse } from './types';
import type { UserRole } from '@/lib/types';

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  managerId: string | null;
  orgUnitId: string | null;
  createdAt: string;
  progress?: { totalXP: number; level: number } | null;
}

export interface LeadWithTeam extends TeamMember {
  subordinates: TeamMember[];
}

export interface TeamResponse {
  role: UserRole | '';
  team: TeamMember[];
  leads: LeadWithTeam[];
  me: TeamMember | null;
  manager: TeamMember | null;
  teammates: TeamMember[];
}

const EMPTY_TEAM: TeamResponse = {
  role: '',
  team: [],
  leads: [],
  me: null,
  manager: null,
  teammates: [],
};

export const teamApi = {
  async getTeam(): Promise<ApiResponse<TeamResponse>> {
    try {
      const response = await api.get('/team');
      const raw = response?.data?.data ?? response?.data ?? EMPTY_TEAM;
      return {
        data: {
          role: raw.role ?? '',
          team: Array.isArray(raw.team) ? raw.team : [],
          leads: Array.isArray(raw.leads) ? raw.leads : [],
          me: raw.me ?? null,
          manager: raw.manager ?? null,
          teammates: Array.isArray(raw.teammates) ? raw.teammates : [],
        },
        error: null,
      };
    } catch (error: any) {
      return { data: null, error: error.response?.data?.message || error.message };
    }
  },
};
