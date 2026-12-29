import { Platform } from 'react-native';
export const sampleWords = [
    { id: -1, word: 'Journey', phonetic: '/ˈdʒɜːni/', part_of_speech: 'noun', meaning_vi: 'Hành trình', example_en: 'Every journey starts with a step.', example_vi: 'Mỗi hành trình bắt đầu bằng một bước chân.', topic: 'Travel', level: 'A2' },
    { id: -2, word: 'Improve', phonetic: '/ɪmˈpruːv/', part_of_speech: 'verb', meaning_vi: 'Cải thiện', example_en: 'I want to improve my English.', example_vi: 'Tôi muốn cải thiện tiếng Anh.', topic: 'Daily life', level: 'A2' },
    { id: -3, word: 'Curious', phonetic: '/ˈkjʊəriəs/', part_of_speech: 'adjective', meaning_vi: 'Tò mò', example_en: 'She is curious about the world.', example_vi: 'Cô ấy tò mò về thế giới.', topic: 'People', level: 'B1' },
    { id: -4, word: 'Breakfast', phonetic: '/ˈbrekfəst/', part_of_speech: 'noun', meaning_vi: 'Bữa sáng', example_en: 'We have breakfast at seven.', example_vi: 'Chúng tôi ăn sáng lúc bảy giờ.', topic: 'Food', level: 'A1' },
    { id: -5, word: 'Together', phonetic: '/təˈɡeðər/', part_of_speech: 'adverb', meaning_vi: 'Cùng nhau', example_en: 'Let us study together.', example_vi: 'Hãy học cùng nhau.', topic: 'Daily life', level: 'A1' },
];
export const sampleLessons = [
    { id: -1, title: 'Daily routines', level: 'A1', description: 'Nói về thói quen mỗi ngày.', vocabularies_count: 5, questions_count: 3 },
    { id: -2, title: 'Travel essentials', level: 'A2', description: 'Từ vựng cho những chuyến đi.', vocabularies_count: 5, questions_count: 3 },
    { id: -3, title: 'Expressing ideas', level: 'B1', description: 'Diễn đạt suy nghĩ rõ ràng hơn.', vocabularies_count: 5, questions_count: 3 },
];
export const sampleGrammar = [
    { id: -1, title: 'Present simple', structure: 'Subject + V(s/es)', explanation: 'Dùng để nói về thói quen và sự thật.', examples: ['She studies English every day.', 'They live in Hanoi.'] },
    { id: -2, title: 'Past simple', structure: 'Subject + V-ed / past form', explanation: 'Dùng cho hành động đã kết thúc trong quá khứ.', examples: ['We visited the museum yesterday.'] },
];
export const practiceQuestions = [
    { prompt: 'She ___ English every day.', options: ['study', 'studies', 'studying'], answer: 'studies', explanation: 'Với she ở hiện tại đơn, động từ study đổi thành studies.' },
    { prompt: 'What does “journey” mean?', options: ['Hành trình', 'Bữa sáng', 'Cải thiện'], answer: 'Hành trình', explanation: 'Journey có nghĩa là hành trình.' },
    { prompt: 'Yesterday, we ___ to the park.', options: ['go', 'went', 'going'], answer: 'went', explanation: 'Went là dạng quá khứ của go.' },
];
export const apiBase = ((Platform.OS === 'web' ? process.env.EXPO_PUBLIC_API_URL_WEB : undefined) ?? process.env.EXPO_PUBLIC_API_URL ?? '').replace(/\/$/, '');
export async function getContent(path) {
    if (!apiBase) {
        throw new Error('Chưa cấu hình API');
    }
    const response = await fetch(apiBase + path, { headers: { Accept: 'application/json' } });
    if (!response.ok) {
        throw new Error('Không thể tải nội dung');
    }
    return response.json();
}
export async function getAllContent(path) {
    const first = await getContent(path);
    const items = [...first.data];
    for (let page = 2; page <= (first.last_page ?? 1); page += 1) {
        const separator = path.includes('?') ? '&' : '?';
        const result = await getContent(path + separator + 'page=' + page);
        items.push(...result.data);
    }
    return items;
}
