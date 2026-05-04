import { create } from 'zustand';

interface QuakeState {
  minMag: number;
  setMinMag: (val: number) => void;
}

export const useQuakeStore = create<QuakeState>((set) => ({
  minMag: 0, // Default
  setMinMag: (val) => set({ minMag: val }),
}));