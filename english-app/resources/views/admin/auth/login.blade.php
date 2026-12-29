<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Đăng nhập quản trị · LinguaStep</title>
    <link rel="stylesheet" href="{{ asset('css/admin.css') }}">
</head>
<body class="auth-page">
    <main class="auth-shell">
        <aside class="auth-art auth-art-admin">
            <a class="auth-brand auth-brand-light" href="{{ route('admin.login') }}">Lingua<span>Step</span><i>✦</i></a>
            <div class="auth-art-copy">
                <span class="auth-kicker">ADMIN WORKSPACE</span>
                <h2>Kiến tạo những<br><em>bước học tốt hơn.</em></h2>
                <p>Quản lý bài học, từ vựng và hành trình tiến bộ của cộng đồng học viên.</p>
            </div>
            <div class="admin-preview-card">
                <span class="admin-preview-label">CONTENT OVERVIEW</span>
                <div class="admin-preview-row"><span class="admin-preview-icon">Aa</span><span><strong>Thư viện từ vựng</strong><small>Curate every new word</small></span><b>↗</b></div>
                <div class="admin-preview-rule"></div>
                <div class="admin-preview-stats"><span><strong>CEFR</strong><small>6 cấp độ</small></span><span><strong>∞</strong><small>Ý tưởng mới</small></span><span class="preview-spark">✳</span></div>
            </div>
            <div class="auth-art-footer"><span>✦</span> Thoughtful learning starts here.</div>
        </aside>
        <section class="auth-content">
            <form class="login-box auth-card" id="login-form">
                <div class="auth-mobile-brand"><a class="auth-brand" href="{{ route('admin.login') }}">Lingua<span>Step</span><i>✦</i></a><span class="auth-mobile-note">ADMIN WORKSPACE</span></div>
                <span class="auth-form-kicker admin-form-kicker">CỔNG QUẢN TRỊ</span>
                <h1>Đăng nhập admin</h1>
                <p class="auth-description">Đăng nhập để tiếp tục quản lý nội dung học tập.</p>
                <div id="error" class="alert error" role="alert" hidden></div>
                <label for="email">Email quản trị</label>
                <input id="email" type="email" name="email" autocomplete="username" required autofocus>
                <label for="password">Mật khẩu</label>
                <input id="password" type="password" name="password" autocomplete="current-password" required>
                <button type="submit" id="admin-login-submit">Đăng nhập quản trị <span aria-hidden="true">→</span></button>
                <a class="auth-admin-link" href="{{ route('login') }}">Bạn là học viên? Đến trang đăng nhập</a>
            </form>
        </section>
    </main>

    <script src="{{ asset('js/admin.js') }}"></script>
    <script>
        Auth.clear();

        document.getElementById('login-form').addEventListener('submit', async (event) => {
            event.preventDefault();
            const errorBox = document.getElementById('error');
            const submitButton = document.getElementById('admin-login-submit');
            errorBox.hidden = true;
            submitButton.disabled = true;

            try {
                const { token, user } = await api('/login', {
                    method: 'POST',
                    body: {
                        email: event.currentTarget.elements.namedItem('email').value,
                        password: event.currentTarget.elements.namedItem('password').value,
                    },
                });
                Auth.set(token, user);
                if (user.role !== 'admin') {
                    await api('/logout', { method: 'POST' });
                    Auth.clear();
                    throw { message: 'Tài khoản này không có quyền quản trị.' };
                }
                location.href = '/admin/dashboard';
            } catch (error) {
                errorBox.textContent = Object.values(error.errors ?? {}).flat().join(' ') || error.message || 'Đăng nhập thất bại.';
                errorBox.hidden = false;
                submitButton.disabled = false;
            }
        });
    </script>
</body>
</html>
