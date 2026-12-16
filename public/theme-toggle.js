(function () {
    const root = document.documentElement;

    function getStoredTheme() {
        try {
            return localStorage.getItem('theme');
        } catch {
            return null;
        }
    }

    function storeTheme(theme) {
        try {
            localStorage.setItem('theme', theme);
        } catch {}
    }

    function getActiveTheme() {
        // Deep Forest defaults to dark unless the user explicitly switches to light
        return getStoredTheme() || 'dark';
    }

    function updateToggleText(isDark) {
        const button = document.getElementById('theme-toggle');
        if (button) {
            button.textContent = isDark ? 'Light' : 'Dark';
        }
    }

    function applyTheme(theme) {
        const isDark = theme === 'dark';
        root.classList.toggle('dark', isDark);
        updateToggleText(isDark);
    }

    function setupThemeToggle() {
        const button = document.getElementById('theme-toggle');
        if (!button) return;

        updateToggleText(root.classList.contains('dark'));

        button.onclick = () => {
            const isDark = root.classList.toggle('dark');
            const theme = isDark ? 'dark' : 'light';
            storeTheme(theme);
            updateToggleText(isDark);
        };
    }

    applyTheme(getActiveTheme());
    document.addEventListener('astro:page-load', setupThemeToggle);
    document.addEventListener('astro:after-swap', () => {
        applyTheme(getActiveTheme());
        setupThemeToggle();
    });
})();
