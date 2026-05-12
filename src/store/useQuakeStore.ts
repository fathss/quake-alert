import { create } from "zustand";

interface QuakeState {
  // State filter gempa (yang sudah ada)
  minMag: number;
  setMinMag: (val: number) => void;

  // STATE BARU: Filter Jam (Batas waktu gempa)
  timeLimit: number;
  setTimeLimit: (val: number) => void;

  startDate: string;
  endDate: string;
  setStartDate: (date: string) => void;
  setEndDate: (date: string) => void;

  // State baru untuk mengatur Panel Notifikasi, Modal Profil, dan Popup Filter
  isNotifOpen: boolean;
  isProfileOpen: boolean;
  isFilterOpen: boolean;

  setNotifOpen: (isOpen: boolean) => void;
  setProfileOpen: (isOpen: boolean) => void;
  setFilterOpen: (isOpen: boolean) => void;

  // sidebar
  isSidebarNotOpen: boolean;
  setSidebar: (value: boolean) => void;
}

export const useQuakeStore = create<QuakeState>((set) => ({
  // Nilai awal dan fungsi untuk filter gempa
  minMag: 0,
  setMinMag: (val) => set({ minMag: val }),

  // Nilai awal filter jam (Default 24 jam agar data terlihat)
  timeLimit: 24,
  setTimeLimit: (val) => set({ timeLimit: val }),

  startDate: "",
  endDate: "",
  setStartDate: (date) => set({ startDate: date }),
  setEndDate: (date) => set({ endDate: date }),

  // Nilai awal dan fungsi untuk Panel Notifikasi, Modal Profil, dan Popup Filter
  isNotifOpen: false,
  isProfileOpen: false,
  isFilterOpen: false,
  
  setNotifOpen: (isOpen) => set({ isNotifOpen: isOpen }),
  setProfileOpen: (isOpen) => set({ isProfileOpen: isOpen }),
  setFilterOpen: (isOpen) => set({ isFilterOpen: isOpen }),

  isSidebarNotOpen: false,
  setSidebar: (value) => set({ isSidebarNotOpen: value }),
}));