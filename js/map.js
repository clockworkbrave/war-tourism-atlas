const OSM_ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors | Карта: <a href="https://openstreetmap.org.ua" target="_blank" rel="noopener noreferrer">OSM Україна</a> | Автор: <a href="https://orcid.org/0009-0009-1466-8865" target="_blank" rel="noopener noreferrer">Андрій Гуда</a>';

const COPY_ICON = '<svg class="copy-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>';

const CATEGORIES = {
    museum: {
        fillColor: '#0057b7',
        iconColor: '#ffffff',
        label: 'Музеї та музейні комплекси',
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-5 9 5"/><path d="M4 20h16"/><path d="M6 10v7M10 10v7M14 10v7M18 10v7"/><path d="M3 17h18"/></svg>'
    },
    alley: {
        fillColor: '#e47200',
        iconColor: '#ffffff',
        label: 'Алеї, сквери та стіни пам\'яті',
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3c1.5 2 2.5 3.5 2.5 5a2.5 2.5 0 0 1-5 0c0-1.5 1-3 2.5-5z"/><rect x="9" y="11" width="6" height="9" rx="1"/><path d="M7 20h10"/></svg>'
    },
    exhibition: {
        fillColor: '#00ff00',
        iconColor: '#111827',
        label: 'Виставки та інсталяції',
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6.5L8 5h8l5 1.5v12L16 17H8l-5 1.5v-12z"/><path d="M8 5v14.5M16 5v14.5M3 18.5v2M21 18.5v2"/></svg>'
    },
    cemetery: {
        fillColor: '#fa003f',
        iconColor: '#ffffff',
        label: 'Поховання',
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v15"/><path d="M7 9h10"/><path d="M7 20h10"/></svg>'
    },
    destruction: {
        fillColor: '#a000c8',
        iconColor: '#ffffff',
        label: 'Зруйновані та пошкоджені об\'єкти',
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V8l5-3v15"/><path d="M20 20V10l-4-2"/><path d="M9 11l3 2-2 3 3 4"/><path d="M3 20h18"/></svg>'
    },
    monument: {
        fillColor: '#47d6c7',
        iconColor: '#111827',
        label: 'Монументи та пам\'ятники',
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l2.5 3.5L15.5 17h-7L9.5 6.5 12 3z"/><path d="M6 17h12"/><path d="M4 20h16"/></svg>'
    },
    religion: {
        fillColor: '#ff4081',
        iconColor: '#ffffff',
        label: 'Релігійні об\'єкти',
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v4M10 5h4"/><path d="M7 13c0-3.5 5-6 5-6s5 2.5 5 6"/><path d="M6 13h12v7H6z"/><path d="M10 20v-4h4v4"/></svg>'
    }
};

const VECTOR_STYLES = {
    'Світла карта': 'https://tile.openstreetmap.org.ua/styles/osm-bright/style.json',
    'Біла карта': 'https://tile.openstreetmap.org.ua/styles/positron-gl-style/style.json',
    'Темна карта': 'https://tile.openstreetmap.org.ua/styles/dark-matter-gl-style/style.json'
};

let currentVectorStyle = VECTOR_STYLES['Світла карта'];

const rasterLayer = L.tileLayer('https://tile.openstreetmap.org.ua/styles/osm-bright/{z}/{x}/{y}.png', {
    attribution: OSM_ATTRIBUTION
});

const vectorLayer = L.maplibreGL({
    style: currentVectorStyle,
    attribution: OSM_ATTRIBUTION
});

const brightBase = L.layerGroup();
const positronBase = L.layerGroup();
const darkBase = L.layerGroup();

const map = L.map('map', {
    center: [49, 31.5],
    zoom: 6,
    minZoom: 6,
    maxZoom: 18,
    maxBounds: [
        [43.0, 20.0],
        [54.0, 41.0]
    ],
    maxBoundsViscosity: 1.0,
    layers: [vectorLayer, brightBase]
});

L.control.layers({
    'Растрова світла карта': rasterLayer,
    'Світла карта': brightBase,
    'Біла карта': positronBase,
    'Темна карта': darkBase
}).addTo(map);

function syncMapSize(maplibreMap) {
    maplibreMap.resize();
    map.invalidateSize({ animate: false });
}

map.on('baselayerchange', function (event) {
    const maplibreMap = vectorLayer.getMaplibreMap();
    if (!maplibreMap) return;

    const nextStyle = VECTOR_STYLES[event.name];
    if (nextStyle) {
        maplibreMap.getContainer().style.visibility = 'visible';
        if (currentVectorStyle !== nextStyle) {
            currentVectorStyle = nextStyle;
            maplibreMap.setStyle(nextStyle);
            maplibreMap.once('style.load', function () {
                syncMapSize(maplibreMap);
            });
        } else {
            syncMapSize(maplibreMap);
        }
    } else {
        maplibreMap.getContainer().style.visibility = 'hidden';
        map.invalidateSize({ animate: false });
    }
});

L.control.scale({
    position: 'bottomright',
    imperial: false
}).addTo(map);

map.attributionControl.setPrefix(
    map.attributionControl.options.prefix.replace('<a ', '<a target="_blank" rel="noopener noreferrer" ')
);

const betaBadge = document.getElementById('beta-badge');
const welcomeModal = document.getElementById('welcome-modal');
const welcomeClose = document.getElementById('welcome-close');
const welcomeExplore = document.getElementById('welcome-explore');
const infoPanel = document.getElementById('info-panel');
const infoContent = document.getElementById('info-content');
const infoClose = document.getElementById('info-close');

function openWelcomeModal() {
    welcomeModal.classList.remove('hidden');
    welcomeClose.focus();
}

function closeWelcomeModal() {
    welcomeModal.classList.add('hidden');
}

betaBadge.addEventListener('click', openWelcomeModal);
welcomeClose.addEventListener('click', closeWelcomeModal);
welcomeExplore.addEventListener('click', closeWelcomeModal);

welcomeModal.addEventListener('click', function (event) {
    if (event.target === welcomeModal) {
        closeWelcomeModal();
    }
});

document.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape') return;
    if (!welcomeModal.classList.contains('hidden')) {
        closeWelcomeModal();
    } else if (!infoPanel.classList.contains('hidden')) {
        closeInfoPanel();
    }
});

document.querySelectorAll('.filter-item').forEach(function (item) {
    const checkbox = item.querySelector('.category-checkbox');
    const punson = item.querySelector('.punson');
    const categoryStyle = CATEGORIES[checkbox.value];

    if (punson && categoryStyle) {
        punson.style.backgroundColor = categoryStyle.fillColor;
        punson.style.color = categoryStyle.iconColor;
        punson.innerHTML = categoryStyle.icon;
    }
});

const iconCache = {};

function getCategoryIcon(category, isSelected) {
    const cacheKey = category + (isSelected ? '_selected' : '');
    if (iconCache[cacheKey]) return iconCache[cacheKey];

    const categoryStyle = CATEGORIES[category];
    const size = isSelected ? 34 : 24;
    const badgeClass = isSelected ? 'map-marker-badge selected' : 'map-marker-badge';

    iconCache[cacheKey] = L.divIcon({
        className: 'custom-map-icon',
        html: `<div class="${badgeClass}" style="background-color: ${categoryStyle.fillColor}; color: ${categoryStyle.iconColor};">${categoryStyle.icon}</div>`,
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2]
    });

    return iconCache[cacheKey];
}

let selectedMarker = null;
let selectedCategory = null;
const categoryLayers = {};

function resetSelectedMarker() {
    if (!selectedMarker) return;
    selectedMarker.setIcon(getCategoryIcon(selectedCategory, false));
    selectedMarker.setZIndexOffset(0);
    selectedMarker = null;
    selectedCategory = null;
}

function closeInfoPanel() {
    infoPanel.classList.add('hidden');
    resetSelectedMarker();
}

infoClose.addEventListener('click', closeInfoPanel);
map.on('click', closeInfoPanel);

function openInfoPanel(feature, marker) {
    closeWelcomeModal();
    resetSelectedMarker();

    const properties = feature.properties;
    const category = properties.category;
    const categoryStyle = CATEGORIES[category];

    selectedMarker = marker;
    selectedCategory = category;
    selectedMarker.setIcon(getCategoryIcon(category, true));
    selectedMarker.setZIndexOffset(1000);

    const position = marker.getLatLng();
    const latitude = position.lat.toFixed(5);
    const longitude = position.lng.toFixed(5);
    const coordinates = `${latitude}, ${longitude}`;

    const sourceLink = properties.url
        ? `<a href="${properties.url}" target="_blank" rel="noopener noreferrer" class="info-source-link" title="Додаткова інформація">Джерело</a>`
        : '';

    infoContent.innerHTML = `
        <div class="info-category">
            <span class="info-category-badge" style="background-color: ${categoryStyle.fillColor}; color: ${categoryStyle.iconColor};">${categoryStyle.icon}</span>
            <span>${categoryStyle.label}</span>
        </div>
        <h3 class="info-title">${properties.name}</h3>
        <div class="info-address">${properties.address}</div>
        <hr class="info-divider">
        <p class="info-description">${properties.description}</p>
        <div class="info-actions">
            <a href="https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}" target="_blank" rel="noopener noreferrer" class="info-route-btn" title="Google Карти">Прокласти маршрут</a>
            ${sourceLink}
        </div>
        <div class="info-coords-bar">
            <span class="coords-value">${coordinates}</span>
            <span class="coords-sep"></span>
            <button type="button" class="copy-coords-btn" title="Копіювати координати">${COPY_ICON}<span class="copy-btn-text">Копіювати</span></button>
        </div>
    `;

    infoPanel.classList.remove('hidden');
    infoPanel.scrollTop = 0;
    infoClose.focus();

    map.setView(position, Math.max(map.getZoom(), 9), { animate: true });

    const copyButton = infoContent.querySelector('.copy-coords-btn');
    const copyLabel = infoContent.querySelector('.copy-btn-text');
    let resetTimer;

    copyButton.addEventListener('click', function () {
        navigator.clipboard.writeText(coordinates).then(function () {
            copyLabel.textContent = 'Скопійовано';
            clearTimeout(resetTimer);
            resetTimer = setTimeout(function () {
                copyLabel.textContent = 'Копіювати';
            }, 1500);
        });
    });
}

fetch('data/objects.geojson')
    .then(function (response) {
        return response.json();
    })
    .then(function (data) {
        data.features.forEach(function (feature) {
            const longitude = feature.geometry.coordinates[0];
            const latitude = feature.geometry.coordinates[1];
            const category = feature.properties.category;

            if (!categoryLayers[category]) {
                categoryLayers[category] = L.layerGroup();
            }

            const marker = L.marker([latitude, longitude], {
                icon: getCategoryIcon(category, false)
            });

            marker.on('click', function (event) {
                L.DomEvent.stopPropagation(event);
                openInfoPanel(feature, marker);
            });

            marker.addTo(categoryLayers[category]);
        });

        document.querySelectorAll('.category-checkbox').forEach(function (checkbox) {
            const layer = categoryLayers[checkbox.value];
            if (layer && checkbox.checked) {
                layer.addTo(map);
            }

            checkbox.addEventListener('change', function () {
                const targetLayer = categoryLayers[checkbox.value];
                if (!targetLayer) return;

                if (checkbox.checked) {
                    targetLayer.addTo(map);
                } else {
                    map.removeLayer(targetLayer);
                    if (selectedCategory === checkbox.value) {
                        closeInfoPanel();
                    }
                }
            });
        });
    })
    .catch(function (error) {
        console.error('Помилка завантаження objects.geojson:', error);
    });
