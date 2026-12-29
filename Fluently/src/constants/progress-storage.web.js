const emptyProgress = { name: '', level: 'A1', sessions: [], customWords: [], reviewSchedule: {}, reviewed: [], saved: [], goal: 10, completedQuizzes: 0 };
export function readProgress() {
    try {
        const stored = globalThis.localStorage.getItem('fluently-progress');
        return stored ? { ...emptyProgress, ...JSON.parse(stored) } : emptyProgress;
    }
    catch {
        return emptyProgress;
    }
}
export function writeProgress(progress) {
    try {
        globalThis.localStorage.setItem('fluently-progress', JSON.stringify(progress));
    }
    catch {
        // Storage may be unavailable in private browsing.
    }
}
