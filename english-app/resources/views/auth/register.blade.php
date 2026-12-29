<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Đăng ký · LinguaStep</title>
    <link rel="stylesheet" href="{{ asset('css/admin.css') }}">
</head>
<body class="auth-page">
    <main class="auth-shell">
        <aside class="auth-art auth-art-register">
            <a class="auth-brand auth-brand-light" href="/">Lingua<span>Step</span><i>✦</i></a>
            <div class="auth-art-copy">
                <span class="auth-kicker">A LITTLE EVERY DAY</span>
                <h2>Mở rộng thế giới<br><em>bằng một ngôn ngữ mới.</em></h2>
                <p>Tạo tài khoản miễn phí và bắt đầu xây dựng thói quen học tiếng Anh của riêng bạn.</p>
            </div>
            <div class="auth-learning-card"><div class="learning-card-icon">Aa</div><div><strong>Your words, your pace.</strong><span>Học theo cách của bạn</span></div><div class="learning-card-check">✓</div></div>
            <div class="auth-art-footer"><span>✦</span> One new word can open a new door.</div>
        </aside>
        <section class="auth-content">
    <form class="login-box auth-card auth-card-register" id="register-form">
        <div class="auth-mobile-brand"><a class="auth-brand" href="/">Lingua<span>Step</span><i>✦</i></a><span class="auth-mobile-note">A LITTLE EVERY DAY</span></div>
        <span class="auth-form-kicker">BẮT ĐẦU MIỄN PHÍ</span>
        <h1>Tạo tài khoản</h1>
        <p class="auth-description">Bắt đầu hành trình học tiếng Anh của bạn.</p>
        <div id="auth-error" class="alert error" role="alert" hidden></div>
        <label for="name">Họ và tên</label>
        <input id="name" type="text" name="name" autocomplete="name" maxlength="255" required autofocus>
        <label for="email">Email</label>
        <input id="email" type="email" name="email" autocomplete="email" required>
        <label for="password">Mật khẩu</label>
        <input id="password" type="password" name="password" autocomplete="new-password" minlength="8" required>
        <label for="password-confirmation">Nhập lại mật khẩu</label>
        <input id="password-confirmation" type="password" name="password_confirmation" autocomplete="new-password" minlength="8" required>
        <button type="submit" id="auth-submit">Đăng ký</button>
        <p class="auth-switch">Đã có tài khoản? <a href="{{ route('login') }}">Đăng nhập</a></p>
    </form>
        </section>
    </main>
    <script src="{{ asset('js/admin.js') }}"></script>
    <script>
        document.getElementById('register-form').addEventListener('submit', async (event) => {
            event.preventDefault();
            const errorBox = document.getElementById('auth-error');
            const submitButton = document.getElementById('auth-submit');
            errorBox.hidden = true;
            submitButton.disabled = true;
            try {
                const { token, user } = await api('/register', {
                    method: 'POST',
                    body: {
                        name: event.currentTarget.elements.namedItem('name').value.trim(),
                        email: event.currentTarget.elements.namedItem('email').value.trim(),
                        password: event.currentTarget.elements.namedItem('password').value,
                        password_confirmation: event.currentTarget.elements.namedItem('password_confirmation').value,
                    },
                });
                Auth.set(token, user);
                location.href = '/account';
            } catch (error) {
                errorBox.textContent = Object.values(error.errors ?? {}).flat().join(' ') || error.message || 'Đăng ký thất bại.';
                errorBox.hidden = false;
                submitButton.disabled = false;
            }
        });
    </script>
</body>
</html>
