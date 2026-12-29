import { File, Paths } from 'expo-file-system';
const emptyProgress = { name: '', level: 'A1', sessions: [], customWords: [], reviewSchedule: {}, reviewed: [], saved: [], goal: 10, completedQuizzes: 0 };
export function readProgress() {
    try {
        const file = new File(Paths.document, 'fluently-progress.json');
        if (!file.exists) {
            return emptyProgress;
        }
        return { ...emptyProgress, ...JSON.parse(file.textSync()) };
    }
    catch {
        return emptyProgress;
    }
}
export function writeProgress(progress) {
    try {
        const file = new File(Paths.document, 'fluently-progress.json');
        if (!file.exists) {
            file.create();
        }
        file.write(JSON.stringify(progress));
    }
    catch {
        // The learning session remains available if local storage is unavailable.
    }
}
