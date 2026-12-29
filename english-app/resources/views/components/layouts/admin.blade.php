<!DOCTYPE html>
<html lang="vi">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>{{ $title ?? 'Quản trị' }} - English App</title>
    <link rel="stylesheet" href="{{ asset('css/admin.css') }}">
</head>

<body>
    <aside class="sidebar" id="admin-sidebar">
        <a class="brand" href="{{ route('admin.lessons.index') }}">
            <span class="brand-mark">L</span>
            <span>Lingua<span class="brand-accent">Step</span><small>QUẢN TRỊ NỘI DUNG</small></span>
        </a>
        <div class="sidebar-section-label">MENU CHÍNH</div>
        <nav>
            <a href="{{ route('admin.dashboard') }}"
                class="{{ request()->routeIs('admin.dashboard') ? 'active' : '' }}"><span class="nav-icon" aria-hidden="true">⌂</span><span class="nav-label">Dashboard</span></a>
            <a href="{{ route('admin.lessons.index') }}"
                class="{{ request()->routeIs('admin.lessons.index') ? 'active' : '' }}"><span class="nav-icon" aria-hidden="true">▤</span><span class="nav-label">Bài học</span></a>
            <a href="{{ route('admin.vocabularies.index') }}"
                class="{{ request()->routeIs('admin.vocabularies.*') ? 'active' : '' }}"><span class="nav-icon nav-icon-letters" aria-hidden="true">Aa</span><span class="nav-label">Từ vựng</span></a>
            <a href="{{ route('admin.grammar.index') }}"
                class="{{ request()->routeIs('admin.grammar.*') ? 'active' : '' }}"><span class="nav-icon" aria-hidden="true">✎</span><span class="nav-label">Ngữ pháp</span></a>
            <a href="{{ route('admin.questions.index') }}"
                class="{{ request()->routeIs('admin.questions.*') ? 'active' : '' }}"><span class="nav-icon" aria-hidden="true">?</span><span class="nav-label">Câu hỏi</span></a>
            <a href="{{ route('admin.users.index') }}"
                class="{{ request()->routeIs('admin.users.*') ? 'active' : '' }}"><span class="nav-icon" aria-hidden="true">♙</span><span class="nav-label">Người dùng</span></a>
        </nav>
        <a class="sidebar-tool {{ request()->routeIs('admin.lessons.trash') ? 'active' : '' }}"
            href="{{ route('admin.lessons.trash') }}"><span class="nav-icon" aria-hidden="true">⌑</span><span class="nav-label">Thùng rác</span></a>
        <div class="admin-profile-wrap" id="admin-profile-wrap">
            <button type="button" class="admin-profile" id="admin-profile-toggle" aria-expanded="false" aria-controls="admin-info-panel">
                <span class="admin-profile-avatar" id="admin-avatar" aria-hidden="true">A</span>
                <span class="admin-profile-details">
                    <strong id="user-name">Quản trị viên</strong>
                    <span id="user-email"></span>
                    <small id="user-role">Quản trị viên</small>
                </span>
                <svg class="admin-profile-chevron" aria-hidden="true" viewBox="0 0 20 20" fill="none">
                    <path d="m5 7.5 5 5 5-5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
            </button>
            <section class="admin-info-panel" id="admin-info-panel" aria-label="Thông tin tài khoản admin" hidden>
                <h2>Thông tin admin</h2>
                <div class="admin-info-row"><span>Mã tài khoản</span><strong id="admin-info-id"></strong></div>
                <div class="admin-info-row"><span>Họ và tên</span><strong id="admin-info-name"></strong></div>
                <div class="admin-info-row"><span>Email</span><strong id="admin-info-email"></strong></div>
                <div class="admin-info-row"><span>Vai trò</span><strong id="admin-info-role"></strong></div>
            </section>
        </div>
        <button type="button" id="logout-btn" class="logout-btn">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
                <path d="M10 17l5-5-5-5M15 12H3m9-8h5a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
            <span>Đăng xuất</span>
        </button>
    </aside>
    <button type="button" class="admin-nav-backdrop" id="admin-nav-backdrop" aria-label="Đóng menu điều hướng"></button>

    <main class="content">
        <header class="admin-topbar">
            <button type="button" class="admin-mobile-menu" id="admin-mobile-menu" aria-label="Mở menu điều hướng" aria-expanded="false" aria-controls="admin-sidebar">
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
            </button>
            <div class="admin-topbar-context"><span class="admin-live-dot"></span><span>LINGUASTEP <b>/</b> CONTENT STUDIO</span></div>
            <div class="admin-topbar-tag"><span>✦</span> Không gian quản trị</div>
        </header>
        <div id="flash" class="alert success" hidden></div>
        {{ $slot }}
    </main>

    <script src="{{ asset('js/admin.js') }}"></script>
    <script>
        const adminMobileMenu = document.getElementById('admin-mobile-menu');
        const adminNavBackdrop = document.getElementById('admin-nav-backdrop');

        function closeAdminNavigation() {
            document.body.classList.remove('admin-nav-open');
            adminMobileMenu.setAttribute('aria-expanded', 'false');
            adminMobileMenu.setAttribute('aria-label', 'Mở menu điều hướng');
        }

        adminMobileMenu.addEventListener('click', () => {
            const isOpen = document.body.classList.toggle('admin-nav-open');
            adminMobileMenu.setAttribute('aria-expanded', String(isOpen));
            adminMobileMenu.setAttribute('aria-label', isOpen ? 'Đóng menu điều hướng' : 'Mở menu điều hướng');
        });
        adminNavBackdrop.addEventListener('click', closeAdminNavigation);
        document.querySelectorAll('.sidebar nav a, .sidebar-tool').forEach((link) => link.addEventListener('click', closeAdminNavigation));
        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') closeAdminNavigation();
        });

        if (requireAdmin()) {
            const adminUser = Auth.user;
            const adminName = adminUser.name || 'Quản trị viên';
            document.getElementById('user-name').textContent = adminName;
            document.getElementById('user-email').textContent = adminUser.email || '';
            document.getElementById('user-role').textContent = adminUser.role === 'admin' ? 'Quản trị viên' : 'Thành viên';
            document.getElementById('admin-avatar').textContent = adminName.trim().charAt(0).toUpperCase() || 'A';

            document.getElementById('admin-info-id').textContent = adminUser.id ?? '—';
            document.getElementById('admin-info-name').textContent = adminName;
            document.getElementById('admin-info-email').textContent = adminUser.email || 'Chưa cập nhật';
            document.getElementById('admin-info-role').textContent = adminUser.role === 'admin' ? 'Quản trị viên' : 'Thành viên';

            const profileToggle = document.getElementById('admin-profile-toggle');
            const profilePanel = document.getElementById('admin-info-panel');
            const profileWrap = document.getElementById('admin-profile-wrap');

            profileToggle.addEventListener('click', () => {
                const isExpanded = profileToggle.getAttribute('aria-expanded') === 'true';
                profileToggle.setAttribute('aria-expanded', String(!isExpanded));
                profilePanel.hidden = isExpanded;
            });

            document.addEventListener('click', (event) => {
                if (!profileWrap.contains(event.target)) {
                    profileToggle.setAttribute('aria-expanded', 'false');
                    profilePanel.hidden = true;
                }
            });

            document.addEventListener('keydown', (event) => {
                if (event.key === 'Escape') {
                    profileToggle.setAttribute('aria-expanded', 'false');
                    profilePanel.hidden = true;
                }
            });

            document.getElementById('logout-btn').addEventListener('click', logout);
        }
    </script>
    @stack('scripts')
</body>

</html>
