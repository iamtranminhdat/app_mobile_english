<!DOCTYPE html>
<html lang="vi">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Tài khoản · LinguaStep</title>
    <link rel="stylesheet" href="{{ asset('css/admin.css') }}">
</head>
<body class="auth-page">
    <main class="auth-shell">
        <aside class="auth-art auth-art-account">
            <a class="auth-brand auth-brand-light" href="/">Lingua<span>Step</span><i>✦</i></a>
            <div class="auth-art-copy">
                <span class="auth-kicker">YOUR LEARNING SPACE</span>
                <h2>Thật vui khi<br><em>bạn đã quay lại.</em></h2>
                <p>Mỗi lần đăng nhập là một cơ hội mới để tiến thêm một bước.</p>
            </div>
            <div class="auth-streak-card"><span class="streak-flame">✦</span><div><strong>Keep your curiosity alive.</strong><span>Hôm nay là một ngày tốt để học thêm điều mới.</span></div></div>
            <div class="auth-art-footer"><span>✦</span> Your journey, one step at a time.</div>
        </aside>
        <section class="auth-content">
    <section class="login-box account-box auth-card">
        <div class="auth-mobile-brand"><a class="auth-brand" href="/">Lingua<span>Step</span><i>✦</i></a></div>
        <span class="auth-form-kicker">GÓC HỌC TẬP</span>
        <h1>Tài khoản của bạn</h1>
        <p class="auth-description" id="account-status">Đang tải thông tin tài khoản...</p>
        <section class="account-details" id="account-details" hidden>
            <p><span>Họ và tên</span><strong id="account-name"></strong></p>
            <p><span>Email</span><strong id="account-email"></strong></p>
        </section>
        <a class="account-study-link" href="{{ route('learn.index') }}">Bắt đầu học →</a>
        <div id="auth-error" class="alert error" role="alert" hidden></div>
        <button type="button" id="logout-button">Đăng xuất</button>
    </section>
        </section>
    </main>
    <script src="{{ asset('js/admin.js') }}"></script>
    <script>
        async function loadAccount() {
            if (!Auth.token) {
                location.href = '/login';
                return;
            }
            try {
                const user = await api('/me');
                document.getElementById('account-name').textContent = user.name;
                document.getElementById('account-email').textContent = user.email;
                document.getElementById('account-details').hidden = false;
                document.getElementById('account-status').textContent = 'Bạn đã đăng nhập thành công.';
            } catch (error) {
                document.getElementById('auth-error').textContent = error.message || 'Không tải được thông tin tài khoản.';
                document.getElementById('auth-error').hidden = false;
            }
        }

        document.getElementById('logout-button').addEventListener('click', async (event) => {
            const button = event.currentTarget;
            button.disabled = true;
            try {
                await api('/logout', { method: 'POST' });
            } catch (error) {
                // Token may already be expired; clearing it still ends this browser session.
            }
            Auth.clear();
            location.href = '/login';
        });

        loadAccount();
    </script>
</body>
</html>
