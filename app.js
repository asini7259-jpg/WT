/* ========================================
   TGSRTC Bus Tracker — Application Logic
   ======================================== */

(function () {
    'use strict';

    // ====== STATE ======
    let activeBuses = [];
    let miniMap = null;
    let liveMap = null;
    let routeDetailMap = null;
    let busMarkers = {};
    let liveBusMarkers = {};
    let routePolylines = [];
    let selectedBusId = null;
    let currentSection = 'dashboard';
    let updateInterval = null;
    let miniMapInitialized = false;
    let liveMapInitialized = false;

    // ====== INIT ======
    document.addEventListener('DOMContentLoaded', () => {
        activeBuses = generateBuses();

        // Language init
        initLanguage();

        // Request User Location
        requestUserLocation();

        // Hide loader
        setTimeout(() => {
            document.getElementById('app-loader').classList.add('hidden');
        }, 2200);

        initTheme();
        initNavigation();
        initDashboard();
        initQuickSearch();
        initMapSection();
        initRoutesSection();
        initArrivalsSection();
        initBookingSection();

        // Live update simulation
        updateInterval = setInterval(updateBusPositions, 3000);

        // Animate stat counters
        setTimeout(animateStats, 2400);
    });

    function requestUserLocation() {
        if ("geolocation" in navigator) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const { latitude, longitude } = position.coords;
                    console.log(`User Location: ${latitude}, ${longitude}`);
                    updateAppForLocation(latitude, longitude);
                },
                (error) => {
                    console.warn(`Geolocation error: ${error.message}`);
                    // Default to Hyderabad center if blocked
                },
                { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
            );
        }
    }

    function updateAppForLocation(lat, lng) {
        // Center maps
        if (miniMap) miniMap.setView([lat, lng], 13);
        if (liveMap) liveMap.setView([lat, lng], 13);

        // Find nearest stop
        let nearestStop = null;
        let minDistance = Infinity;

        BUS_STOPS.forEach(stop => {
            const dist = getDistance(lat, lng, stop.lat, stop.lng);
            if (dist < minDistance) {
                minDistance = dist;
                nearestStop = stop;
            }
        });

        if (nearestStop) {
            const fromSelect = document.getElementById('booking-from');
            if (fromSelect) fromSelect.value = nearestStop.id;
            console.log(`Nearest stop detected: ${nearestStop.name}`);
        }
    }

    function getDistance(lat1, lon1, lat2, lon2) {
        const R = 6371; // Radius of earth in km
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLon = (lon2 - lon1) * Math.PI / 180;
        const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                  Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
                  Math.sin(dLon / 2) * Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }

    // ====== LANGUAGE / i18n ======
    function initLanguage() {
        const savedLang = localStorage.getItem('tgsrtc-lang') || 'en';
        document.getElementById('lang-selector').value = savedLang;
        updateUIForLanguage(savedLang);

        document.getElementById('lang-selector').addEventListener('change', (e) => {
            const newLang = e.target.value;
            localStorage.setItem('tgsrtc-lang', newLang);
            updateUIForLanguage(newLang);
        });
    }

    function updateUIForLanguage(lang) {
        const strings = TRANSLATIONS[lang];
        if (!strings) return;

        // Update all elements with data-i18n
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            if (strings[key]) {
                // Special case for elements with spans (like the logo)
                if (key === 'appNameSuffix') {
                    el.textContent = strings['appName'].split(' ')[1] || 'Bus Tracker';
                } else if (key === 'appName') {
                    // Logic to handle "TGSRTC" prefix if needed
                    el.textContent = strings[key];
                } else {
                    el.textContent = strings[key];
                }
            }
        });

        // Update placeholders
        const searchInput = document.getElementById('quick-search-input');
        if (searchInput && strings.searchPlaceholder) {
            searchInput.placeholder = strings.searchPlaceholder;
        }

        const mapSearchInput = document.getElementById('map-search-input');
        if (mapSearchInput && strings.searchPlaceholder) {
            mapSearchInput.placeholder = strings.searchPlaceholder;
        }

        // Update dynamic content headers that might have been rendered
        updateDynamicHeaders(lang);
    }

    function updateDynamicHeaders(lang) {
        // This can be expanded if we have dynamic titles that aren't in the static HTML
    }
    function initTheme() {
        const saved = localStorage.getItem('tgsrtc-theme');
        if (saved === 'dark') document.documentElement.setAttribute('data-theme', 'dark');

        document.getElementById('theme-toggle').addEventListener('click', () => {
            const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
            if (isDark) {
                document.documentElement.removeAttribute('data-theme');
                localStorage.setItem('tgsrtc-theme', 'light');
            } else {
                document.documentElement.setAttribute('data-theme', 'dark');
                localStorage.setItem('tgsrtc-theme', 'dark');
            }
            // Re-render maps with proper tiles
            if (miniMap) updateMapTiles(miniMap);
            if (liveMap) updateMapTiles(liveMap);
        });
    }

    function getMapTileUrl() {
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        return isDark
            ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
            : 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';
    }

    function updateMapTiles(map) {
        map.eachLayer(layer => {
            if (layer instanceof L.TileLayer) map.removeLayer(layer);
        });
        L.tileLayer(getMapTileUrl(), {
            attribution: '&copy; <a href="https://www.openstreetmap.org/">OSM</a> &copy; <a href="https://carto.com/">CARTO</a>',
            maxZoom: 18
        }).addTo(map);
    }

    // ====== NAVIGATION ======
    function initNavigation() {
        document.querySelectorAll('.nav-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const section = btn.dataset.section;
                switchSection(section);
            });
        });

        document.getElementById('expand-map-btn').addEventListener('click', () => switchSection('live-map'));
        document.getElementById('expand-arrivals-btn').addEventListener('click', () => switchSection('arrivals'));
    }

    function switchSection(section) {
        currentSection = section;
        document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
        document.querySelector(`.nav-btn[data-section="${section}"]`).classList.add('active');

        document.querySelectorAll('.content-section').forEach(s => s.classList.remove('active'));
        document.getElementById(`section-${section}`).classList.add('active');

        // Initialize maps when their sections become visible
        if (section === 'live-map' && !liveMapInitialized) {
            setTimeout(() => {
                initLiveMap();
                liveMapInitialized = true;
            }, 100);
        }

        if (section === 'live-map' && liveMap) {
            setTimeout(() => liveMap.invalidateSize(), 150);
        }
    }

    // ====== STATS ANIMATION ======
    function animateStats() {
        animateCounter('active-bus-count', activeBuses.length, 1200);
        animateCounter('total-route-count', ROUTES.length, 1000);
        animatePercent('on-time-percent', 87, 1400);
        animateCounter('passenger-count', 142850, 1600, true);
    }

    function animateCounter(id, target, duration, format = false) {
        const el = document.getElementById(id);
        if (!el) return;
        const start = 0;
        const startTime = performance.now();

        function tick(now) {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = Math.floor(start + (target - start) * eased);
            el.textContent = format ? current.toLocaleString('en-IN') : current;
            if (progress < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
    }

    function animatePercent(id, target, duration) {
        const el = document.getElementById(id);
        if (!el) return;
        const startTime = performance.now();

        function tick(now) {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = Math.floor(target * eased);
            el.textContent = current + '%';
            if (progress < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
    }

    // ====== DASHBOARD ======
    function initDashboard() {
        renderMiniMap();
        renderDashArrivals();
        renderPopularRoutes();
        renderAlerts();
    }

    function renderMiniMap() {
        if (miniMapInitialized) return;
        miniMap = L.map('mini-map', {
            center: HYDERABAD_CENTER,
            zoom: 12,
            zoomControl: false,
            attributionControl: false,
        });

        L.tileLayer(getMapTileUrl(), { maxZoom: 18 }).addTo(miniMap);

        // Add bus markers
        activeBuses.forEach(bus => {
            const marker = createBusMarker(bus);
            marker.addTo(miniMap);
            busMarkers[bus.id] = marker;
        });

        miniMapInitialized = true;
    }

    function createBusMarker(bus) {
        const icon = L.divIcon({
            className: 'bus-marker-icon',
            html: `<div class="bus-marker ${bus.category}">🚌</div>`,
            iconSize: [36, 36],
            iconAnchor: [18, 18],
        });

        const marker = L.marker([bus.lat, bus.lng], { icon });
        marker.bindPopup(`
            <div style="min-width:180px">
                <strong style="font-size:1.05em;">${bus.routeNumber}</strong><br>
                <span style="color:#666;font-size:0.85em;">${bus.routeName}</span><br><br>
                <strong>Speed:</strong> ${bus.speed} km/h<br>
                <strong>Next Stop:</strong> ${bus.nextStop}<br>
                <strong>ETA:</strong> ${bus.etaNextStop} min<br>
                <strong>Occupancy:</strong> ${bus.occupancy}%
            </div>
        `);
        return marker;
    }

    function renderDashArrivals() {
        const container = document.getElementById('dash-arrivals-list');
        const arrivals = generateArrivals('mgbs').slice(0, 6);

        container.innerHTML = arrivals.map(a => {
            let timeClass = 'later';
            if (a.eta <= 5) timeClass = 'soon';
            else if (a.eta <= 15) timeClass = 'moderate';

            return `
                <div class="arrival-mini-item">
                    <span class="arrival-bus-badge ${a.category}">${a.routeNumber}</span>
                    <div class="arrival-info">
                        <div class="arrival-route-name">${a.routeName}</div>
                        <div class="arrival-stop">from MGBS</div>
                    </div>
                    <span class="arrival-time ${timeClass}">${a.eta} min</span>
                </div>
            `;
        }).join('');
    }

    function renderPopularRoutes() {
        const grid = document.getElementById('popular-routes-grid');
        const popular = ROUTES.slice(0, 6);
        grid.innerHTML = popular.map(r => `
            <div class="popular-route-chip" data-route="${r.id}">
                <span class="chip-num">${r.number}</span>
                <span>${r.stops[0] ? BUS_STOPS.find(s => s.id === r.stops[0])?.name.split('(')[0].trim().substring(0, 12) : ''} →</span>
            </div>
        `).join('');

        grid.querySelectorAll('.popular-route-chip').forEach(chip => {
            chip.addEventListener('click', () => {
                switchSection('routes');
                setTimeout(() => showRouteDetail(chip.dataset.route), 200);
            });
        });
    }

    function renderAlerts() {
        const container = document.getElementById('alerts-list');
        container.innerHTML = SERVICE_ALERTS.map(a => `
            <div class="alert-item ${a.type}">
                <span class="alert-icon">${a.type === 'warning' ? '⚠️' : a.type === 'danger' ? '🚫' : 'ℹ️'}</span>
                <div class="alert-text">
                    <strong>${a.title}</strong>
                    ${a.text}
                    <div class="alert-time">${a.time}</div>
                </div>
            </div>
        `).join('');
    }

    // ====== QUICK SEARCH ======
    function initQuickSearch() {
        const input = document.getElementById('quick-search-input');
        const results = document.getElementById('quick-search-results');

        input.addEventListener('input', () => {
            const query = input.value.toLowerCase().trim();
            if (query.length < 2) {
                results.classList.remove('visible');
                return;
            }

            const matched = [];

            // Search routes
            ROUTES.forEach(r => {
                if (r.number.toLowerCase().includes(query) || r.name.toLowerCase().includes(query)) {
                    matched.push({ type: 'route', label: `${r.number} — ${r.name}`, id: r.id, badge: r.number });
                }
            });

            // Search stops
            BUS_STOPS.forEach(s => {
                if (s.name.toLowerCase().includes(query)) {
                    matched.push({ type: 'stop', label: s.name, id: s.id, badge: '🚏' });
                }
            });

            // Search buses
            activeBuses.forEach(b => {
                if (b.id.toLowerCase().includes(query) || b.routeNumber.toLowerCase().includes(query)) {
                    matched.push({ type: 'bus', label: `${b.id} — ${b.routeName}`, id: b.id, badge: b.routeNumber });
                }
            });

            if (matched.length > 0) {
                results.innerHTML = matched.slice(0, 8).map(m => `
                    <div class="search-result-item" data-type="${m.type}" data-id="${m.id}">
                        <span class="search-result-badge">${m.badge}</span>
                        <span>${m.label}</span>
                    </div>
                `).join('');
                results.classList.add('visible');

                results.querySelectorAll('.search-result-item').forEach(item => {
                    item.addEventListener('click', () => {
                        const type = item.dataset.type;
                        const id = item.dataset.id;
                        results.classList.remove('visible');
                        input.value = '';

                        if (type === 'route') {
                            switchSection('routes');
                            setTimeout(() => showRouteDetail(id), 200);
                        } else if (type === 'stop') {
                            switchSection('arrivals');
                            setTimeout(() => {
                                document.getElementById('stop-select').value = id;
                                renderArrivalsBoard(id);
                            }, 200);
                        } else if (type === 'bus') {
                            switchSection('live-map');
                            setTimeout(() => focusBusOnMap(id), 300);
                        }
                    });
                });
            } else {
                results.innerHTML = '<div class="search-result-item"><span>No results found</span></div>';
                results.classList.add('visible');
            }
        });

        document.addEventListener('click', (e) => {
            if (!e.target.closest('.quick-search-box')) results.classList.remove('visible');
        });
    }

    // ====== LIVE MAP ======
    function initMapSection() {
        // Map sidebar search
        document.getElementById('map-search-input').addEventListener('input', (e) => {
            renderMapBusList(e.target.value);
        });

        // Filter chips
        document.querySelectorAll('.filter-chip').forEach(chip => {
            chip.addEventListener('click', () => {
                document.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
                chip.classList.add('active');
                renderMapBusList();
            });
        });

        // Close overlay
        document.getElementById('close-map-overlay').addEventListener('click', () => {
            document.getElementById('map-overlay-info').style.display = 'none';
            selectedBusId = null;
        });

        // Render bus list
        renderMapBusList();
    }

    function initLiveMap() {
        if (liveMap) return;

        liveMap = L.map('live-map-container', {
            center: HYDERABAD_CENTER,
            zoom: 12,
            zoomControl: true,
        });

        L.tileLayer(getMapTileUrl(), {
            attribution: '&copy; <a href="https://www.openstreetmap.org/">OSM</a> &copy; <a href="https://carto.com/">CARTO</a>',
            maxZoom: 18
        }).addTo(liveMap);

        // Add stop markers for city stops
        BUS_STOPS.filter(s => s.zone !== 'intercity').forEach(stop => {
            const icon = L.divIcon({
                className: 'stop-marker-icon',
                html: '<div class="stop-marker"></div>',
                iconSize: [12, 12],
                iconAnchor: [6, 6],
            });
            L.marker([stop.lat, stop.lng], { icon })
                .bindPopup(`<strong>🚏 ${stop.name}</strong>`)
                .addTo(liveMap);
        });

        // Add bus markers
        activeBuses.forEach(bus => {
            const marker = createBusMarker(bus);
            marker.on('click', () => showBusOverlay(bus));
            marker.addTo(liveMap);
            liveBusMarkers[bus.id] = marker;
        });
    }

    function renderMapBusList(search = '') {
        const container = document.getElementById('map-bus-list');
        const activeFilter = document.querySelector('.filter-chip.active')?.dataset.type || 'all';
        const query = search.toLowerCase().trim();

        let filtered = [...activeBuses];
        if (activeFilter !== 'all') {
            filtered = filtered.filter(b => b.category === activeFilter);
        }
        if (query) {
            filtered = filtered.filter(b =>
                b.id.toLowerCase().includes(query) ||
                b.routeNumber.toLowerCase().includes(query) ||
                b.routeName.toLowerCase().includes(query) ||
                b.nextStop.toLowerCase().includes(query)
            );
        }

        container.innerHTML = filtered.map(bus => `
            <div class="map-bus-item ${selectedBusId === bus.id ? 'selected' : ''}" data-bus-id="${bus.id}">
                <span class="bus-item-badge" style="background:${getCategoryColor(bus.category)}">${bus.routeNumber}</span>
                <div class="bus-item-info">
                    <div class="bus-item-route">${bus.routeName}</div>
                    <div class="bus-item-meta">
                        <span class="bus-status-dot ${bus.status}"></span>
                        <span>${bus.status === 'delayed' ? 'Delayed' : 'On Route'}</span>
                        <span>→ ${bus.nextStop.split('(')[0].trim()}</span>
                    </div>
                </div>
                <span class="bus-item-speed">${bus.speed}<small>km/h</small></span>
            </div>
        `).join('');

        container.querySelectorAll('.map-bus-item').forEach(item => {
            item.addEventListener('click', () => {
                const busId = item.dataset.busId;
                const bus = activeBuses.find(b => b.id === busId);
                if (bus) {
                    selectedBusId = busId;
                    if (liveMap) {
                        liveMap.setView([bus.lat, bus.lng], 15, { animate: true });
                        if (liveBusMarkers[busId]) liveBusMarkers[busId].openPopup();
                    }
                    showBusOverlay(bus);
                    renderMapBusList(document.getElementById('map-search-input').value);
                }
            });
        });
    }

    function showBusOverlay(bus) {
        selectedBusId = bus.id;
        const overlay = document.getElementById('map-overlay-info');
        const content = document.getElementById('map-overlay-content');

        content.innerHTML = `
            <div class="overlay-bus-header">
                <span class="overlay-badge" style="background:${getCategoryColor(bus.category)}">${bus.routeNumber}</span>
                <div>
                    <div class="overlay-title">${bus.routeName}</div>
                    <div class="overlay-subtitle">${bus.id} • ${bus.regNumber}</div>
                </div>
            </div>
            <div class="overlay-details">
                <div class="overlay-detail">
                    <span class="overlay-detail-label">Speed</span>
                    <span class="overlay-detail-value">${bus.speed} km/h</span>
                </div>
                <div class="overlay-detail">
                    <span class="overlay-detail-label">Next Stop</span>
                    <span class="overlay-detail-value">${bus.nextStop.split('(')[0].trim()}</span>
                </div>
                <div class="overlay-detail">
                    <span class="overlay-detail-label">ETA</span>
                    <span class="overlay-detail-value">${bus.etaNextStop} min</span>
                </div>
                <div class="overlay-detail">
                    <span class="overlay-detail-label">Occupancy</span>
                    <span class="overlay-detail-value">${bus.occupancy}%</span>
                </div>
                <div class="overlay-detail">
                    <span class="overlay-detail-label">Status</span>
                    <span class="overlay-detail-value" style="color:${bus.status === 'delayed' ? '#F59E0B' : '#22C55E'}">${bus.status === 'delayed' ? 'Delayed' : 'On Time'}</span>
                </div>
                <div class="overlay-detail">
                    <span class="overlay-detail-label">Driver</span>
                    <span class="overlay-detail-value" style="font-size:0.75rem">${bus.driver}</span>
                </div>
            </div>
        `;

        overlay.style.display = 'block';
    }

    function focusBusOnMap(busId) {
        const bus = activeBuses.find(b => b.id === busId);
        if (!bus) return;
        if (!liveMapInitialized) {
            initLiveMap();
            liveMapInitialized = true;
        }
        setTimeout(() => {
            if (liveMap) {
                liveMap.setView([bus.lat, bus.lng], 15, { animate: true });
                if (liveBusMarkers[busId]) liveBusMarkers[busId].openPopup();
            }
            showBusOverlay(bus);
        }, 300);
    }

    // ====== ROUTES ======
    function initRoutesSection() {
        renderRoutesList();

        document.getElementById('routes-search-input').addEventListener('input', () => renderRoutesList());

        document.querySelectorAll('.route-filter-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.route-filter-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                renderRoutesList();
            });
        });

        document.getElementById('route-back-btn').addEventListener('click', () => {
            document.getElementById('route-detail-panel').style.display = 'none';
            document.getElementById('routes-list').style.display = 'grid';
            document.querySelector('.routes-header').style.display = 'block';
            if (routeDetailMap) {
                routeDetailMap.remove();
                routeDetailMap = null;
            }
        });
    }

    function renderRoutesList() {
        const container = document.getElementById('routes-list');
        const searchQuery = document.getElementById('routes-search-input')?.value.toLowerCase().trim() || '';
        const typeFilter = document.querySelector('.route-filter-btn.active')?.dataset.rtype || 'all';

        let filtered = [...ROUTES];
        if (typeFilter !== 'all') filtered = filtered.filter(r => r.type === typeFilter);
        if (searchQuery) {
            filtered = filtered.filter(r =>
                r.number.toLowerCase().includes(searchQuery) ||
                r.name.toLowerCase().includes(searchQuery) ||
                r.stops.some(sId => {
                    const stop = BUS_STOPS.find(s => s.id === sId);
                    return stop && stop.name.toLowerCase().includes(searchQuery);
                })
            );
        }

        container.innerHTML = filtered.map(route => {
            const stopNames = route.stops.map(sId => BUS_STOPS.find(s => s.id === sId)?.name.split('(')[0].trim() || sId);
            const previewStops = stopNames.length > 3
                ? [stopNames[0], '...', stopNames[stopNames.length - 1]]
                : stopNames;

            return `
                <div class="route-card" data-route-id="${route.id}">
                    <div class="route-card-header">
                        <span class="route-number ${route.type}">${route.number}</span>
                        <div class="route-card-title">
                            <h4>${route.name}</h4>
                            <span>${route.type.toUpperCase()} • ${route.category.toUpperCase()}</span>
                        </div>
                    </div>
                    <div class="route-stops-preview">
                        ${previewStops.map((s, i) => `
                            <span class="stop-dot"></span>
                            <span class="stop-name">${s}</span>
                            ${i < previewStops.length - 1 ? '<span class="stop-line"></span>' : ''}
                        `).join('')}
                    </div>
                    <div class="route-card-footer">
                        <div class="route-meta">
                            <span class="route-meta-item">📏 <strong>${route.distance}</strong></span>
                            <span class="route-meta-item">⏱ <strong>${route.duration}</strong></span>
                            <span class="route-meta-item">🔄 <strong>${route.frequency}</strong></span>
                        </div>
                        <span class="route-card-arrow">→</span>
                    </div>
                </div>
            `;
        }).join('');

        container.querySelectorAll('.route-card').forEach(card => {
            card.addEventListener('click', () => showRouteDetail(card.dataset.routeId));
        });
    }

    function showRouteDetail(routeId) {
        const route = ROUTES.find(r => r.id === routeId);
        if (!route) return;

        document.getElementById('routes-list').style.display = 'none';
        document.querySelector('.routes-header').style.display = 'none';
        const panel = document.getElementById('route-detail-panel');
        panel.style.display = 'block';

        const content = document.getElementById('route-detail-content');
        const stops = route.stops.map(sId => BUS_STOPS.find(s => s.id === sId)).filter(Boolean);
        const busesOnRoute = activeBuses.filter(b => b.routeId === routeId);

        content.innerHTML = `
            <div class="route-detail-header">
                <span class="route-number ${route.type}" style="font-size:1.4rem;padding:12px 24px;">${route.number}</span>
                <div class="route-detail-title">
                    <h2>${route.name}</h2>
                    <p>${route.type.toUpperCase()} • ${route.category.toUpperCase()} • ${route.distance}</p>
                </div>
            </div>
            <div class="route-detail-stats">
                <div class="route-detail-stat">
                    <div class="rd-value">${route.distance}</div>
                    <div class="rd-label">Distance</div>
                </div>
                <div class="route-detail-stat">
                    <div class="rd-value">${route.duration}</div>
                    <div class="rd-label">Travel Time</div>
                </div>
                <div class="route-detail-stat">
                    <div class="rd-value">${route.frequency}</div>
                    <div class="rd-label">Frequency</div>
                </div>
                <div class="route-detail-stat">
                    <div class="rd-value">${busesOnRoute.length}</div>
                    <div class="rd-label">Active Buses</div>
                </div>
            </div>
            <h3 style="font-family:var(--font-display);font-size:1.1rem;font-weight:700;margin-bottom:16px;">Route Stops</h3>
            <div class="stops-timeline">
                ${stops.map((stop, i) => `
                    <div class="timeline-stop">
                        <div class="timeline-stop-name">${stop.name}</div>
                        <div class="timeline-stop-time">${i === 0 ? `First: ${route.firstBus} • Last: ${route.lastBus}` : `~${Math.floor((parseInt(route.duration) || 30) / stops.length * (i))} min from start`}</div>
                    </div>
                `).join('')}
            </div>
            <div style="display:flex;gap:16px;flex-wrap:wrap;margin-top:12px;margin-bottom:8px">
                <span style="font-size:0.85rem;color:var(--text-secondary);">💰 Fare: <strong>${route.fare}</strong></span>
                <span style="font-size:0.85rem;color:var(--text-secondary);">🕐 First Bus: <strong>${route.firstBus}</strong></span>
                <span style="font-size:0.85rem;color:var(--text-secondary);">🌙 Last Bus: <strong>${route.lastBus}</strong></span>
            </div>
        `;

        // Render route map
        setTimeout(() => {
            if (routeDetailMap) {
                routeDetailMap.remove();
                routeDetailMap = null;
            }

            routeDetailMap = L.map('route-map-container', {
                center: HYDERABAD_CENTER,
                zoom: 12,
                zoomControl: true,
            });

            L.tileLayer(getMapTileUrl(), {
                attribution: '&copy; OSM &copy; CARTO',
                maxZoom: 18
            }).addTo(routeDetailMap);

            const coords = stops.map(s => [s.lat, s.lng]);

            // Draw route line
            if (coords.length >= 2) {
                const polyline = L.polyline(coords, {
                    color: route.color || '#FF6B35',
                    weight: 4,
                    opacity: 0.8,
                    dashArray: route.type === 'intercity' ? '10, 8' : null,
                }).addTo(routeDetailMap);

                routeDetailMap.fitBounds(polyline.getBounds(), { padding: [40, 40] });
            }

            // Stop markers
            stops.forEach((stop, i) => {
                const isTerminal = i === 0 || i === stops.length - 1;
                const icon = L.divIcon({
                    className: 'stop-marker-icon',
                    html: `<div class="stop-marker" style="width:${isTerminal ? 16 : 10}px;height:${isTerminal ? 16 : 10}px;background:${isTerminal ? '#FF6B35' : '#3B82F6'}"></div>`,
                    iconSize: [isTerminal ? 16 : 10, isTerminal ? 16 : 10],
                    iconAnchor: [isTerminal ? 8 : 5, isTerminal ? 8 : 5],
                });
                L.marker([stop.lat, stop.lng], { icon })
                    .bindPopup(`<strong>${stop.name}</strong><br>Stop ${i + 1} of ${stops.length}`)
                    .addTo(routeDetailMap);
            });

            // Active bus markers on this route
            busesOnRoute.forEach(bus => {
                const bIcon = L.divIcon({
                    className: 'bus-marker-icon',
                    html: `<div class="bus-marker ${bus.category}">🚌</div>`,
                    iconSize: [36, 36],
                    iconAnchor: [18, 18],
                });
                L.marker([bus.lat, bus.lng], { icon: bIcon })
                    .bindPopup(`<strong>${bus.id}</strong><br>Speed: ${bus.speed} km/h<br>Next: ${bus.nextStop}`)
                    .addTo(routeDetailMap);
            });
        }, 200);
    }

    // ====== ARRIVALS ======
    function initArrivalsSection() {
        const select = document.getElementById('stop-select');

        // Populate stops, city stops first
        const cityStops = BUS_STOPS.filter(s => s.zone !== 'intercity').sort((a, b) => a.name.localeCompare(b.name));
        cityStops.forEach(stop => {
            const opt = document.createElement('option');
            opt.value = stop.id;
            opt.textContent = stop.name;
            select.appendChild(opt);
        });

        select.value = 'mgbs';
        renderArrivalsBoard('mgbs');

        select.addEventListener('change', () => {
            renderArrivalsBoard(select.value);
        });
    }

    function renderArrivalsBoard(stopId) {
        const container = document.getElementById('arrivals-board');
        const arrivals = generateArrivals(stopId);

        if (arrivals.length === 0) {
            container.innerHTML = `
                <div style="text-align:center;padding:60px 20px;color:var(--text-tertiary);">
                    <div style="font-size:3rem;margin-bottom:12px;">🚏</div>
                    <h3 style="font-family:var(--font-display);color:var(--text-secondary);margin-bottom:8px;">No upcoming arrivals</h3>
                    <p>No buses are currently scheduled for this stop.</p>
                </div>
            `;
            return;
        }

        container.innerHTML = arrivals.map(a => {
            let etaClass = 'later';
            let etaText = `${a.eta} min`;
            if (a.eta <= 2) { etaClass = 'arriving'; etaText = 'Arriving'; }
            else if (a.eta <= 8) { etaClass = 'soon'; }

            return `
                <div class="arrival-board-item">
                    <span class="ab-bus-num" style="background:${getCategoryColor(a.category)}">${a.routeNumber}</span>
                    <div class="ab-route">
                        <div class="ab-route-name">${a.routeName}</div>
                        <div class="ab-route-type">${a.category} • ${a.type}</div>
                    </div>
                    <span class="ab-eta ${etaClass}">${etaText}</span>
                    <span class="ab-status ${a.status}">
                        <span class="bus-status-dot ${a.status === 'on-time' ? 'running' : a.status === 'delayed' ? 'delayed' : 'stopped'}"></span>
                        ${a.status === 'on-time' ? 'On Time' : a.status === 'delayed' ? `+${a.delay}m` : `+${a.delay}m`}
                    </span>
                    <span class="ab-platform">P${a.platform}</span>
                </div>
            `;
        }).join('');
    }

    // ====== BUS POSITION UPDATES ======
    function updateBusPositions() {
        activeBuses.forEach(bus => {
            // Simulate movement
            const route = ROUTES.find(r => r.id === bus.routeId);
            if (!route) return;

            const stopCoords = route.stops.map(sId => {
                const stop = BUS_STOPS.find(s => s.id === sId);
                return stop ? [stop.lat, stop.lng] : null;
            }).filter(Boolean);

            if (stopCoords.length < 2) return;

            // Advance progress
            bus.progress += (Math.random() * 0.02 + 0.005);
            if (bus.progress >= 1) bus.progress = 0;

            const totalSegments = stopCoords.length - 1;
            const segment = Math.floor(bus.progress * totalSegments);
            const segProgress = (bus.progress * totalSegments) - segment;
            const segIdx = Math.min(segment, totalSegments - 1);

            bus.lat = stopCoords[segIdx][0] + (stopCoords[Math.min(segIdx + 1, totalSegments)][0] - stopCoords[segIdx][0]) * segProgress;
            bus.lng = stopCoords[segIdx][1] + (stopCoords[Math.min(segIdx + 1, totalSegments)][1] - stopCoords[segIdx][1]) * segProgress;

            // Add small jitter
            bus.lat += (Math.random() - 0.5) * 0.001;
            bus.lng += (Math.random() - 0.5) * 0.001;

            // Update speed
            bus.speed = Math.max(5, bus.speed + Math.floor(Math.random() * 7) - 3);
            bus.etaNextStop = Math.max(1, bus.etaNextStop + Math.floor(Math.random() * 3) - 1);

            const nextStopIdx = Math.min(segIdx + 1, route.stops.length - 1);
            const nextStop = BUS_STOPS.find(s => s.id === route.stops[nextStopIdx]);
            if (nextStop) bus.nextStop = nextStop.name;

            // Update markers on mini map
            if (busMarkers[bus.id]) {
                busMarkers[bus.id].setLatLng([bus.lat, bus.lng]);
            }
            // Update markers on live map
            if (liveBusMarkers[bus.id]) {
                liveBusMarkers[bus.id].setLatLng([bus.lat, bus.lng]);
            }
        });

        // Re-render sidebar list if on live map
        if (currentSection === 'live-map') {
            renderMapBusList(document.getElementById('map-search-input')?.value || '');
        }

        // Update overlay if bus selected
        if (selectedBusId && currentSection === 'live-map') {
            const bus = activeBuses.find(b => b.id === selectedBusId);
            if (bus) showBusOverlay(bus);
        }
    }

    // ====== HELPERS ======
    function getCategoryColor(category) {
        switch (category) {
            case 'express': return '#FF6B35';
            case 'ordinary': return '#3B82F6';
            case 'metro': return '#9333EA';
            case 'ac': return '#22C55E';
            default: return '#FF6B35';
        }
    }

    function getCategoryLabel(category) {
        switch (category) {
            case 'express': return 'Express';
            case 'ordinary': return 'Ordinary';
            case 'metro': return 'Metro Luxury';
            case 'ac': return 'AC Deluxe';
            default: return 'Standard';
        }
    }

    // ====== BOOKING SYSTEM ======
    let bookingState = {
        fromStop: null,
        toStop: null,
        date: null,
        passengers: 1,
        selectedDeparture: null,
        selectedSeats: [],
        seatLayout: [],
        isTatkalMode: false,
    };

    function initBookingSection() {
        const fromSelect = document.getElementById('booking-from');
        const toSelect = document.getElementById('booking-to');
        const dateInput = document.getElementById('booking-date');

        // Populate stop dropdowns
        const allStops = [...BUS_STOPS].sort((a, b) => a.name.localeCompare(b.name));
        allStops.forEach(stop => {
            const opt1 = document.createElement('option');
            opt1.value = stop.id;
            opt1.textContent = stop.name;
            fromSelect.appendChild(opt1);

            const opt2 = document.createElement('option');
            opt2.value = stop.id;
            opt2.textContent = stop.name;
            toSelect.appendChild(opt2);
        });

        fromSelect.value = 'mgbs';
        toSelect.value = 'hitec_city';

        // Set min date to today
        const today = new Date();
        const todayStr = today.toISOString().split('T')[0];
        dateInput.min = todayStr;
        dateInput.value = todayStr;

        // Swap button
        document.getElementById('swap-stops-btn').addEventListener('click', () => {
            const temp = fromSelect.value;
            fromSelect.value = toSelect.value;
            toSelect.value = temp;
        });

        // Search button
        document.getElementById('search-buses-btn').addEventListener('click', () => {
            bookingState.fromStop = fromSelect.value;
            bookingState.toStop = toSelect.value;
            bookingState.date = dateInput.value;
            bookingState.passengers = parseInt(document.getElementById('booking-passengers').value);
            searchBuses();
        });

        // Result filters
        document.querySelectorAll('.result-filter').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.result-filter').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                renderBusResults(btn.dataset.btype);
            });
        });

        // Navigation buttons
        document.getElementById('seats-back-btn').addEventListener('click', () => {
            showBookingStep('search');
        });

        document.getElementById('confirm-back-btn').addEventListener('click', () => {
            showBookingStep('seats');
        });

        document.getElementById('proceed-to-payment').addEventListener('click', () => {
            showBookingStep('confirm');
            renderPassengerForms();
            renderPaymentSummary();
        });

        document.getElementById('confirm-booking-btn').addEventListener('click', () => {
            confirmBooking();
        });

        document.getElementById('close-modal-btn').addEventListener('click', () => {
            document.getElementById('booking-success-modal').style.display = 'none';
            resetBooking();
        });

        document.getElementById('modal-backdrop').addEventListener('click', () => {
            document.getElementById('booking-success-modal').style.display = 'none';
            resetBooking();
        });

        document.getElementById('download-ticket-btn').addEventListener('click', () => {
            downloadTicket();
        });
    }

    function showBookingStep(step) {
        document.querySelectorAll('.booking-step').forEach(s => s.classList.remove('active'));
        document.getElementById(`booking-step-${step}`).classList.add('active');
    }

    let cachedDepartures = [];

    function searchBuses() {
        const fromStop = BUS_STOPS.find(s => s.id === bookingState.fromStop);
        const toStop = BUS_STOPS.find(s => s.id === bookingState.toStop);

        if (!fromStop || !toStop) return;
        if (bookingState.fromStop === bookingState.toStop) {
            alert('Please select different origin and destination stops.');
            return;
        }

        // Find matching routes
        const directRoutes = findRoutesBetweenStops(bookingState.fromStop, bookingState.toStop);
        bookingState.isIndirect = false;

        if (directRoutes.length > 0) {
            cachedDepartures = [];
            directRoutes.forEach(r => {
                cachedDepartures.push(...generateDepartures(r, bookingState.date));
            });
        } else {
            // Search for connections
            const connections = findConnectingRoutes(bookingState.fromStop, bookingState.toStop);
            if (connections.length > 0) {
                bookingState.isIndirect = true;
                cachedDepartures = connections;
                alert(`No direct buses found from ${fromStop.name.split('(')[0].trim()} to ${toStop.name.split('(')[0].trim()}. Showing available connections with 1 transfer.`);
            } else {
                // Total fallback: Show any routes from origin
                const fromRoutes = ROUTES.filter(r => r.stops.includes(bookingState.fromStop));
                cachedDepartures = [];
                fromRoutes.forEach(r => {
                    cachedDepartures.push(...generateDepartures(r, bookingState.date).slice(0, 3));
                });
            }
        }

        // Sort by departure time
        cachedDepartures.sort((a, b) => (a.departure || a.leg1.departure).localeCompare(b.departure || b.leg1.departure));

        const resultLabel = bookingState.isIndirect ? 'connections' : 'direct buses';
        document.getElementById('results-title').textContent =
            `${fromStop.name.split('(')[0].trim()} → ${toStop.name.split('(')[0].trim()} · ${cachedDepartures.length} ${resultLabel} found`;
        document.getElementById('bus-results-container').style.display = 'block';

        // Reset filter
        document.querySelectorAll('.result-filter').forEach(b => b.classList.remove('active'));
        document.getElementById('bf-all').classList.add('active');

        renderBusResults('all');
    }

    function findConnectingRoutes(fromId, toId) {
        const connections = [];
        const fromRoutes = ROUTES.filter(r => r.stops.includes(fromId));
        const toRoutes = ROUTES.filter(r => r.stops.includes(toId));

        fromRoutes.forEach(r1 => {
            const fromIdx = r1.stops.indexOf(fromId);
            // Possible transfer points are stops after origin in r1
            for (let i = fromIdx + 1; i < r1.stops.length; i++) {
                const transferId = r1.stops[i];
                // Find if any r2 goes from transferId to toId
                toRoutes.forEach(r2 => {
                    const transferIdx = r2.stops.indexOf(transferId);
                    const destIdx = r2.stops.indexOf(toId);

                    if (transferIdx !== -1 && destIdx !== -1 && transferIdx < destIdx) {
                        // Found a connection! Generate departures for both legs
                        const deps1 = generateDepartures(r1, bookingState.date).slice(0, 5);
                        const deps2 = generateDepartures(r2, bookingState.date);

                        deps1.forEach(d1 => {
                            // Find a d2 that departs after d1 arrives
                            // (Simulating arrival as departure + duration)
                            const d2 = deps2.find(d => {
                                // Simple string comparison for time (works for HH:mm)
                                return d.departure > d1.departure; 
                            });

                            if (d2) {
                                connections.push({
                                    isTransfer: true,
                                    leg1: d1,
                                    leg2: d2,
                                    transferStop: BUS_STOPS.find(s => s.id === transferId).name,
                                    totalFare: d1.fare + d2.fare + 20, // Sum + convenience fee
                                    totalDuration: `~${Math.round((parseInt(d1.duration) || 60) + (parseInt(d2.duration) || 60) + 30)} min`
                                });
                            }
                        });
                    }
                });
            }
        });

        return connections.slice(0, 10); // Limit to top 10 connections
    }

    function renderBusResults(filterType) {
        const container = document.getElementById('bus-results-list');
        let deps = [...cachedDepartures];

        if (filterType !== 'all') {
            deps = deps.filter(d => (d.isTransfer ? d.leg1.category : d.category) === filterType);
        }

        if (deps.length === 0) {
            container.innerHTML = `
                <div style="text-align:center;padding:40px 20px;color:var(--text-tertiary);">
                    <div style="font-size:2.5rem;margin-bottom:12px;">🚌</div>
                    <h3 style="font-family:var(--font-display);color:var(--text-secondary);margin-bottom:8px;">No buses found</h3>
                    <p>Try a different filter or search route.</p>
                </div>
            `;
            return;
        }

        container.innerHTML = deps.map(dep => {
            if (dep.isTransfer) {
                return renderTransferCard(dep);
            }

            const seatsClass = dep.availableSeats > 15 ? 'high' : dep.availableSeats > 5 ? 'medium' : 'low';
            const isTatkal = dep.isTatkal;

            return `
                <div class="bus-result-card ${isTatkal ? 'tatkal-available' : ''}">
                    <div class="br-bus-badge">
                        <span class="br-bus-num" style="background:${getCategoryColor(dep.category)}">${dep.routeNumber}</span>
                        <span class="br-bus-type">${getCategoryLabel(dep.category)}</span>
                    </div>
                    <div class="br-route-info">
                        <h4>${dep.routeName}</h4>
                        <div class="br-route-stops">${dep.distance} · ${dep.duration} · ${dep.amenities.slice(0, 3).join(' · ')}</div>
                    </div>
                    <div class="br-timing">
                        <div class="br-time-value">${dep.departure}</div>
                        <div class="br-time-label">Departure</div>
                    </div>
                    <div class="br-fare">
                        <div class="br-fare-value">₹${dep.fare}</div>
                        <div class="br-fare-label">per seat</div>
                        ${isTatkal ? `<span class="tatkal-fare">⚡ Tatkal: ₹${dep.tatkalFare}</span>` : ''}
                    </div>
                    <div class="br-availability">
                        <span class="br-seats-count ${seatsClass}">${dep.availableSeats}</span>
                        <span class="br-seats-label">seats available</span>
                        <button class="br-book-btn" data-dep-id="${dep.depId}" data-tatkal="false">Select Seats</button>
                    </div>
                </div>
            `;
        }).join('');

        container.querySelectorAll('.br-book-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const depId = btn.dataset.depId;
                const isTatkal = btn.dataset.tatkal === 'true';
                selectDeparture(depId, isTatkal);
            });
        });
    }

    function renderTransferCard(conn) {
        return `
            <div class="bus-result-card transfer-card">
                <div class="transfer-indicator">🔄 Connecting Journey</div>
                <div class="transfer-legs">
                    <div class="leg">
                        <div class="leg-bus">
                            <span class="br-bus-num" style="background:${getCategoryColor(conn.leg1.category)}">${conn.leg1.routeNumber}</span>
                            <strong>${conn.leg1.routeName.split('→')[0]} → ${conn.transferStop.split('(')[0]}</strong>
                        </div>
                        <div class="leg-time">${conn.leg1.departure} Dept.</div>
                    </div>
                    <div class="transfer-point">
                        <div class="tp-line"></div>
                        <div class="tp-label">Change at ${conn.transferStop.split('(')[0]}</div>
                        <div class="tp-line"></div>
                    </div>
                    <div class="leg">
                        <div class="leg-bus">
                            <span class="br-bus-num" style="background:${getCategoryColor(conn.leg2.category)}">${conn.leg2.routeNumber}</span>
                            <strong>${conn.transferStop.split('(')[0]} → ${conn.leg2.routeName.split('→')[1]}</strong>
                        </div>
                        <div class="leg-time">${conn.leg2.departure} Dept.</div>
                    </div>
                </div>
                <div class="br-fare" style="margin-left:auto; text-align:right;">
                    <div class="br-fare-value">₹${conn.totalFare}</div>
                    <div class="br-fare-label">total fare</div>
                    <div class="br-route-stops" style="margin-top:4px;">${conn.totalDuration} total</div>
                </div>
                <div class="br-availability" style="border-left:none; padding-left:15px;">
                    <button class="br-book-btn" onclick="alert('Multi-hop booking is currently available at the counter only. Please book individual legs online.')">View Details</button>
                </div>
            </div>
        `;
    }

    function selectDeparture(depId, isTatkal) {
        const dep = cachedDepartures.find(d => d.depId === depId);
        if (!dep) return;

        bookingState.selectedDeparture = dep;
        bookingState.isTatkalMode = isTatkal;
        bookingState.selectedSeats = [];

        // Generate seat layout
        bookingState.seatLayout = generateSeatLayout(dep.totalSeats, dep.bookedSeats);

        showBookingStep('seats');
        renderSeatBusInfo(dep);
        renderSeatGrid();
        updateBookingSummary();
    }

    function renderSeatBusInfo(dep) {
        const container = document.getElementById('seat-bus-info');
        container.innerHTML = `
            <div class="sbi-header">
                <span class="sbi-badge" style="background:${getCategoryColor(dep.category)}">${dep.routeNumber}</span>
                <div class="sbi-name">${dep.routeName}</div>
            </div>
            <div class="sbi-detail">
                <span class="sbi-detail-label">Type</span>
                <span class="sbi-detail-value">${getCategoryLabel(dep.category)}</span>
            </div>
            <div class="sbi-detail">
                <span class="sbi-detail-label">Departure</span>
                <span class="sbi-detail-value">${dep.departure}</span>
            </div>
            <div class="sbi-detail">
                <span class="sbi-detail-label">Duration</span>
                <span class="sbi-detail-value">${dep.duration}</span>
            </div>
            <div class="sbi-detail">
                <span class="sbi-detail-label">Distance</span>
                <span class="sbi-detail-value">${dep.distance}</span>
            </div>
            <div class="sbi-detail">
                <span class="sbi-detail-label">Fare/Seat</span>
                <span class="sbi-detail-value" style="color:var(--primary);font-weight:700;">₹${bookingState.isTatkalMode ? dep.tatkalFare : dep.fare}</span>
            </div>
            ${bookingState.isTatkalMode ? '<div class="sbi-detail"><span class="sbi-detail-label">Mode</span><span class="sbi-detail-value" style="color:#F59E0B;font-weight:700;">⚡ TATKAL</span></div>' : ''}
            <div class="sbi-detail">
                <span class="sbi-detail-label">Bus Reg.</span>
                <span class="sbi-detail-value">${dep.busReg}</span>
            </div>
            <div style="margin-top:12px;">
                <div style="font-size:0.72rem;color:var(--text-tertiary);font-weight:600;text-transform:uppercase;letter-spacing:0.04em;margin-bottom:6px;">Amenities</div>
                <div style="display:flex;flex-wrap:wrap;gap:4px;">
                    ${dep.amenities.map(a => `<span style="padding:2px 8px;background:var(--bg-tertiary);border-radius:var(--radius-full);font-size:0.7rem;color:var(--text-secondary);">${a}</span>`).join('')}
                </div>
            </div>
        `;
    }

    function renderSeatGrid() {
        const grid = document.getElementById('seat-grid');
        grid.innerHTML = bookingState.seatLayout.map((seat, idx) => {
            if (seat.type === 'gap') {
                return `<div class="seat gap"></div>`;
            }
            const isSelected = bookingState.selectedSeats.includes(seat.seatNum);
            let cls = seat.type;
            if (isSelected) cls = seat.type === 'ladies' ? 'ladies selected' : 'selected';

            return `<button class="seat ${cls}" data-seat-idx="${idx}" data-seat-num="${seat.seatNum}" ${seat.type === 'booked' ? 'disabled' : ''}>${seat.label}</button>`;
        }).join('');

        grid.querySelectorAll('.seat:not(.gap):not(.booked)').forEach(btn => {
            btn.addEventListener('click', () => {
                const seatNum = parseInt(btn.dataset.seatNum);
                toggleSeat(seatNum);
            });
        });
    }

    function toggleSeat(seatNum) {
        const idx = bookingState.selectedSeats.indexOf(seatNum);
        if (idx > -1) {
            bookingState.selectedSeats.splice(idx, 1);
        } else {
            if (bookingState.selectedSeats.length >= bookingState.passengers) {
                // Replace oldest selection
                bookingState.selectedSeats.shift();
            }
            bookingState.selectedSeats.push(seatNum);
        }
        renderSeatGrid();
        updateBookingSummary();
    }

    function updateBookingSummary() {
        const content = document.getElementById('booking-summary-content');
        const dep = bookingState.selectedDeparture;
        if (!dep) return;

        const farePerSeat = bookingState.isTatkalMode ? dep.tatkalFare : dep.fare;
        const seatCount = bookingState.selectedSeats.length;
        const subtotal = farePerSeat * seatCount;
        const gst = Math.round(subtotal * 0.05);
        const total = subtotal + gst;

        content.innerHTML = `
            <div class="summary-row">
                <span class="sr-label">Route</span>
                <span class="sr-value">${dep.routeNumber}</span>
            </div>
            <div class="summary-row">
                <span class="sr-label">Date</span>
                <span class="sr-value">${bookingState.date}</span>
            </div>
            <div class="summary-row">
                <span class="sr-label">Departure</span>
                <span class="sr-value">${dep.departure}</span>
            </div>
            <div class="summary-row">
                <span class="sr-label">Passengers</span>
                <span class="sr-value">${bookingState.passengers}</span>
            </div>
            <div class="summary-row">
                <span class="sr-label">Selected Seats</span>
                <span class="sr-value">${seatCount} / ${bookingState.passengers}</span>
            </div>
            ${seatCount > 0 ? `
                <div class="selected-seats-display">
                    ${bookingState.selectedSeats.map(s => `<span class="selected-seat-tag">Seat ${s}</span>`).join('')}
                </div>
            ` : ''}
            ${bookingState.isTatkalMode ? `
                <div class="summary-row">
                    <span class="sr-label">⚡ Tatkal Mode</span>
                    <span class="sr-value" style="color:#F59E0B;">Active</span>
                </div>
            ` : ''}
            <div class="summary-row">
                <span class="sr-label">Fare/seat</span>
                <span class="sr-value">₹${farePerSeat}</span>
            </div>
            <div class="summary-row">
                <span class="sr-label">Subtotal (${seatCount} seats)</span>
                <span class="sr-value">₹${subtotal}</span>
            </div>
            <div class="summary-row">
                <span class="sr-label">GST (5%)</span>
                <span class="sr-value">₹${gst}</span>
            </div>
            <div class="summary-total">
                <span class="sr-label">Total</span>
                <span class="sr-value">₹${total}</span>
            </div>
        `;

        const proceedBtn = document.getElementById('proceed-to-payment');
        proceedBtn.disabled = seatCount < bookingState.passengers;
        if (seatCount >= bookingState.passengers) {
            proceedBtn.textContent = `Proceed to Book → ₹${total}`;
        } else {
            proceedBtn.textContent = `Select ${bookingState.passengers - seatCount} more seat${bookingState.passengers - seatCount > 1 ? 's' : ''}`;
        }
    }

    function renderPassengerForms() {
        const container = document.getElementById('passenger-forms');
        container.innerHTML = bookingState.selectedSeats.map((seatNum, i) => `
            <div class="pax-form">
                <h4>Passenger ${i + 1} — Seat ${seatNum}</h4>
                <div class="pax-fields">
                    <div class="pax-field">
                        <label for="pax-name-${i}">Full Name</label>
                        <input type="text" id="pax-name-${i}" placeholder="Enter full name" required>
                    </div>
                    <div class="pax-field">
                        <label for="pax-phone-${i}">Phone</label>
                        <input type="tel" id="pax-phone-${i}" placeholder="10-digit number" required>
                    </div>
                    <div class="pax-field">
                        <label for="pax-age-${i}">Age</label>
                        <input type="number" id="pax-age-${i}" placeholder="Age" min="1" max="120" required>
                    </div>
                </div>
            </div>
        `).join('');
    }

    function renderPaymentSummary() {
        const container = document.getElementById('payment-summary');
        const dep = bookingState.selectedDeparture;
        const farePerSeat = bookingState.isTatkalMode ? dep.tatkalFare : dep.fare;
        const seatCount = bookingState.selectedSeats.length;
        const subtotal = farePerSeat * seatCount;
        const gst = Math.round(subtotal * 0.05);
        const convenience = 15;
        const total = subtotal + gst + convenience;

        container.innerHTML = `
            <div class="summary-row">
                <span class="sr-label">${dep.routeNumber} — ${dep.routeName}</span>
                <span class="sr-value"></span>
            </div>
            <div class="summary-row">
                <span class="sr-label">Date & Time</span>
                <span class="sr-value">${bookingState.date} · ${dep.departure}</span>
            </div>
            <div class="summary-row">
                <span class="sr-label">Seats</span>
                <span class="sr-value">${bookingState.selectedSeats.map(s => `#${s}`).join(', ')}</span>
            </div>
            ${bookingState.isTatkalMode ? `
                <div class="summary-row">
                    <span class="sr-label">⚡ Tatkal Booking</span>
                    <span class="sr-value" style="color:#F59E0B;font-weight:700;">Yes</span>
                </div>
            ` : ''}
            <div class="summary-row">
                <span class="sr-label">Base Fare (${seatCount} × ₹${farePerSeat})</span>
                <span class="sr-value">₹${subtotal}</span>
            </div>
            <div class="summary-row">
                <span class="sr-label">GST (5%)</span>
                <span class="sr-value">₹${gst}</span>
            </div>
            <div class="summary-row">
                <span class="sr-label">Convenience Fee</span>
                <span class="sr-value">₹${convenience}</span>
            </div>
            <div class="summary-total">
                <span class="sr-label">Total Payable</span>
                <span class="sr-value">₹${total}</span>
            </div>
        `;
    }

    function confirmBooking() {
        // Validate passenger forms
        for (let i = 0; i < bookingState.selectedSeats.length; i++) {
            const name = document.getElementById(`pax-name-${i}`)?.value?.trim();
            const phone = document.getElementById(`pax-phone-${i}`)?.value?.trim();
            const age = document.getElementById(`pax-age-${i}`)?.value?.trim();
            if (!name || !phone || !age) {
                alert(`Please fill all details for Passenger ${i + 1}.`);
                return;
            }
        }

        const dep = bookingState.selectedDeparture;
        const farePerSeat = bookingState.isTatkalMode ? dep.tatkalFare : dep.fare;
        const seatCount = bookingState.selectedSeats.length;
        const subtotal = farePerSeat * seatCount;
        const gst = Math.round(subtotal * 0.05);
        const total = subtotal + gst + 15;
        const pnr = `TG${Date.now().toString().slice(-8)}`;

        const fromStop = BUS_STOPS.find(s => s.id === bookingState.fromStop);
        const toStop = BUS_STOPS.find(s => s.id === bookingState.toStop);

        // Show success modal
        const modal = document.getElementById('booking-success-modal');
        const ticket = document.getElementById('ticket-details');

        ticket.innerHTML = `
            <div class="td-row">
                <span class="td-label">PNR</span>
                <span class="td-value" style="color:var(--primary);font-family:var(--font-display);font-size:1.1rem;">${pnr}</span>
            </div>
            <div class="td-row">
                <span class="td-label">Route</span>
                <span class="td-value">${dep.routeNumber} — ${dep.routeName}</span>
            </div>
            <div class="td-row">
                <span class="td-label">From</span>
                <span class="td-value">${fromStop ? fromStop.name : ''}</span>
            </div>
            <div class="td-row">
                <span class="td-label">To</span>
                <span class="td-value">${toStop ? toStop.name : ''}</span>
            </div>
            <div class="td-row">
                <span class="td-label">Date</span>
                <span class="td-value">${bookingState.date}</span>
            </div>
            <div class="td-row">
                <span class="td-label">Departure</span>
                <span class="td-value">${dep.departure}</span>
            </div>
            <div class="td-row">
                <span class="td-label">Seats</span>
                <span class="td-value">${bookingState.selectedSeats.map(s => `#${s}`).join(', ')}</span>
            </div>
            <div class="td-row">
                <span class="td-label">Type</span>
                <span class="td-value">${getCategoryLabel(dep.category)}${bookingState.isTatkalMode ? ' (Tatkal)' : ''}</span>
            </div>
            <div class="td-row">
                <span class="td-label">Amount Paid</span>
                <span class="td-value" style="font-weight:800;color:var(--primary);">₹${total}</span>
            </div>
            <div class="td-row">
                <span class="td-label">Cancellation</span>
                <span class="td-value" style="color:var(--success);">Free up to 3 days before</span>
            </div>
        `;

        // Store booking for download
        bookingState.lastPNR = pnr;
        bookingState.lastTotal = total;

        modal.style.display = 'flex';
    }

    function downloadTicket() {
        const dep = bookingState.selectedDeparture;
        if (!dep) return;

        const fromStop = BUS_STOPS.find(s => s.id === bookingState.fromStop);
        const toStop = BUS_STOPS.find(s => s.id === bookingState.toStop);
        const farePerSeat = bookingState.isTatkalMode ? dep.tatkalFare : dep.fare;

        const ticketText = `
═══════════════════════════════════════
       TGSRTC — E-TICKET
═══════════════════════════════════════

  PNR: ${bookingState.lastPNR}

  Route: ${dep.routeNumber} — ${dep.routeName}
  Type: ${getCategoryLabel(dep.category)}${bookingState.isTatkalMode ? ' (TATKAL)' : ''}

  From: ${fromStop ? fromStop.name : ''}
  To:   ${toStop ? toStop.name : ''}

  Date: ${bookingState.date}
  Departure: ${dep.departure}
  Duration: ${dep.duration}

  Seats: ${bookingState.selectedSeats.map(s => `#${s}`).join(', ')}
  Passengers: ${bookingState.passengers}
  Fare/Seat: ₹${farePerSeat}

  Total Paid: ₹${bookingState.lastTotal}

  Bus Reg: ${dep.busReg}

───────────────────────────────────────
  CANCELLATION POLICY:
  ✓ Free cancellation up to 3 days before
  △ 25% charge 1-3 days before
  ✗ 50% charge within 24 hours
  ✗ No refund after departure
───────────────────────────────────────

  Telangana State Road Transport Corp.
  www.tgsrtc.telangana.gov.in
═══════════════════════════════════════
        `;

        const blob = new Blob([ticketText], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `TGSRTC_Ticket_${bookingState.lastPNR}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    function resetBooking() {
        bookingState.selectedDeparture = null;
        bookingState.selectedSeats = [];
        bookingState.seatLayout = [];
        bookingState.isTatkalMode = false;
        showBookingStep('search');
        document.getElementById('bus-results-container').style.display = 'none';
    }

})();
