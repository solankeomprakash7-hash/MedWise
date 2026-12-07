import mcqJson from '../data/mcq.json';
import revise from '../data/revise.json';

export interface Mcq { id: string; chapter: string; stem: string; options: string[]; answer: number; why: string; cbme: string | null; source: string; reviewed: boolean }
export const mcqs = mcqJson.items as Mcq[];
export const mcqsFor = (chapter: string) => mcqs.filter((q) => q.chapter === chapter);
export interface Doc { id: string; q: string; a: string; drug: string; source: string }
export const docs = revise.doc as Doc[];
export interface Viva { id: string; q: string; a: string; source: string }
export const vivas = revise.viva as Viva[];
export const hookById = Object.fromEntries(revise.hooks.map((h) => [h.id, h.hook])) as Record<string, string>;
