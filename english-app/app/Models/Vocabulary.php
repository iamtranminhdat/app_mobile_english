<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

class Vocabulary extends Model
{
    use SoftDeletes;

    /** @var array<string, array{label: string, alt: string, src: string, match_terms: list<string>}> */
    public const ILLUSTRATIONS = [
        'crow' => ['label' => 'Con quạ', 'alt' => 'Minh họa hoạt hình một con quạ đen', 'src' => '/images/vocabulary/crow.svg', 'match_terms' => ['crow', 'quạ', 'con quạ']],
        'cow' => ['label' => 'Con bò', 'alt' => 'Minh họa hoạt hình một con bò', 'src' => '/images/vocabulary/cow.svg', 'match_terms' => ['cow', 'con bò', 'bò sữa']],
        'parents' => ['label' => 'Cha mẹ', 'alt' => 'Minh họa hoạt hình cha mẹ và con', 'src' => '/images/vocabulary/parents.svg', 'match_terms' => ['parent', 'parents', 'mother and father', 'cha mẹ', 'mẹ và cha', 'bố mẹ', 'ba mẹ']],
        'family' => ['label' => 'Gia đình', 'alt' => 'Minh họa hoạt hình một gia đình', 'src' => '/images/vocabulary/parents.svg', 'match_terms' => ['family', 'gia đình']],
        'dog' => ['label' => 'Con chó', 'alt' => 'Minh họa hoạt hình một con chó', 'src' => '/images/vocabulary/dog.svg', 'match_terms' => ['dog', 'puppy', 'chó', 'con chó', 'chó con']],
        'cat' => ['label' => 'Con mèo', 'alt' => 'Minh họa hoạt hình một con mèo', 'src' => '/images/vocabulary/cat.svg', 'match_terms' => ['cat', 'kitten', 'mèo', 'con mèo', 'mèo con']],
        'apple' => ['label' => 'Quả táo', 'alt' => 'Minh họa hoạt hình một quả táo', 'src' => '/images/vocabulary/apple.svg', 'match_terms' => ['apple', 'apples', 'táo', 'quả táo', 'trái táo']],
        'book' => ['label' => 'Quyển sách', 'alt' => 'Minh họa hoạt hình một quyển sách', 'src' => '/images/vocabulary/book.svg', 'match_terms' => ['book', 'books', 'sách', 'quyển sách', 'cuốn sách']],
        'house' => ['label' => 'Ngôi nhà', 'alt' => 'Minh họa hoạt hình một ngôi nhà', 'src' => '/images/vocabulary/house.svg', 'match_terms' => ['house', 'home', 'ngôi nhà', 'căn nhà', 'nhà ở']],
        'curious' => ['label' => 'Tò mò', 'alt' => 'Minh họa hoạt hình một bạn nhỏ đang tò mò khám phá', 'src' => '/images/vocabulary/curious.svg', 'match_terms' => ['curious', 'tò mò', 'ham tìm hiểu']],
        'single' => ['label' => 'Độc thân', 'alt' => 'Minh họa hoạt hình một người độc thân', 'src' => '/images/vocabulary/single.svg', 'match_terms' => ['single', 'độc thân', 'chưa kết hôn']],
        'brother' => ['label' => 'Anh hoặc em trai', 'alt' => 'Minh họa hoạt hình hai anh em, làm nổi bật người anh hoặc em trai', 'src' => '/images/vocabulary/brother.svg', 'match_terms' => ['brother', 'anh hoặc em trai', 'anh trai', 'em trai']],
        'sister' => ['label' => 'Chị hoặc em gái', 'alt' => 'Minh họa hoạt hình hai chị em, làm nổi bật người chị hoặc em gái', 'src' => '/images/vocabulary/sister.svg', 'match_terms' => ['sister', 'chị hoặc em gái', 'chị gái', 'em gái']],
    ];

    /** @var array<string, array{label: string, alt: string, src: string, match_terms: list<string>}> */
    private const TOPIC_ILLUSTRATIONS = [
        'routine' => ['label' => 'Sinh hoạt hằng ngày', 'alt' => 'Minh họa chủ đề sinh hoạt hằng ngày', 'src' => '/images/vocabulary/routine.svg', 'match_terms' => ['wake up', 'thức dậy', 'brush', 'chải', 'đánh răng', 'commute', 'đi làm hằng ngày', 'usually', 'thường xuyên', 'schedule', 'lịch trình', 'shower', 'tắm vòi sen', 'get dressed', 'mặc quần áo', 'leave home', 'rời khỏi nhà', 'make the bed', 'dọn giường', 'alarm clock', 'đồng hồ báo thức', 'every day', 'mỗi ngày', 'early', 'sớm', 'late', 'muộn', 'start', 'bắt đầu', 'finish', 'kết thúc', 'sometimes', 'thỉnh thoảng']],
        'food' => ['label' => 'Đồ ăn và thức uống', 'alt' => 'Minh họa chủ đề đồ ăn và thức uống', 'src' => '/images/vocabulary/food.svg', 'match_terms' => ['menu', 'thực đơn', 'order', 'gọi món', 'barista', 'nhân viên pha chế', 'coffee', 'cà phê', 'tea', 'trà', 'cup', 'tách', 'cốc', 'milk', 'sữa', 'sugar', 'đường', 'cake', 'bánh ngọt', 'table', 'bàn', 'bill', 'hóa đơn', 'tip', 'tiền boa', 'balanced diet', 'chế độ ăn cân bằng', 'hydration', 'bổ sung đủ nước', 'food', 'đồ ăn', 'bữa sáng']],
        'travel' => ['label' => 'Du lịch và di chuyển', 'alt' => 'Minh họa chủ đề du lịch và di chuyển', 'src' => '/images/vocabulary/travel.svg', 'match_terms' => ['weekend', 'cuối tuần', 'hike', 'đi bộ đường dài', 'park', 'công viên', 'visit', 'thăm', 'ghé thăm', 'movie', 'phim', 'cinema', 'rạp chiếu phim', 'free time', 'thời gian rảnh', 'picnic', 'buổi dã ngoại', 'relax', 'thư giãn', 'journey', 'hành trình', 'ticket', 'vé', 'passport', 'hộ chiếu', 'suitcase', 'va li', 'luggage', 'hành lý', 'hotel', 'khách sạn', 'arrive', 'đến nơi', 'depart', 'khởi hành', 'explore', 'khám phá', 'map', 'bản đồ', 'airport', 'sân bay', 'souvenir', 'quà lưu niệm', 'reservation', 'đặt chỗ', 'boarding pass', 'thẻ lên máy bay', 'platform', 'sân ga', 'delay', 'chậm trễ', 'direction', 'phương hướng', 'nearby', 'ở gần', 'travel']],
        'people' => ['label' => 'Con người và mối quan hệ', 'alt' => 'Minh họa chủ đề con người và mối quan hệ', 'src' => '/images/vocabulary/people.svg', 'match_terms' => ['friend', 'barista', 'colleague', 'first name', 'surname', 'nationality', 'hometown', 'occupation', 'customer', 'cashier', 'pedestrian', 'family', 'parent', 'sister', 'brother', 'married', 'single', 'friend', 'người', 'bạn bè', 'đồng nghiệp', 'gia đình', 'phụ huynh', 'kết hôn', 'độc thân', 'tên gọi', 'họ tên', 'quốc tịch', 'quê quán', 'địa chỉ', 'số điện thoại', 'nghề nghiệp', 'rất vui được gặp bạn', 'khách hàng', 'người đi bộ']],
        'shopping' => ['label' => 'Mua sắm', 'alt' => 'Minh họa chủ đề mua sắm', 'src' => '/images/vocabulary/shopping.svg', 'match_terms' => ['fitting room', 'phòng thử đồ', 'size', 'kích cỡ', 'fit', 'vừa vặn', 'cashier', 'receipt', 'biên lai', 'exchange', 'đổi hàng', 'discount', 'giảm giá', 'try on', 'mặc thử', 'cotton', 'vải cotton', 'cash', 'tiền mặt', 'change', 'tiền thừa', 'price', 'giá cả', 'customer', 'khách hàng']],
        'health' => ['label' => 'Sức khỏe', 'alt' => 'Minh họa chủ đề sức khỏe', 'src' => '/images/vocabulary/health.svg', 'match_terms' => ['workout', 'well-being', 'discipline', 'sufficient', 'preventive', 'sedentary', 'health', 'sức khỏe', 'buổi tập', 'vận động', 'ăn cân bằng', 'bổ sung đủ nước']],
        'city' => ['label' => 'Thành phố và cộng đồng', 'alt' => 'Minh họa chủ đề thành phố và cộng đồng', 'src' => '/images/vocabulary/city.svg', 'match_terms' => ['urbanization', 'infrastructure', 'zoning', 'housing', 'density', 'redevelopment', 'livability', 'city', 'đô thị', 'cơ sở hạ tầng', 'quy hoạch', 'nhà ở', 'mật độ', 'khu vực']],
        'work' => ['label' => 'Công việc', 'alt' => 'Minh họa chủ đề công việc', 'src' => '/images/vocabulary/work.svg', 'match_terms' => ['work', 'công việc', 'negotiate', 'đàm phán', 'deadline', 'hạn chót', 'colleague', 'đồng nghiệp', 'responsibility', 'trách nhiệm', 'feedback', 'ý kiến phản hồi', 'promotion', 'thăng chức', 'efficient', 'năng suất', 'report', 'báo cáo', 'resign', 'nghỉ việc', 'workload', 'khối lượng công việc', 'career']],
        'technology' => ['label' => 'Công nghệ', 'alt' => 'Minh họa chủ đề công nghệ', 'src' => '/images/vocabulary/technology.svg', 'match_terms' => ['privacy', 'algorithm', 'misinformation', 'subscription', 'data breach', 'encryption', 'platform', 'digital footprint', 'verify', 'cyberattack', 'algorithmic bias', 'transparency', 'autonomy', 'oversight', 'deployment', 'consent', 'safeguard', 'technology', 'thuật toán', 'thông tin sai lệch', 'rò rỉ dữ liệu', 'mã hóa', 'nền tảng', 'dấu vết số', 'tấn công mạng']],
        'nature' => ['label' => 'Thiên nhiên và môi trường', 'alt' => 'Minh họa chủ đề thiên nhiên và môi trường', 'src' => '/images/vocabulary/nature.svg', 'match_terms' => ['biodiversity', 'emissions', 'renewable energy', 'conservation', 'ecosystem', 'sustainable', 'mitigate', 'drought', 'carbon footprint', 'nature', 'môi trường', 'đa dạng sinh học', 'khí thải', 'năng lượng tái tạo', 'bảo tồn', 'hệ sinh thái', 'hạn hán']],
        'language' => ['label' => 'Ngôn ngữ và văn hóa', 'alt' => 'Minh họa chủ đề ngôn ngữ và văn hóa', 'src' => '/images/vocabulary/language.svg', 'match_terms' => ['vernacular', 'discourse', 'heritage', 'bilingualism', 'affiliation', 'homogenization', 'marginalize', 'intergenerational', 'language', 'ngôn ngữ', 'diễn ngôn', 'di sản', 'bản ngữ', 'hai ngôn ngữ', 'các thế hệ']],
        'ideas' => ['label' => 'Ý tưởng và khái niệm', 'alt' => 'Minh họa khái niệm bằng bóng đèn ý tưởng', 'src' => '/images/vocabulary/ideas.svg', 'match_terms' => []],
    ];

    protected $fillable = [
        'lesson_id',
        'level',
        'topic',
        'word',
        'phonetic',
        'part_of_speech',
        'meaning_vi',
        'example_en',
        'example_vi',
        'illustration',
    ];

    /** @return array{key: string, label: string, alt: string, src: string}|null */
    public static function illustration(?string $key): ?array
    {
        if ($key === null || ! isset(self::ILLUSTRATIONS[$key])) {
            return null;
        }

        $illustration = self::ILLUSTRATIONS[$key];

        return [
            'key' => $key,
            'label' => $illustration['label'],
            'alt' => $illustration['alt'],
            'src' => asset($illustration['src']),
        ];
    }

    /** @return array{key: string, label: string, alt: string, src: string}|null */
    public static function suggestIllustration(?string $meaning): ?array
    {
        $normalizedSearch = self::normalizeIllustrationText(mb_strtolower(trim($meaning ?? '')));

        foreach (self::ILLUSTRATIONS as $key => $illustration) {
            foreach ($illustration['match_terms'] as $term) {
                $normalizedTerm = self::normalizeIllustrationText($term);
                if ($normalizedTerm !== '' && str_contains(' '.$normalizedSearch.' ', ' '.$normalizedTerm.' ')) {
                    return self::illustration($key);
                }
            }
        }

        return null;
    }

    /** @return array{key: string, label: string, alt: string, src: string, kind: string}|null */
    public function illustrationData(): ?array
    {
        if ($this->illustration === 'none') {
            return null;
        }

        $exactIllustration = self::illustration($this->illustration)
            ?? self::suggestIllustration($this->meaning_vi);
        if ($exactIllustration !== null) {
            return [...$exactIllustration, 'kind' => 'exact'];
        }

        foreach ([$this->meaning_vi, $this->word] as $searchValue) {
            $searchText = self::normalizeIllustrationText($searchValue);
            foreach (self::TOPIC_ILLUSTRATIONS as $key => $illustration) {
                foreach ($illustration['match_terms'] as $term) {
                    $normalizedTerm = self::normalizeIllustrationText($term);
                    if ($normalizedTerm !== '' && str_contains(' '.$searchText.' ', ' '.$normalizedTerm.' ')) {
                        return [
                            'key' => 'topic-'.$key,
                            'label' => $illustration['label'],
                            'alt' => $illustration['alt'],
                            'src' => asset($illustration['src']),
                            'kind' => 'topic',
                        ];
                    }
                }
            }
        }

        $fallback = self::TOPIC_ILLUSTRATIONS['ideas'];

        return [
            'key' => 'topic-ideas',
            'label' => $fallback['label'],
            'alt' => $fallback['alt'],
            'src' => asset($fallback['src']),
            'kind' => 'topic',
        ];
    }

    /** @return list<array{key: string, label: string, alt: string, src: string, match_terms: list<string>}> */
    public static function illustrationChoices(): array
    {
        $choices = [];
        foreach (self::ILLUSTRATIONS as $key => $details) {
            $illustration = self::illustration($key);
            if ($illustration !== null) {
                $choices[] = [...$illustration, 'match_terms' => $details['match_terms']];
            }
        }

        return $choices;
    }

    private static function normalizeIllustrationText(string $text): string
    {
        $normalized = mb_strtolower($text);

        return preg_replace('/[^a-z0-9]+/', ' ', Str::ascii($normalized)) ?? '';
    }

    public function lesson(): BelongsTo
    {
        return $this->belongsTo(Lesson::class);
    }

    public function progress(): HasMany
    {
        return $this->hasMany(VocabularyProgress::class);
    }
}
