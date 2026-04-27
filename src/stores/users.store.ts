import { create } from 'zustand';
import { 
  userApi, 
  filterUsers, 
  sortUsers, 
  ROLE_DISPLAY, 
  ROLE_HIERARCHY,
  type UserWithManager, 
  type CreateUserDto, 
  type UpdateUserDto, 
  type UserFilters, 
  type SortField, 
  type SortOrder 
} from '@/services/user.service';
import type { UserRole } from '@/lib/types';

// ============================================
// STORE TYPES
// ============================================

interface UsersState {
  // Data
  users: UserWithManager[];
  filteredUsers: UserWithManager[];
  selectedUser: UserWithManager | null;
  
  // UI State
  isLoading: boolean;   // list fetch loading
  isMutating: boolean;  // create/update/delete loading
  isInitialized: boolean;
  hasFetched: boolean;
  error: string | null;
  
  // Filters & Sorting
  filters: UserFilters;
  sortField: SortField;
  sortOrder: SortOrder;
  
  // Modals
  isCreateModalOpen: boolean;
  isEditModalOpen: boolean;
  isDeleteModalOpen: boolean;
  editingUser: UserWithManager | null;
  deletingUser: UserWithManager | null;
  
  // Actions - Data Fetching
  fetchUsers: () => Promise<void>;
  refreshUsers: () => Promise<void>;
  resetFetchState: () => void;
  
  // Actions - CRUD
  createUser: (data: CreateUserDto) => Promise<{ success: boolean; error?: string; tempPassword?: string; name?: string; email?: string }>;
  updateUser: (id: string, data: UpdateUserDto) => Promise<{ success: boolean; error?: string }>;
  toggleUserStatus: (id: string, isActive: boolean) => Promise<{ success: boolean; error?: string }>;
  resetUserPassword: (id: string) => Promise<{ success: boolean; error?: string; tempPassword?: string }>;
  assignManager: (userId: string, managerId: string | null) => Promise<{ success: boolean; error?: string }>;
  
  // Actions - Filters & Sorting
  setFilters: (filters: Partial<UserFilters>) => void;
  clearFilters: () => void;
  setSortField: (field: SortField) => void;
  setSortOrder: (order: SortOrder) => void;
  toggleSort: (field: SortField) => void;
  
  // Actions - Selection
  selectUser: (user: UserWithManager | null) => void;
  
  // Actions - Modals
  openCreateModal: () => void;
  closeCreateModal: () => void;
  openEditModal: (user: UserWithManager) => void;
  closeEditModal: () => void;
  openDeleteModal: (user: UserWithManager) => void;
  closeDeleteModal: () => void;
  
  // Actions - Error Handling
  clearError: () => void;
  
  // Getters
  getActiveUsers: () => UserWithManager[];
  getInactiveUsers: () => UserWithManager[];
  getUsersByRole: (role: UserRole) => UserWithManager[];
  getManagers: () => UserWithManager[];
  getSubordinates: (managerId: string) => UserWithManager[];
}

// ============================================
// STORE IMPLEMENTATION
// ============================================

export const useUsersStore = create<UsersState>()((set, get) => ({
  // Initial State
  users: [],
  filteredUsers: [],
  selectedUser: null,
  
  isLoading: false,
  isMutating: false,
  isInitialized: false,
  hasFetched: false,
  error: null,
  
  filters: {},
  sortField: 'createdAt',
  sortOrder: 'desc',
  
  isCreateModalOpen: false,
  isEditModalOpen: false,
  isDeleteModalOpen: false,
  editingUser: null,
  deletingUser: null,

  // ============================================
  // DATA FETCHING
  // ============================================

  fetchUsers: async () => {
    // Prevent duplicate requests - check both loading and already fetched
    if (get().isLoading || get().hasFetched) {
      console.log('[UsersStore] fetchUsers skipped - already loading or fetched');
      return;
    }
    
    console.count('FETCH USERS CALLED');
    
    set({ isLoading: true, error: null });
    
    try {
      const response = await userApi.getAllUsers();
      
      if (response.error) {
        // Handle 429 rate limit
        if (response.error.includes('429') || response.error.toLowerCase().includes('rate limit')) {
          console.warn('[UsersStore] Rate limited - stopping retries');
        }
        
        set({ 
          isLoading: false, 
          error: response.error,
          isInitialized: true,
          hasFetched: true // Prevent retry loops
        });
        return;
      }
      
      // Ensure users is always an array
      const users = Array.isArray(response.data) ? response.data : [];
      const filteredUsers = applyFiltersAndSort(users, get().filters, get().sortField, get().sortOrder);
      
      set({ 
        users, 
        filteredUsers,
        isLoading: false,
        isInitialized: true,
        hasFetched: true,
        error: null 
      });
      
      console.log('[UsersStore] Users fetched successfully:', users.length);
    } catch (error) {
      const errorMessage = (error as Error).message || 'Failed to fetch users';
      
      // Handle 429 rate limit from axios error
      const axiosError = error as { response?: { status?: number; data?: { message?: string } } };
      if (axiosError.response?.status === 429) {
        console.warn('[UsersStore] Rate limited (429) - stopping retries');
      }
      
      set({ 
        isLoading: false, 
        error: errorMessage,
        isInitialized: true,
        hasFetched: true // Prevent retry loops on error
      });
    }
  },

  refreshUsers: async () => {
    // Skip if already loading to prevent duplicate requests
    if (get().isLoading) {
      console.log('[UsersStore] refreshUsers skipped - already loading');
      return;
    }
    
    console.count('REFRESH USERS CALLED');
    
    // Skip loading state for refresh to avoid UI flicker, but track it internally
    set({ isLoading: true });
    
    try {
      const response = await userApi.getAllUsers();
      
      if (response.error) {
        // Handle 429 rate limit
        if (response.error.includes('429') || response.error.toLowerCase().includes('rate limit')) {
          console.warn('[UsersStore] Rate limited on refresh - stopping');
        }
        
        set({ 
          error: response.error,
          isLoading: false 
        });
        return;
      }
      
      // Ensure users is always an array
      const users = Array.isArray(response.data) ? response.data : [];
      const filteredUsers = applyFiltersAndSort(users, get().filters, get().sortField, get().sortOrder);
      
      set({ 
        users, 
        filteredUsers, 
        error: null,
        isLoading: false,
        hasFetched: true 
      });
      
      console.log('[UsersStore] Users refreshed successfully:', users.length);
    } catch (error) {
      const errorMessage = (error as Error).message || 'Failed to refresh users';
      
      // Handle 429 rate limit from axios error
      const axiosError = error as { response?: { status?: number; data?: { message?: string } } };
      if (axiosError.response?.status === 429) {
        console.warn('[UsersStore] Rate limited (429) on refresh - stopping');
      }
      
      set({ 
        error: errorMessage,
        isLoading: false 
      });
    }
  },

  // ============================================
  // CRUD OPERATIONS
  // ============================================

  createUser: async (data: CreateUserDto) => {
    set({ isMutating: true, error: null });
    
    try {
      const response = await userApi.createUser(data);
      
      if (response.error) {
        set({ isMutating: false, error: response.error });
        return { success: false, error: response.error };
      }
      
      // Optimistically add new user, then refresh from server
      const newUser = response.data?.user;
      if (newUser) {
        const users = [...get().users, newUser];
        const filteredUsers = applyFiltersAndSort(users, get().filters, get().sortField, get().sortOrder);
        set({ users, filteredUsers });
      }

      set({ isMutating: false });

      // Refresh list from server in background (don't await — keep modal open)
      get().refreshUsers();
      
      return {
        success: true,
        tempPassword: response.data?.tempPassword,
        name: response.data?.user?.name,
        email: response.data?.user?.email,
      };
    } catch (error) {
      const errorMessage = (error as Error).message || 'Failed to create user';
      set({ isMutating: false, error: errorMessage });
      return { success: false, error: errorMessage };
    }
  },

  updateUser: async (id: string, data: UpdateUserDto) => {
    set({ isMutating: true, error: null });
    
    try {
      const response = await userApi.updateUser(id, data);
      
      if (response.error) {
        set({ isMutating: false, error: response.error });
        return { success: false, error: response.error };
      }
      
      // Update user in state
      const updatedUser = response.data;
      if (updatedUser) {
        const users = get().users.map(u => u.id === id ? updatedUser : u);
        const filteredUsers = applyFiltersAndSort(users, get().filters, get().sortField, get().sortOrder);
        set({ 
          users, 
          filteredUsers, 
          isMutating: false, 
          isEditModalOpen: false,
          editingUser: null 
        });
      }
      
      return { success: true };
    } catch (error) {
      const errorMessage = (error as Error).message || 'Failed to update user';
      set({ isMutating: false, error: errorMessage });
      return { success: false, error: errorMessage };
    }
  },

  toggleUserStatus: async (id: string, isActive: boolean) => {
    set({ isMutating: true, error: null });
    
    try {
      const response = await userApi.toggleUserStatus(id, isActive);
      
      if (response.error) {
        set({ isMutating: false, error: response.error });
        return { success: false, error: response.error };
      }
      
      // Update user in state
      const updatedUser = response.data;
      if (updatedUser) {
        const users = get().users.map(u => u.id === id ? updatedUser : u);
        const filteredUsers = applyFiltersAndSort(users, get().filters, get().sortField, get().sortOrder);
        set({ 
          users, 
          filteredUsers, 
          isMutating: false, 
          isDeleteModalOpen: false,
          deletingUser: null 
        });
      }
      
      return { success: true };
    } catch (error) {
      const errorMessage = (error as Error).message || 'Failed to update user status';
      set({ isMutating: false, error: errorMessage });
      return { success: false, error: errorMessage };
    }
  },

  resetUserPassword: async (id: string) => {
    set({ isMutating: true, error: null });
    
    try {
      const response = await userApi.resetPassword(id);
      
      if (response.error) {
        set({ isMutating: false, error: response.error });
        return { success: false, error: response.error };
      }
      
      set({ isMutating: false });
      return { 
        success: true, 
        tempPassword: response.data?.tempPassword 
      };
    } catch (error) {
      const errorMessage = (error as Error).message || 'Failed to reset password';
      set({ isMutating: false, error: errorMessage });
      return { success: false, error: errorMessage };
    }
  },

  assignManager: async (userId: string, managerId: string | null) => {
    set({ isMutating: true, error: null });
    
    try {
      const response = await userApi.assignManager(userId, managerId);
      
      if (response.error) {
        set({ isMutating: false, error: response.error });
        return { success: false, error: response.error };
      }
      
      // Update user in state
      const updatedUser = response.data;
      if (updatedUser) {
        const users = get().users.map(u => u.id === userId ? updatedUser : u);
        const filteredUsers = applyFiltersAndSort(users, get().filters, get().sortField, get().sortOrder);
        set({ 
          users, 
          filteredUsers, 
          isMutating: false, 
          error: null
        });
      }
      
      return { success: true };
    } catch (error) {
      const errorMessage = (error as Error).message || 'Failed to assign manager';
      set({ isMutating: false, error: errorMessage });
      return { success: false, error: errorMessage };
    }
  },

  // ============================================
  // FILTERS & SORTING
  // ============================================

  setFilters: (filters: Partial<UserFilters>) => {
    const newFilters = { ...get().filters, ...filters };
    const filteredUsers = applyFiltersAndSort(
      get().users, 
      newFilters, 
      get().sortField, 
      get().sortOrder
    );
    set({ filters: newFilters, filteredUsers });
  },

  clearFilters: () => {
    const filteredUsers = sortUsers(get().users, get().sortField, get().sortOrder);
    set({ filters: {}, filteredUsers });
  },

  setSortField: (field: SortField) => {
    const filteredUsers = sortUsers(get().filteredUsers, field, get().sortOrder);
    set({ sortField: field, filteredUsers });
  },

  setSortOrder: (order: SortOrder) => {
    const filteredUsers = sortUsers(get().filteredUsers, get().sortField, order);
    set({ sortOrder: order, filteredUsers });
  },

  toggleSort: (field: SortField) => {
    const currentField = get().sortField;
    const currentOrder = get().sortOrder;
    
    let newOrder: SortOrder = 'asc';
    if (field === currentField && currentOrder === 'asc') {
      newOrder = 'desc';
    }
    
    const filteredUsers = sortUsers(get().filteredUsers, field, newOrder);
    set({ sortField: field, sortOrder: newOrder, filteredUsers });
  },

  // ============================================
  // SELECTION
  // ============================================

  selectUser: (user: UserWithManager | null) => {
    set({ selectedUser: user });
  },

  // ============================================
  // MODALS
  // ============================================

  openCreateModal: () => {
    set({ isCreateModalOpen: true, error: null });
  },

  closeCreateModal: () => {
    set({ isCreateModalOpen: false, error: null });
  },

  openEditModal: (user: UserWithManager) => {
    set({ isEditModalOpen: true, editingUser: user, error: null });
  },

  closeEditModal: () => {
    set({ isEditModalOpen: false, editingUser: null, error: null });
  },

  openDeleteModal: (user: UserWithManager) => {
    set({ isDeleteModalOpen: true, deletingUser: user, error: null });
  },

  closeDeleteModal: () => {
    set({ isDeleteModalOpen: false, deletingUser: null, error: null });
  },

  // ============================================
  // ERROR HANDLING
  // ============================================

  clearError: () => {
    set({ error: null });
  },

  resetFetchState: () => {
    set({ hasFetched: false, isInitialized: false });
    console.log('[UsersStore] Fetch state reset - can fetch again');
  },

  // ============================================
  // GETTERS
  // ============================================

  getActiveUsers: () => {
    return get().users.filter(u => u.isActive);
  },

  getInactiveUsers: () => {
    return get().users.filter(u => !u.isActive);
  },

  getUsersByRole: (role: UserRole) => {
    return get().users.filter(u => u.role === role);
  },

  getManagers: () => {
    return get().users.filter(u => 
      u.role === 'ADMIN' || u.role === 'HEAD' || u.role === 'LEAD'
    );
  },

  getSubordinates: (managerId: string) => {
    return get().users.filter(u => u.managerId === managerId);
  },
}));

// ============================================
// HELPER FUNCTIONS
// ============================================

function applyFiltersAndSort(
  users: UserWithManager[],
  filters: UserFilters,
  sortField: SortField,
  sortOrder: SortOrder
): UserWithManager[] {
  const filtered = filterUsers(users, filters);
  return sortUsers(filtered, sortField, sortOrder);
}

// Re-export from service for convenience
export { filterUsers, sortUsers };
export type { UserWithManager, UserFilters, SortField, SortOrder };
export { ROLE_DISPLAY, ROLE_HIERARCHY };

// ============================================
// HOOK FOR COMPONENTS
// ============================================

export const useUsers = () => {
  const store = useUsersStore();
  
  return {
    // Data
    users: store.users,
    filteredUsers: store.filteredUsers,
    selectedUser: store.selectedUser,
    
    // State
    isLoading: store.isLoading,
    isInitialized: store.isInitialized,
    error: store.error,
    
    // Filters
    filters: store.filters,
    sortField: store.sortField,
    sortOrder: store.sortOrder,
    
    // Modals
    isCreateModalOpen: store.isCreateModalOpen,
    isEditModalOpen: store.isEditModalOpen,
    isDeleteModalOpen: store.isDeleteModalOpen,
    editingUser: store.editingUser,
    deletingUser: store.deletingUser,
    
    // Actions
    fetchUsers: store.fetchUsers,
    refreshUsers: store.refreshUsers,
    isMutating: store.isMutating,
    createUser: store.createUser,
    updateUser: store.updateUser,
    toggleUserStatus: store.toggleUserStatus,
    resetUserPassword: store.resetUserPassword,
    assignManager: store.assignManager,
    setFilters: store.setFilters,
    clearFilters: store.clearFilters,
    setSortField: store.setSortField,
    setSortOrder: store.setSortOrder,
    toggleSort: store.toggleSort,
    selectUser: store.selectUser,
    openCreateModal: store.openCreateModal,
    closeCreateModal: store.closeCreateModal,
    openEditModal: store.openEditModal,
    closeEditModal: store.closeEditModal,
    openDeleteModal: store.openDeleteModal,
    closeDeleteModal: store.closeDeleteModal,
    clearError: store.clearError,
    
    // Reset
    resetFetchState: store.resetFetchState,
    
    // Getters
    getActiveUsers: store.getActiveUsers,
    getInactiveUsers: store.getInactiveUsers,
    getUsersByRole: store.getUsersByRole,
    getManagers: store.getManagers,
    getSubordinates: store.getSubordinates,
  };
};

export default useUsersStore;
