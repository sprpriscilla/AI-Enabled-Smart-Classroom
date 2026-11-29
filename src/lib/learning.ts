export type TopicScore = { score: number; total: number; percentage: number; pending?: number };
export type Question = { id: string; topic: string; prompt: string; options: string[]; kind: string; difficulty: string; answer?: string; explanation?: string };
export function learningLevel(percentage: number) { return percentage < 40 ? 'Needs support' : percentage < 70 ? 'Developing' : 'On track'; }
export function recommendation(percentage: number) { return percentage < 40 ? 'Revisit the foundations with guided practice.' : percentage < 70 ? 'Practise targeted questions to build confidence.' : 'Ready for the next learning level.'; }
export function improvement(previous: number, latest: number) { return latest - previous; }
export function topicEntries(value: unknown): [string, TopicScore][] {
 if (!value || typeof value !== 'object' || Array.isArray(value)) return [];
 return Object.entries(value).flatMap(([key, val]) => val && typeof val === 'object' && 'percentage' in val && 'score' in val && 'total' in val ? [[key, val as TopicScore] as [string, TopicScore]] : []);
}
export const demoLogin = { teacher: 'teacher@demo.smartclassroom.school', student: 'rahul@demo.smartclassroom.school', password: 'LearnTogether!2026' };
