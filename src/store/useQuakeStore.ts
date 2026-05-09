import { create } from "zustand";

interface QuakeState {
  // State filter gempa (yang sudah ada)
  minMag: number;
  setMinMag: (val: number) => void;

  // State baru untuk mengatur Panel Notifikasi dan Modal Profil
  isNotifOpen: boolean;
  isProfileOpen: boolean;

  setNotifOpen: (isOpen: boolean) => void;
  setProfileOpen: (isOpen: boolean) => void;

  // sidebar
  isSidebarNotOpen: boolean;
  setSidebar: (value: boolean) => void;
}

export const useQuakeStore = create<QuakeState>((set) => ({
  // Nilai awal dan fungsi untuk filter gempa
  minMag: 0,
  setMinMag: (val) => set({ minMag: val }),

  // Nilai awal dan fungsi untuk Panel Notifikasi dan Modal Profil
  isNotifOpen: false,
  isProfileOpen: false,
  setNotifOpen: (isOpen) => set({ isNotifOpen: isOpen }),
  setProfileOpen: (isOpen) => set({ isProfileOpen: isOpen }),

  isSidebarNotOpen: false,
  setSidebar: (value) => set({ isSidebarNotOpen: value }),
}));
