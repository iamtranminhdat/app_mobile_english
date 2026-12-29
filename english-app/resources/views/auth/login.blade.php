<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Đăng nhập · LinguaStep</title>
    <link rel="stylesheet" href="{{ asset('css/admin.css') }}">
</head>
<body class="auth-page">
    <main class="auth-shell">
        <aside class="auth-art">
            <a class="auth-brand auth-brand-light" href="/">Lingua<span>Step</span><i>✦</i></a>
            <div class="auth-art-copy">
                <span class="auth-kicker">YOUR NEXT CHAPTER STARTS HERE</span>
                <h2>Mỗi ngày một chút.<br><em>Tiếng Anh tiến xa.</em></h2>
                <p>Quay lại với hành trình học tập của bạn, từng từ mới, từng bước tự tin hơn.</p>
            </div>
            <div class="auth-word-card"><span class="word-card-label">WORD OF THE DAY · A2</span><strong>curious</strong><span class="word-pronunciation">/ˈkjʊəriəs/ <b>adjective</b></span><p>tò mò, ham tìm hiểu</p><div class="word-card-sparkle">✳</div></div>
            <div class="auth-art-footer"><span>✦</span> Small steps. Big progress.</div>
        </aside>
        <section class="auth-content">
    <form class="login-box auth-card" id="login-form">
        <div class="auth-mobile-brand"><a class="auth-brand" href="/">Lingua<span>Step</span><i>✦</i></a><span class="auth-mobile-note">YOUR NEXT CHAPTER STARTS HERE</span></div>
        <span class="auth-form-kicker">ĐĂNG NHẬP</span>
        <h1>Chào mừng trở lại</h1>
        <p class="auth-description">Đăng nhập để tiếp tục học tiếng Anh.</p>
        <div id="auth-error" class="alert error" role="alert" hidden></div>
        <label for="email">Email</label>
        <input id="email" type="email" name="email" autocomplete="email" required autofocus>
        <label for="password">Mật khẩu</label>
        <input id="password" type="password" name="password" autocomplete="current-password" required>
        <button type="submit" id="auth-submit">Đăng nhập</button>
        <p class="auth-switch">Chưa có tài khoản? <a href="{{ route('register') }}">Đăng ký</a></p>
        <a class="auth-admin-link" href="{{ route('admin.login') }}">Đăng nhập quản trị</a>
    </form>
        </section>
    </main>
    <script src="{{ asset('js/admin.js') }}"></script>
    <script>
        document.getElementById('login-form').addEventListener('submit', async (event) => {
            event.preventDefault();
            const errorBox = document.getElementById('auth-error');
            const submitButton = document.getElementById('auth-submit');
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
                location.href = user.role === 'admin' ? '/admin/dashboard' : '/account';
            } catch (error) {
                errorBox.textContent = Object.values(error.errors ?? {}).flat().join(' ') || error.message || 'Đăng nhập thất bại.';
                errorBox.hidden = false;
                submitButton.disabled = false;
            }
        });
    </script>
</body>
</html>
