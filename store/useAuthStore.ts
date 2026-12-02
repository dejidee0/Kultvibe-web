import { create } from 'zustand';

/** Waitlist modal state. "register" is the waitlist form; "login" explains accounts open later. */
interface AuthStore {
  isModalOpen: boolean;
  modalView: 'register' | 'login';
  /** Email typed into an inline "Get in early" box, carried into the modal. */
  prefillEmail: string;
  openModal: (view?: 'register' | 'login', options?: { email?: string }) => void;
  closeModal: () => void;
  toggleView: () => void;
}

export const useAuthStore = create<AuthStore>((set) => ({
  isModalOpen: false,
  modalView: 'register',
  prefillEmail: '',
  openModal: (view = 'register', options) => set({ isModalOpen: true, modalView: view, prefillEmail: options?.email?.trim() ?? '' }),
  closeModal: () => set({ isModalOpen: false }),
  toggleView: () => set((state) => ({ modalView: state.modalView === 'register' ? 'login' : 'register' })),
}));
