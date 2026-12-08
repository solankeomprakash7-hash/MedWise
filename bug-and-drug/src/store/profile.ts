import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Role = 'student' | 'final' | 'intern' | 'resident';
export type Track = 'student' | 'clinician';
export const trackOf = (r: Role | null): Track => (r === 'intern' || r === 'resident' ? 'clinician' : 'student');

interface ProfileState {
  role: Role | null;
  setRole: (r: Role) => void;
  name: string;
  setName: (n: string) => void;
}
export const useProfile = create<ProfileState>()(
  persist((set) => ({ role: null, setRole: (role) => set({ role }), name: '', setName: (name) => set({ name }) }), { name: 'medwise-bd:profile', version: 1 }),
);
export const useTrack = () => useProfile((s) => trackOf(s.role));
