(function () {
    const filterButton = document.getElementById('mobile-filter-btn');
    const sidebar = document.getElementById('sidebar');
    const sidebarClose = document.getElementById('sidebar-close');
    const infoPanel = document.getElementById('info-panel');
    const infoClose = document.getElementById('info-close');
    const betaBadge = document.getElementById('beta-badge');
    const mapElement = document.getElementById('map');

    if (!filterButton || !sidebar) return;

    if (window.innerWidth <= 768 && typeof map !== 'undefined') {
        map.setMinZoom(5);
    }

    if (window.L && L.DomEvent) {
        [sidebar, infoPanel].forEach(function (element) {
            if (!element) return;
            L.DomEvent.disableClickPropagation(element);
            L.DomEvent.disableScrollPropagation(element);
        });
    }

    function closeSidebar() {
        sidebar.classList.remove('open');
        filterButton.classList.remove('active');
    }

    function openSidebar() {
        if (infoPanel && !infoPanel.classList.contains('hidden') && infoClose) {
            infoClose.click();
        }
        sidebar.classList.add('open');
        filterButton.classList.add('active');
    }

    filterButton.addEventListener('click', function () {
        if (sidebar.classList.contains('open')) {
            closeSidebar();
        } else {
            openSidebar();
        }
    });

    if (sidebarClose) {
        sidebarClose.addEventListener('click', closeSidebar);
    }

    if (betaBadge) {
        betaBadge.addEventListener('click', closeSidebar);
    }

    if (mapElement) {
        mapElement.addEventListener('click', closeSidebar);
    }

    const header = document.getElementById('header');
    const infoContent = document.getElementById('info-content');

    function setupMobileReadMore() {
        if (window.innerWidth > 768 || !infoContent) return;

        infoPanel.classList.remove('expanded');
        if (infoContent.querySelector('.mobile-read-more')) return;

        const description = infoContent.querySelector('.info-description');
        if (!description) return;

        description.classList.add('mobile-clamped');
        if (description.scrollHeight <= description.clientHeight + 2) {
            description.classList.remove('mobile-clamped');
            return;
        }

        const readMoreButton = document.createElement('button');
        readMoreButton.type = 'button';
        readMoreButton.className = 'mobile-read-more';
        readMoreButton.textContent = 'Читати більше';

        readMoreButton.addEventListener('click', function () {
            const isCollapsed = description.classList.toggle('mobile-clamped');
            infoPanel.classList.toggle('expanded', !isCollapsed);
            readMoreButton.textContent = isCollapsed ? 'Читати більше' : 'Згорнути';
        });

        description.insertAdjacentElement('afterend', readMoreButton);
    }

    if (typeof map !== 'undefined') {
        const originalSetView = map.setView.bind(map);
        map.setView = function (center, zoom, options) {
            if (window.innerWidth <= 768 && infoPanel && !infoPanel.classList.contains('hidden')) {
                setupMobileReadMore();

                const targetZoom = typeof zoom === 'number' ? zoom : map.getZoom();
                const panelHeight = infoPanel.offsetHeight;
                const headerHeight = header ? header.offsetHeight : 0;
                const offsetY = Math.round((panelHeight - headerHeight) / 2);
                const projected = map.project(center, targetZoom);
                projected.y += offsetY;

                return originalSetView(map.unproject(projected, targetZoom), targetZoom, { animate: true, duration: 0.4 });
            }
            return originalSetView(center, zoom, options);
        };
    }

    if (infoContent && window.MutationObserver) {
        const observer = new MutationObserver(function () {
            closeSidebar();
            setupMobileReadMore();
        });
        observer.observe(infoContent, { childList: true });
    }

    let resizeTimer;
    window.addEventListener('resize', function () {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(function () {
            if (typeof map !== 'undefined' && map.invalidateSize) {
                map.invalidateSize({ animate: false });
            }
        }, 150);
    });
})();
