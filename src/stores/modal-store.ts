import { create } from 'zustand';

interface QuickLaunchContext {
  taskId?: string;
  preSelectedUserId?: string;
  taskTitle?: string;
}

interface ModalState {
  isQuickLaunchOpen: boolean;
  quickLaunchContext: QuickLaunchContext | null;
  openQuickLaunch: (context?: QuickLaunchContext) => void;
  closeQuickLaunch: () => void;
}

export const useModalStore = create<ModalState>((set) => ({
  isQuickLaunchOpen: false,
  quickLaunchContext: null,
  openQuickLaunch: (context?: QuickLaunchContext) => set({
    isQuickLaunchOpen: true,
    quickLaunchContext: context || null
  }),
  closeQuickLaunch: () => set({
    isQuickLaunchOpen: false,
    quickLaunchContext: null
  }),
}));
