import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type MotionPref = 'system' | 'reduced' | 'full';
export type PowerPref = 'auto' | 'saver' | 'full';
export type ThemePref = 'system' | 'light' | 'dark';

interface SettingsState {
  motion: MotionPref;
  theme: ThemePref;
  setTheme: (t: ThemePref) => void;
  power: PowerPref;
  /** Set by the FPS probe when power is 'auto'. */
  autoLowPower: boolean;
  sound: boolean;
  haptics: boolean;
  reviewUnlocked: boolean;
  setMotion: (m: MotionPref) => void;
  setPower: (p: PowerPref) => void;
  setAutoLowPower: (v: boolean) => void;
  setSound: (v: boolean) => void;
  setHaptics: (v: boolean) => void;
  unlockReview: () => void;
}

export const useSettings = create<SettingsState>()(
  persist(
    (set) => ({
      motion: 'system',
      theme: 'system',
      setTheme: (theme) => set({ theme }),
      power: 'auto',
      autoLowPower: false,
      sound: false,
      haptics: true,
      reviewUnlocked: false,
      setMotion: (motion) => set({ motion }),
      setPower: (power) => set({ power }),
      setAutoLowPower: (autoLowPower) => set({ autoLowPower }),
      setSound: (sound) => set({ sound }),
      setHaptics: (haptics) => set({ haptics }),
      unlockReview: () => set({ reviewUnlocked: true }),
    }),
    { name: 'medwise-bd:settings', version: 1 },
  ),
);

/** Read settings outside React (canvas loops, audio). */
export const settings = () => useSettings.getState();
