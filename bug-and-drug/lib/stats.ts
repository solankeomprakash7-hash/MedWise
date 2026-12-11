/* Catalogue numbers are always calculated from the content files, never typed by hand. */
import type { Module } from './schema';

export function catalogueStats(modules: Module[], toolCount: number) {
  const lessons = modules.flatMap((m) => m.lessons);
  const minutes = lessons.reduce((sum, l) => sum + l.minutes, 0);
  return {
    modules: modules.length,
    lessons: lessons.length,
    // rounded to the nearest half hour
    hours: Math.round((minutes / 60) * 2) / 2,
    tools: toolCount,
  };
}

export const moduleMinutes = (m: Module) => m.lessons.reduce((s, l) => s + l.minutes, 0);

/** The first N lessons of every module are free (N comes from content/settings.json). */
export const isLessonFree = (lessonIndex: number, freeLessonsPerModule: number) => lessonIndex < freeLessonsPerModule;
