<x-layouts.admin title="Sửa bài học">
<div class="page-heading">
    <div>
        <div class="page-kicker">LINGUASTEP · QUẢN LÝ HỌC TẬP</div>
        <h1>Sửa bài học</h1>
        <p>Cập nhật thông tin và trạng thái hiển thị của bài học.</p>
    </div>
</div>
@include('admin.lessons._form', ['lessonId' => $lessonId])
</x-layouts.admin>
