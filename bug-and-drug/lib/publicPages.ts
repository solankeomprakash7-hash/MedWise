/* Which lessons anyone can read in full: only these are offered to search engines. */
import { FREE_MODULES } from './access';
import { loadSettings } from './content';
import type { Module } from './schema';

export const lessonPublic = (m: Module, i: number) =>
  m.lessons[i]?.status === 'written' && (loadSettings().previewAllLessons || FREE_MODULES.includes(m.id) || i < loadSettings().freeLessonsPerModule);
