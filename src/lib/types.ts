// User Roles - Match backend Prisma RoleType enum (uppercase)
export type UserRole = 'SUPER_ADMIN' | 'ADMIN' | 'HEAD' | 'LEAD' | 'EMPLOYEE';

// Grade levels
export type GradeLevel = 'Nebula' | 'Comet' | 'Star' | 'Supernova' | 'Galaxy' | 'Universe';

// Star Types
export type StarType = 'silver' | 'gold' | 'platinum';

// Task Status - Match backend Prisma TaskStatus enum
export type TaskStatus = 'ASSIGNED' | 'IN_PROGRESS' | 'SUBMITTED' | 'APPROVED' | 'REJECTED' | 'REASSIGNED' | 'PENDING_APPROVAL';

// Task Status Display Map (for UI)
export const TASK_STATUS_DISPLAY: Record<TaskStatus, { label: string; color: string }> = {
  'ASSIGNED': { label: 'Assigned', color: '#64748B' },
  'IN_PROGRESS': { label: 'In Progress', color: '#F59E0B' },
  'SUBMITTED': { label: 'Submitted', color: '#6366F1' },
  'APPROVED': { label: 'Approved', color: '#22C55E' },
  'REJECTED': { label: 'Rejected', color: '#EF4444' },
  'REASSIGNED': { label: 'Needs Revision', color: '#F97316' },
  'PENDING_APPROVAL': { label: 'Pending Approval', color: '#EAB308' },
};

// Task Priority - Match backend Prisma Priority enum
export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH';

// Task Priority Display Map (for UI)
export const TASK_PRIORITY_DISPLAY: Record<TaskPriority, { label: string; color: string; icon: string }> = {
  'LOW': { label: 'Low', color: '#22C55E', icon: 'arrow-down' },
  'MEDIUM': { label: 'Medium', color: '#F59E0B', icon: 'minus' },
  'HIGH': { label: 'High', color: '#EF4444', icon: 'arrow-up' },
};

// User Interface
export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  tenantId?: string;
  managerId?: string;
  orgUnitId?: string;
  isActive: boolean;
  isFirstLogin: boolean;
  forcePasswordChange?: boolean; // Set when admin resets password
  // Frontend-enriched fields (from UserProgress relation)
  avatar_url?: string;
  department?: string;
  xp?: number;
  level?: number;
  grade?: GradeLevel;
  xpToNext?: number;
  progress?: number;
  total_stars?: number;
  gold_stars?: number;
  silver_stars?: number;
  platinum_stars?: number;
  created_at?: string;
  updated_at?: string;
}

// Task Log Interface
export interface TaskLog {
  id: string;
  taskId: string;
  action: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
}

// Star awarded for task completion
export interface TaskStar {
  id: string;
  type: StarType;
  xpValue: number;
  category: string;
  awardedBy?: User;
  createdAt: string;
}

// Task Interface - Aligned with backend Prisma schema
export interface Task {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  deadline: string | null;
  assignedById: string;
  assignedToId: string;
  tenantId: string;
  xpReward: number;
  xpValue: number;
  rewardStars?: 'SILVER' | 'GOLD' | 'PLATINUM' | null;
  attachments?: Record<string, unknown> | null;
  createdAt: string;
  updatedAt: string;
  
  // Duration tracking timestamps
  assignedAt: string | null;
  startedAt: string | null;
  submittedAt: string | null;
  approvedAt: string | null;
  rejectedAt: string | null;
  revisedAt: string | null;
  completedAt: string | null;
  
  // Submission details
  submissionDescription: string | null;
  submissionLinks: string[] | null;
  
  // Due date extension fields
  extendedDueDate: string | null;
  extensionReason: string | null;
  extendedAt: string | null;
  extendedById: string | null;
  
  approvedById: string | null;
  rewardGiven: boolean;
  isSelfInitiated?: boolean;
  rejectionReason?: string | null;
  feedbackNote?: string | null;

  // Relations (included in API responses)
  assignedBy?: User;
  assignedTo?: User;
  logs?: TaskLog[];
  stars?: TaskStar[];

  // Frontend display helpers (mapped from logs/stars)
  submissionNote?: string;
}

// Star Award Interface
export interface StarAward {
  id: string;
  type: StarType;
  from_user_id: string;
  to_user_id: string;
  from_user?: User;
  to_user?: User;
  reason: string;
  task_id?: string;
  task?: Task;
  created_at: string;
}

// Notification Types
export type NotificationType =
  | 'task'
  | 'star'
  | 'level_up'
  | 'achievement'
  | 'system'
  | 'task_assigned'
  | 'star_received'
  | 'task_due';

// Notification Interface
export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: NotificationType;
  read: boolean;
  link?: string;
  created_at: string;
}

// Dashboard Stats
export interface DashboardStats {
  total_xp: number;
  current_level: number;
  xp_to_next_level: number;
  tasks_completed: number;
  tasks_pending: number;
  tasks_in_progress: number;
  total_stars_received: number;
  total_stars_given: number;
  rank_position: number;
  weekly_xp: number;
  monthly_xp: number;
}

// Leaderboard Entry
export interface LeaderboardEntry {
  rank: number;
  user: User;
  xp: number;
  level: number;
  tasks_completed: number;
}

// Team Interface
export interface Team {
  id: string;
  name: string;
  lead_id: string;
  lead?: User;
  department: string;
  members_count: number;
  total_xp: number;
  created_at: string;
}

// Activity Log
export interface ActivityLog {
  id: string;
  user_id: string;
  user?: User;
  type: 'task_completed' | 'star_received' | 'star_given' | 'level_up' | 'achievement' | 'task_submitted' | 'other';
  action: string;
  description: string;
  xp_change?: number;
  link?: string;
  created_at: string;
}

// API Response Types
export interface ApiResponse<T> {
  data: T | null;
  error: string | null;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}

// Auth Types
export interface LoginCredentials {
  email: string;
  password: string;
  domain?: string; // Multi-tenant domain (optional for SUPER_ADMIN)
}

export interface AuthResponse {
  access_token: string;
  user: User;
}

export interface FirstLoginResponse {
  requirePasswordChange: true;
  userId: string;
}

export type LoginResult = AuthResponse | FirstLoginResponse;

export interface ChangePasswordData {
  currentPassword: string;
  newPassword: string;
}

export interface FirstLoginPasswordData {
  userId?: string;
  newPassword: string;
}

// Filter Types - Match backend TaskFilterDto
export interface TaskFilters {
  status?: TaskStatus;
  assignedToId?: string;
  assignedById?: string;
  deadlineFrom?: string;
  deadlineTo?: string;
  createdFrom?: string;
  createdTo?: string;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export interface LeaderboardFilters {
  timeframe?: 'weekly' | 'monthly' | 'all_time';
  department?: string;
  team_id?: string;
}

// Menu item for sidebar
export interface MenuItem {
  title: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  roles: UserRole[];
  badge?: number;
}

// XP Calculation
export const XP_PER_LEVEL = 1000;
export const GRADE_THRESHOLDS: Record<GradeLevel, number> = {
  'Nebula': 0,
  'Comet': 5,
  'Star': 10,
  'Supernova': 20,
  'Galaxy': 35,
  'Universe': 50,
};

export function calculateLevel(xp: number): number {
  return Math.floor(xp / XP_PER_LEVEL) + 1;
}

export function calculateXpToNextLevel(xp: number): number {
  const currentLevelXp = (Math.floor(xp / XP_PER_LEVEL)) * XP_PER_LEVEL;
  return XP_PER_LEVEL - (xp - currentLevelXp);
}

export function calculateGrade(level: number): GradeLevel {
  if (level >= 50) return 'Universe';
  if (level >= 35) return 'Galaxy';
  if (level >= 20) return 'Supernova';
  if (level >= 10) return 'Star';
  if (level >= 5) return 'Comet';
  return 'Nebula';
}

export function getXpProgress(xp: number): number {
  const currentLevelXp = (Math.floor(xp / XP_PER_LEVEL)) * XP_PER_LEVEL;
  return ((xp - currentLevelXp) / XP_PER_LEVEL) * 100;
}

export interface RegisterData {
  email: string;
  password: string;
  name: string;
  department?: string;
  role?: UserRole;
}

// Task Submission Data
export interface TaskSubmissionData {
  description?: string;
  submissionLinks?: string[];
  overdueReason?: string;
}
