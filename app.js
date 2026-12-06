/* ============================================================
   FILE: app.js
   UC COMMUTE · Redesigned ultra user-friendly
   ============================================================ */

(function() {
    "use strict";

    // ---------- CHUNK: Sample Route Data ----------
    const SAMPLE_ROUTES = [
        {
            id: "r1", code: "01K", mode: "Traditional Jeepney",
            origin: "Urgello", destination: "Parkmall via Colon / UC Main",
            direction: "toUC",
            path: "Urgello – Colon – Sanciangko – UC Main – Parkmall",
            boarding: "Urgello Terminal (near USC)",
            dropoff: "UC Main Sanciangko Gate",
            regularFare: 15.00, studentFare: 12.00,
            travelTime: "25–35 min", travelMinutes: 30,
            peakNotes: "Heavy 7–9 AM, 5–7 PM",
            lastUpdated: "2024-11-20"
        },
        {
            id: "r2", code: "13C", mode: "Traditional Jeepney",
            origin: "Talamban", destination: "Colon / UC Main",
            direction: "toUC",
            path: "Talamban – Banilad – Jones – Colon – Sanciangko",
            boarding: "Talamban Terminal (near Gaisano)",
            dropoff: "UC Main Sanciangko Gate",
            regularFare: 18.00, studentFare: 14.00,
            travelTime: "35–50 min", travelMinutes: 42,
            peakNotes: "Moderate; longer during rush",
            lastUpdated: "2024-11-18"
        },
        {
            id: "r3", code: "10H", mode: "Modern Jeepney",
            origin: "Bulacao", destination: "SM City via Colon / Sanciangko",
            direction: "toUC",
            path: "Bulacao – Pardo – Cebu South – Colon – Sanciangko",
            boarding: "Bulacao Terminal (near church)",
            dropoff: "Leon Kilat corner Sanciangko (2 min walk to UC)",
            regularFare: 20.00, studentFare: 16.00,
            travelTime: "30–45 min", travelMinutes: 37,
            peakNotes: "Very heavy 6–8 AM",
            lastUpdated: "2024-11-22"
        },
        {
            id: "r4", code: "04L", mode: "Traditional Jeepney",
            origin: "Lahug / IT Park", destination: "Carbon via Jones / UC Main",
            direction: "toUC",
            path: "Lahug – IT Park – Jones – Colon – Sanciangko",
            boarding: "IT Park Terminal (near Ayala)",
            dropoff: "UC Main Sanciangko Gate",
            regularFare: 17.00, studentFare: 13.50,
            travelTime: "30–40 min", travelMinutes: 35,
            peakNotes: "Heavy 5–7 PM",
            lastUpdated: "2024-11-21"
        },
        {
            id: "r5", code: "MyBus / Ceres", mode: "Bus",
            origin: "Talisay / Minglanilla", destination: "South Bus Terminal + transfer to UC Main",
            direction: "toUC",
            path: "Talisay – Minglanilla – South Bus Terminal – walk/jeep to UC Main",
            boarding: "Talisay Terminal / Minglanilla stop",
            dropoff: "South Bus Terminal (transfer to jeep to UC Main)",
            regularFare: 35.00, studentFare: 28.00,
            travelTime: "45–60 min (incl. transfer)", travelMinutes: 52,
            peakNotes: "Bus frequency lower at night",
            lastUpdated: "2024-11-15"
        },
        {
            id: "r6", code: "MC-IT", mode: "Motorcycle",
            origin: "IT Park / Mandaue", destination: "UC Main",
            direction: "toUC",
            path: "IT Park – Mandaue – Jones – Sanciangko",
            boarding: "IT Park habal-habal hub",
            dropoff: "UC Main Sanciangko Gate",
            regularFare: 60.00, studentFare: 50.00,
            travelTime: "15–25 min", travelMinutes: 20,
            peakNotes: "Surge pricing during rush",
            lastUpdated: "2024-11-20"
        },
        {
            id: "r7", code: "01K (return)", mode: "Traditional Jeepney",
            origin: "UC Main / Sanciangko", destination: "Urgello",
            direction: "fromUC",
            path: "Sanciangko – Colon – Urgello",
            boarding: "UC Main Sanciangko Gate",
            dropoff: "Urgello Terminal",
            regularFare: 15.00, studentFare: 12.00,
            travelTime: "20–30 min", travelMinutes: 25,
            peakNotes: "Heavy 5–7 PM",
            lastUpdated: "2024-11-20"
        },
        {
            id: "r8", code: "13C (return)", mode: "Modern Jeepney",
            origin: "UC Main / Sanciangko", destination: "Talamban",
            direction: "fromUC",
            path: "Sanciangko – Colon – Jones – Banilad – Talamban",
            boarding: "UC Main Sanciangko Gate",
            dropoff: "Talamban Terminal",
            regularFare: 18.00, studentFare: 14.00,
            travelTime: "35–50 min", travelMinutes: 42,
            peakNotes: "Moderate",
            lastUpdated: "2024-11-18"
        }
    ];

    // ---------- CHUNK: State ----------
    let routes = [];
    let favorites = JSON.parse(localStorage.getItem("uc_favorites") || "[]");
    let selectedForCompare = [];
    let feedbacks = JSON.parse(localStorage.getItem("uc_feedbacks") || "[]");
    let currentFilters = {
        search: "",
        direction: "all",
        area: null,
        mode: "all"
    };
    let pendingReportRouteId = null;

    // ---------- CHUNK: DOM References ----------
    const $ = (id) => document.getElementById(id);
    const commuterView = $("commuterView");
    const adminView = $("adminView");
    const routesContainer = $("routesContainer");
    const emptyState = $("emptyState");
    const searchInput = $("searchInput");
    const searchClearBtn = $("searchClearBtn");
    const modeFilter = $("modeFilter");
    const resetFiltersBtn = $("resetFiltersBtn");
    const routeCounter = $("routeCounter");
    const favCountSpan = $("favCount");
    const favoritesBadge = $("favoritesBadge");
    const tipBanner = $("tipBanner");
    const tipDismissBtn = $("tipDismissBtn");
    const compareDock = $("compareDock");
    const dockChips = $("dockChips");
    const compareNowBtn = $("compareNowBtn");
    const comparisonModal = $("comparisonModal");
    const comparisonBody = $("comparisonBody");
    const closeComparisonBtn = $("closeComparisonBtn");
    const routeDetailModal = $("routeDetailModal");
    const routeDetailTitle = $("routeDetailTitle");
    const routeDetailBody = $("routeDetailBody");
    const closeRouteDetailBtn = $("closeRouteDetailBtn");
    const reportThisRouteBtn = $("reportThisRouteBtn");
    const feedbackModal = $("feedbackModal");
    const feedbackText = $("feedbackText");
    const cancelFeedbackBtn = $("cancelFeedbackBtn");
    const cancelFeedbackBtn2 = $("cancelFeedbackBtn2");
    const submitFeedbackBtn = $("submitFeedbackBtn");
    const routeForm = $("routeForm");
    const editRouteId = $("editRouteId");
    const formTitle = $("formTitle");
    const adminRouteList = $("adminRouteList");
    const adminReportsList = $("adminReportsList");
    const cancelEditBtn = $("cancelEditBtn");
    const resetDataBtn = $("resetDataBtn");
    const themeToggle = $("themeToggle");
    const toastContainer = $("toastContainer");
    const emptyResetBtn = $("emptyResetBtn");

    // ---------- CHUNK: Theme ----------
    function applyTheme(theme) {
        if (theme === "dark") {
            document.documentElement.setAttribute("data-theme", "dark");
            themeToggle.querySelector(".theme-icon").textContent = "☀️";
            themeToggle.querySelector(".theme-label").textContent = "Light";
            themeToggle.setAttribute("aria-label", "Switch to light mode");
        } else {
            document.documentElement.removeAttribute("data-theme");
            themeToggle.querySelector(".theme-icon").textContent = "🌙";
            themeToggle.querySelector(".theme-label").textContent = "Dark";
            themeToggle.setAttribute("aria-label", "Switch to dark mode");
        }
        localStorage.setItem("uc_theme", theme);
    }
    function initTheme() {
        const saved = localStorage.getItem("uc_theme");
        const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
        applyTheme(saved || (prefersDark ? "dark" : "light"));
    }
    themeToggle.addEventListener("click", () => {
        const cur = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
        applyTheme(cur === "dark" ? "light" : "dark");
    });

    // ---------- CHUNK: Toasts ----------
    function showToast(message, type) {
        type = type || "info";
        const toast = document.createElement("div");
        toast.className = "toast " + type;
        const icons = { success: "✅", error: "⚠️", info: "ℹ️" };
        toast.innerHTML = `
            <span class="toast-icon">${icons[type] || icons.info}</span>
            <div class="toast-body">${message}</div>
            <button class="toast-close" aria-label="Dismiss">×</button>
        `;
        toastContainer.appendChild(toast);
        const closeBtn = toast.querySelector(".toast-close");
        const dismiss = () => {
            toast.classList.add("leaving");
            setTimeout(() => toast.remove(), 250);
        };
        closeBtn.addEventListener("click", dismiss);
        setTimeout(dismiss, 4000);
    }

    // ---------- CHUNK: LocalStorage ----------
    function loadRoutesFromStorage() {
        const stored = localStorage.getItem("uc_routes");
        if (stored) {
            try {
                routes = JSON.parse(stored);
                if (!Array.isArray(routes) || routes.length === 0) throw new Error();
            } catch (e) {
                routes = JSON.parse(JSON.stringify(SAMPLE_ROUTES));
                localStorage.setItem("uc_routes", JSON.stringify(routes));
            }
        } else {
            routes = JSON.parse(JSON.stringify(SAMPLE_ROUTES));
            localStorage.setItem("uc_routes", JSON.stringify(routes));
        }
    }
    function saveRoutesToStorage() {
        localStorage.setItem("uc_routes", JSON.stringify(routes));
    }
    function saveFavorites() {
        localStorage.setItem("uc_favorites", JSON.stringify(favorites));
    }
    function saveFeedbacks() {
        localStorage.setItem("uc_feedbacks", JSON.stringify(feedbacks));
    }

    // ---------- CHUNK: Helpers ----------
    function getModeClass(mode) {
        if (mode.includes("Traditional")) return "jeepney";
        if (mode.includes("Modern")) return "modern";
        if (mode.includes("Bus")) return "bus";
        if (mode.includes("Motorcycle")) return "motorcycle";
        return "";
    }
    function escapeHtml(str) {
        return String(str).replace(/[&<>"']/g, function(m) {
            return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m];
        });
    }
    function formatPeso(n) {
        return "₱" + Number(n).toFixed(2);
    }

    // ---------- CHUNK: Filtering + Rendering ----------
    function getFilteredRoutes() {
        const q = currentFilters.search.trim().toLowerCase();
        return routes.filter(r => {
            if (currentFilters.direction !== "all" && r.direction !== currentFilters.direction) return false;
            if (currentFilters.area && r.origin !== currentFilters.area) return false;
            if (currentFilters.mode !== "all" && r.mode !== currentFilters.mode) return false;
            if (q) {
                const haystack = [
                    r.code, r.mode, r.origin, r.destination, r.path,
                    r.boarding, r.dropoff, r.peakNotes
                ].join(" ").toLowerCase();
                if (!haystack.includes(q)) return false;
            }
            return true;
        });
    }

    function updateRouteCounter(count) {
        routeCounter.textContent = "Showing " + count + (count === 1 ? " route" : " routes");
    }

    function renderCommuterRoutes() {
        const filtered = getFilteredRoutes();
        updateRouteCounter(filtered.length);

        if (filtered.length === 0) {
            routesContainer.innerHTML = "";
            emptyState.classList.remove("hidden");
            return;
        }
        emptyState.classList.add("hidden");

        routesContainer.innerHTML = filtered.map(route => {
            const isSelected = selectedForCompare.includes(route.id);
            const isFav = favorites.includes(route.id);
            const modeClass = getModeClass(route.mode);
            return `
                <div class="route-card ${isSelected ? 'selected' : ''}" data-route-id="${route.id}">
                    <div class="card-header">
                        <span class="route-code">${escapeHtml(route.code)}</span>
                        <span class="mode-badge ${modeClass}">${escapeHtml(route.mode)}</span>
                    </div>

                    <!-- CHUNK: Route visual line -->
                    <div class="route-visual">
                        <div class="route-visual-row">
                            <div class="route-visual-marker hollow"></div>
                            <div class="route-visual-line"></div>
                            <div class="route-visual-text">
                                <div class="route-visual-label">Board at</div>
                                <div class="route-visual-place">${escapeHtml(route.boarding)}</div>
                                <div class="route-visual-streets">${escapeHtml(route.origin)}</div>
                            </div>
                        </div>
                        <div class="route-visual-row">
                            <div class="route-visual-marker pin"></div>
                            <div class="route-visual-text">
                                <div class="route-visual-label">Drop off at</div>
                                <div class="route-visual-place">${escapeHtml(route.dropoff)}</div>
                                <div class="route-visual-streets">${escapeHtml(route.destination)}</div>
                            </div>
                        </div>
                    </div>

                    <!-- CHUNK: Fare block with student emphasis -->
                    <div class="fare-block">
                        <div class="fare-student">
                            <span class="fare-student-amount">${formatPeso(route.studentFare)}</span>
                            <span class="fare-student-label">Student fare</span>
                        </div>
                        <span class="student-badge">Student Discount</span>
                        <div class="fare-regular">
                            Regular
                            <strong>${formatPeso(route.regularFare)}</strong>
                        </div>
                    </div>

                    <div class="time-note">
                        <span>⏱️ ${escapeHtml(route.travelTime)}</span>
                        <span>📅 ${escapeHtml(route.lastUpdated)}</span>
                    </div>

                    <div class="card-actions">
                        <button class="view-btn" data-view-id="${route.id}">View Full Route</button>
                        <button class="fav-btn ${isFav ? 'active' : ''}" data-fav-id="${route.id}" aria-label="${isFav ? 'Remove from favorites' : 'Add to favorites'}">${isFav ? '★ Saved' : '☆ Save'}</button>
                        <button class="compare-toggle ${isSelected ? 'selected' : ''}" data-compare-id="${route.id}">${isSelected ? '✓ Selected' : '+ Compare'}</button>
                    </div>
                </div>
            `;
        }).join("");

        attachCardListeners();
    }

    function attachCardListeners() {
        document.querySelectorAll(".fav-btn").forEach(btn => {
            btn.addEventListener("click", (e) => {
                e.stopPropagation();
                toggleFavorite(btn.dataset.favId);
            });
        });
        document.querySelectorAll(".compare-toggle").forEach(btn => {
            btn.addEventListener("click", (e) => {
                e.stopPropagation();
                toggleCompare(btn.dataset.compareId);
            });
        });
        document.querySelectorAll(".view-btn").forEach(btn => {
            btn.addEventListener("click", (e) => {
                e.stopPropagation();
                openRouteDetail(btn.dataset.viewId);
            });
        });
    }

    // ---------- CHUNK: Favorites ----------
    function toggleFavorite(id) {
        const idx = favorites.indexOf(id);
        const route = routes.find(r => r.id === id);
        if (idx === -1) {
            favorites.push(id);
            showToast(`Saved ${route.code} to your favorites`, "success");
        } else {
            favorites.splice(idx, 1);
            showToast(`Removed ${route.code} from favorites`, "info");
        }
        saveFavorites();
        updateFavCount();
        renderCommuterRoutes();
    }
    function updateFavCount() {
        favCountSpan.textContent = favorites.length;
    }

    // ---------- CHUNK: Comparison Selection ----------
    function toggleCompare(id) {
        const idx = selectedForCompare.indexOf(id);
        const route = routes.find(r => r.id === id);
        if (idx === -1) {
            if (selectedForCompare.length >= 3) {
                showToast("You can compare up to 3 routes. Remove one first.", "error");
                return;
            }
            selectedForCompare.push(id);
            showToast(`Added ${route.code} to comparison`, "success");
        } else {
            selectedForCompare.splice(idx, 1);
            showToast(`Removed ${route.code} from comparison`, "info");
        }
        renderCommuterRoutes();
        renderCompareDock();
    }

    function renderCompareDock() {
        if (selectedForCompare.length === 0) {
            compareDock.classList.remove("visible");
            setTimeout(() => compareDock.classList.add("hidden"), 300);
            return;
        }
        compareDock.classList.remove("hidden");
        // Force reflow then add visible
        void compareDock.offsetWidth;
        compareDock.classList.add("visible");

        dockChips.innerHTML = selectedForCompare.map(id => {
            const r = routes.find(x => x.id === id);
            if (!r) return "";
            return `
                <span class="dock-chip">
                    ${escapeHtml(r.code)}
                    <button class="dock-chip-remove" data-remove-id="${r.id}" aria-label="Remove ${escapeHtml(r.code)}">×</button>
                </span>
            `;
        }).join("");

        dockChips.querySelectorAll(".dock-chip-remove").forEach(btn => {
            btn.addEventListener("click", () => {
                const id = btn.dataset.removeId;
                selectedForCompare = selectedForCompare.filter(x => x !== id);
                renderCommuterRoutes();
                renderCompareDock();
            });
        });

        compareNowBtn.disabled = selectedForCompare.length < 2;
    }

    // ---------- CHUNK: Comparison Modal ----------
    compareNowBtn.addEventListener("click", () => {
        if (selectedForCompare.length < 2) return;
        openComparisonModal();
    });

    function openComparisonModal() {
        const selectedRoutes = selectedForCompare
            .map(id => routes.find(r => r.id === id))
            .filter(Boolean);

        if (selectedRoutes.length < 2) {
            showToast("Select at least 2 routes to compare.", "error");
            return;
        }

        // Compute bests
        const cheapestId = selectedRoutes.reduce((best, r) =>
            r.studentFare < best.studentFare ? r : best
        ).id;
        const fastestId = selectedRoutes.reduce((best, r) =>
            (r.travelMinutes || Infinity) < (best.travelMinutes || Infinity) ? r : best
        ).id;

        comparisonBody.innerHTML = selectedRoutes.map(r => {
            const cheapestBadge = r.id === cheapestId
                ? `<span class="badge-best cheapest">💰 Cheapest</span>` : "";
            const fastestBadge = r.id === fastestId
                ? `<span class="badge-best fastest">⚡ Fastest</span>` : "";
            return `
                <tr>
                    <td class="highlight-cell">
                        <strong>${escapeHtml(r.code)}</strong><br>
                        <span style="font-size:0.75rem; color: var(--text-muted);">${escapeHtml(r.origin)} → ${escapeHtml(r.destination)}</span>
                    </td>
                    <td>${escapeHtml(r.mode)}</td>
                    <td class="highlight-cell">
                        ${formatPeso(r.regularFare)}<br>
                        ${cheapestBadge}
                    </td>
                    <td class="highlight-cell">
                        ${formatPeso(r.studentFare)}<br>
                        ${cheapestBadge}
                    </td>
                    <td class="highlight-cell">
                        ${escapeHtml(r.travelTime)}<br>
                        ${fastestBadge}
                    </td>
                    <td>
                        <div style="font-size:0.8rem;">
                            <strong>Board:</strong> ${escapeHtml(r.boarding)}<br>
                            <strong>Drop:</strong> ${escapeHtml(r.dropoff)}
                        </div>
                    </td>
                </tr>
            `;
        }).join("");

        comparisonModal.classList.remove("hidden");
    }

    closeComparisonBtn.addEventListener("click", () => {
        comparisonModal.classList.add("hidden");
    });
    comparisonModal.addEventListener("click", (e) => {
        if (e.target === comparisonModal) comparisonModal.classList.add("hidden");
    });

    // ---------- CHUNK: Route Detail Modal ----------
    function openRouteDetail(id) {
        const route = routes.find(r => r.id === id);
        if (!route) return;

        routeDetailTitle.textContent = `${route.code} · ${route.mode}`;
        const isFav = favorites.includes(id);
        routeDetailBody.innerHTML = `
            <div class="detail-section">
                <h4>Route path</h4>
                <div class="detail-path">${escapeHtml(route.path || "Not specified")}</div>
            </div>
            <div class="detail-section">
                <h4>Direction</h4>
                <p>${route.direction === "toUC" ? "Going to UC Main" : "Leaving UC Main"}</p>
            </div>
            <div class="detail-section">
                <h4>Boarding point</h4>
                <p>📍 ${escapeHtml(route.boarding)}</p>
            </div>
            <div class="detail-section">
                <h4>Drop-off point</h4>
                <p>🏁 ${escapeHtml(route.dropoff)}</p>
            </div>
            <div class="detail-section">
                <h4>Fares</h4>
                <div class="detail-fares">
                    <div class="detail-fare-pill">
                        <div class="amt">${formatPeso(route.studentFare)}</div>
                        <div class="lbl">Student</div>
                    </div>
                    <div class="detail-fare-pill">
                        <div class="amt">${formatPeso(route.regularFare)}</div>
                        <div class="lbl">Regular</div>
                    </div>
                </div>
            </div>
            <div class="detail-section">
                <h4>Travel time</h4>
                <p>⏱️ ${escapeHtml(route.travelTime)}</p>
            </div>
            ${route.peakNotes ? `
            <div class="detail-section">
                <h4>Peak hour notes</h4>
                <div class="detail-warning">
                    <span>⚠️</span>
                    <span>${escapeHtml(route.peakNotes)}</span>
                </div>
            </div>` : ""}
            <div class="detail-section">
                <h4>Last updated</h4>
                <p style="font-size:0.82rem; color: var(--text-muted);">${escapeHtml(route.lastUpdated)}</p>
            </div>
        `;

        pendingReportRouteId = id;
        reportThisRouteBtn.textContent = isFav
            ? "⚠️ Report Issue on This Route (Saved)"
            : "⚠️ Report Issue on This Route";

        routeDetailModal.classList.remove("hidden");
    }

    closeRouteDetailBtn.addEventListener("click", () => {
        routeDetailModal.classList.add("hidden");
        pendingReportRouteId = null;
    });
    routeDetailModal.addEventListener("click", (e) => {
        if (e.target === routeDetailModal) {
            routeDetailModal.classList.add("hidden");
            pendingReportRouteId = null;
        }
    });

    reportThisRouteBtn.addEventListener("click", () => {
        routeDetailModal.classList.add("hidden");
        openFeedbackModal(pendingReportRouteId);
    });

    // ---------- CHUNK: Feedback Modal ----------
    function openFeedbackModal(routeId) {
        pendingReportRouteId = routeId || null;
        let prefix = "";
        if (routeId) {
            const r = routes.find(x => x.id === routeId);
            if (r) prefix = `[${r.code}] `;
        }
        feedbackText.value = prefix;
        feedbackModal.classList.remove("hidden");
        feedbackText.focus();
        // place cursor at end
        feedbackText.setSelectionRange(feedbackText.value.length, feedbackText.value.length);
    }

    function closeFeedbackModal() {
        feedbackModal.classList.add("hidden");
        feedbackText.value = "";
        pendingReportRouteId = null;
    }

    cancelFeedbackBtn.addEventListener("click", closeFeedbackModal);
    cancelFeedbackBtn2.addEventListener("click", closeFeedbackModal);
    feedbackModal.addEventListener("click", (e) => {
        if (e.target === feedbackModal) closeFeedbackModal();
    });

    submitFeedbackBtn.addEventListener("click", () => {
        const text = feedbackText.value.trim();
        if (!text) {
            showToast("Please describe the issue before submitting.", "error");
            return;
        }
        feedbacks.push({
            id: Date.now(),
            text: text,
            routeId: pendingReportRouteId,
            date: new Date().toISOString(),
            resolved: false
        });
        saveFeedbacks();
        closeFeedbackModal();
        showToast("Report submitted. Salamat sa feedback! 💙", "success");
        renderAdminReports();
    });

    // ---------- CHUNK: Filter Events ----------
    searchInput.addEventListener("input", () => {
        currentFilters.search = searchInput.value;
        searchClearBtn.classList.toggle("hidden", !searchInput.value);
        renderCommuterRoutes();
    });
    searchClearBtn.addEventListener("click", () => {
        searchInput.value = "";
        currentFilters.search = "";
        searchClearBtn.classList.add("hidden");
        renderCommuterRoutes();
        searchInput.focus();
    });

    document.querySelectorAll(".dir-pill").forEach(pill => {
        pill.addEventListener("click", () => {
            document.querySelectorAll(".dir-pill").forEach(p => {
                p.classList.remove("active");
                p.setAttribute("aria-pressed", "false");
            });
            pill.classList.add("active");
            pill.setAttribute("aria-pressed", "true");
            currentFilters.direction = pill.dataset.dir;
            renderCommuterRoutes();
        });
    });

    document.querySelectorAll(".area-chip").forEach(chip => {
        chip.addEventListener("click", () => {
            const area = chip.dataset.area;
            if (currentFilters.area === area) {
                currentFilters.area = null;
                chip.classList.remove("active");
            } else {
                document.querySelectorAll(".area-chip").forEach(c => c.classList.remove("active"));
                chip.classList.add("active");
                currentFilters.area = area;
            }
            renderCommuterRoutes();
        });
    });

    modeFilter.addEventListener("change", () => {
        currentFilters.mode = modeFilter.value;
        renderCommuterRoutes();
    });

    function resetAllFilters() {
        currentFilters = { search: "", direction: "all", area: null, mode: "all" };
        searchInput.value = "";
        searchClearBtn.classList.add("hidden");
        modeFilter.value = "all";
        document.querySelectorAll(".dir-pill").forEach(p => {
            p.classList.remove("active");
            p.setAttribute("aria-pressed", "false");
            if (p.dataset.dir === "all") {
                p.classList.add("active");
                p.setAttribute("aria-pressed", "true");
            }
        });
        document.querySelectorAll(".area-chip").forEach(c => c.classList.remove("active"));
        renderCommuterRoutes();
        showToast("Filters reset", "info");
    }
    resetFiltersBtn.addEventListener("click", resetAllFilters);
    emptyResetBtn.addEventListener("click", resetAllFilters);

    // ---------- CHUNK: Tip Banner ----------
    if (localStorage.getItem("uc_tip_dismissed") === "1") {
        tipBanner.classList.add("hidden");
    }
    tipDismissBtn.addEventListener("click", () => {
        tipBanner.classList.add("hidden");
        localStorage.setItem("uc_tip_dismissed", "1");
    });

    // ---------- CHUNK: Favorites Badge ----------
    favoritesBadge.addEventListener("click", () => {
        if (favorites.length === 0) {
            showToast("You haven't saved any routes yet. Tap ☆ Save on a route card.", "info");
            return;
        }
        // Toggle behavior: if already filtering favorites, clear
        if (currentFilters.search === "__favorites__") {
            resetAllFilters();
            showToast("Showing all routes", "info");
            return;
        }
        // Show only favorites
        currentFilters = { search: "__favorites__", direction: "all", area: null, mode: "all" };
        searchInput.value = "";
        searchClearBtn.classList.add("hidden");
        modeFilter.value = "all";
        document.querySelectorAll(".dir-pill").forEach(p => {
            p.classList.remove("active");
            p.setAttribute("aria-pressed", "false");
            if (p.dataset.dir === "all") {
                p.classList.add("active");
                p.setAttribute("aria-pressed", "true");
            }
        });
        document.querySelectorAll(".area-chip").forEach(c => c.classList.remove("active"));
        // Custom render
        renderFavoritesOnly();
        showToast(`Showing ${favorites.length} saved route${favorites.length === 1 ? '' : 's'}`, "success");
    });

    function renderFavoritesOnly() {
        const favRoutes = routes.filter(r => favorites.includes(r.id));
        updateRouteCounter(favRoutes.length);
        if (favRoutes.length === 0) {
            routesContainer.innerHTML = "";
            emptyState.classList.remove("hidden");
            return;
        }
        emptyState.classList.add("hidden");
        // Reuse the same rendering by temporarily overriding getFilteredRoutes for this pass
        const original = getFilteredRoutes;
        // Simpler: just render directly
        routesContainer.innerHTML = favRoutes.map(route => renderRouteCardHTML(route)).join("");
        attachCardListeners();
    }

    function renderRouteCardHTML(route) {
        const isSelected = selectedForCompare.includes(route.id);
        const isFav = favorites.includes(route.id);
        const modeClass = getModeClass(route.mode);
        return `
            <div class="route-card ${isSelected ? 'selected' : ''}" data-route-id="${route.id}">
                <div class="card-header">
                    <span class="route-code">${escapeHtml(route.code)}</span>
                    <span class="mode-badge ${modeClass}">${escapeHtml(route.mode)}</span>
                </div>
                <div class="route-visual">
                    <div class="route-visual-row">
                        <div class="route-visual-marker hollow"></div>
                        <div class="route-visual-line"></div>
                        <div class="route-visual-text">
                            <div class="route-visual-label">Board at</div>
                            <div class="route-visual-place">${escapeHtml(route.boarding)}</div>
                            <div class="route-visual-streets">${escapeHtml(route.origin)}</div>
                        </div>
                    </div>
                    <div class="route-visual-row">
                        <div class="route-visual-marker pin"></div>
                        <div class="route-visual-text">
                            <div class="route-visual-label">Drop off at</div>
                            <div class="route-visual-place">${escapeHtml(route.dropoff)}</div>
                            <div class="route-visual-streets">${escapeHtml(route.destination)}</div>
                        </div>
                    </div>
                </div>
                <div class="fare-block">
                    <div class="fare-student">
                        <span class="fare-student-amount">${formatPeso(route.studentFare)}</span>
                        <span class="fare-student-label">Student fare</span>
                    </div>
                    <span class="student-badge">Student Discount</span>
                    <div class="fare-regular">
                        Regular
                        <strong>${formatPeso(route.regularFare)}</strong>
                    </div>
                </div>
                <div class="time-note">
                    <span>⏱️ ${escapeHtml(route.travelTime)}</span>
                    <span>📅 ${escapeHtml(route.lastUpdated)}</span>
                </div>
                <div class="card-actions">
                    <button class="view-btn" data-view-id="${route.id}">View Full Route</button>
                    <button class="fav-btn ${isFav ? 'active' : ''}" data-fav-id="${route.id}">${isFav ? '★ Saved' : '☆ Save'}</button>
                    <button class="compare-toggle ${isSelected ? 'selected' : ''}" data-compare-id="${route.id}">${isSelected ? '✓ Selected' : '+ Compare'}</button>
                </div>
            </div>
        `;
    }

    // ---------- CHUNK: Role Switcher ----------
    document.querySelectorAll(".role-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            document.querySelectorAll(".role-btn").forEach(b => {
                b.classList.remove("active");
                b.setAttribute("aria-pressed", "false");
            });
            btn.classList.add("active");
            btn.setAttribute("aria-pressed", "true");

            if (btn.dataset.role === "commuter") {
                commuterView.classList.remove("hidden");
                adminView.classList.add("hidden");
                document.querySelector(".hero-banner").classList.remove("hidden");
                renderCommuterRoutes();
            } else {
                commuterView.classList.add("hidden");
                adminView.classList.remove("hidden");
                document.querySelector(".hero-banner").classList.add("hidden");
                compareDock.classList.add("hidden");
                compareDock.classList.remove("visible");
                renderAdminList();
                renderAdminReports();
                resetForm();
            }
        });
    });

    // ---------- CHUNK: Admin Render ----------
    function renderAdminList() {
        adminRouteList.innerHTML = routes.map(route => `
            <div class="route-list-item">
                <div class="info">
                    <strong>${escapeHtml(route.code)}</strong> · ${escapeHtml(route.mode)}<br>
                    <span style="font-size:0.8rem;">${escapeHtml(route.origin)} → ${escapeHtml(route.destination)}</span><br>
                    <span style="font-size:0.75rem;">${formatPeso(route.regularFare)} (reg) / ${formatPeso(route.studentFare)} (student)</span>
                </div>
                <div class="actions">
                    <button class="icon-btn edit-btn" data-id="${route.id}">Edit</button>
                    <button class="icon-btn danger delete-btn" data-id="${route.id}">Delete</button>
                </div>
            </div>
        `).join("");

        document.querySelectorAll(".edit-btn").forEach(btn => {
            btn.addEventListener("click", () => editRoute(btn.dataset.id));
        });
        document.querySelectorAll(".delete-btn").forEach(btn => {
            btn.addEventListener("click", () => deleteRoute(btn.dataset.id));
        });
    }

    function renderAdminReports() {
        if (feedbacks.length === 0) {
            adminReportsList.innerHTML = `<div class="report-empty">No reports yet. Feedback from commuters will appear here.</div>`;
            return;
        }
        // Newest first
        const sorted = [...feedbacks].sort((a, b) => b.id - a.id);
        adminReportsList.innerHTML = sorted.map(fb => {
            const date = new Date(fb.date).toLocaleString();
            return `
                <div class="report-item ${fb.resolved ? 'resolved' : ''}">
                    <div class="report-body">
                        <div class="report-text">${escapeHtml(fb.text)}</div>
                        <div class="report-date">${date} · ${fb.routeId ? 'Route: ' + escapeHtml((routes.find(r => r.id === fb.routeId) || {}).code || 'N/A') : 'General'}</div>
                    </div>
                    <div class="report-actions">
                        <button class="icon-btn ${fb.resolved ? '' : 'danger'}" data-report-id="${fb.id}">
                            ${fb.resolved ? '✓ Resolved' : 'Mark Resolved'}
                        </button>
                    </div>
                </div>
            `;
        }).join("");

        adminReportsList.querySelectorAll("[data-report-id]").forEach(btn => {
            btn.addEventListener("click", () => {
                const id = Number(btn.dataset.reportId);
                const fb = feedbacks.find(f => f.id === id);
                if (!fb) return;
                fb.resolved = !fb.resolved;
                saveFeedbacks();
                renderAdminReports();
                showToast(fb.resolved ? "Report marked as resolved" : "Report reopened", fb.resolved ? "success" : "info");
            });
        });
    }

    function editRoute(id) {
        const route = routes.find(r => r.id === id);
        if (!route) return;
        editRouteId.value = route.id;
        $("routeCode").value = route.code;
        $("routeMode").value = route.mode;
        $("routeOrigin").value = route.origin;
        $("routeDestination").value = route.destination;
        $("routePath").value = route.path || "";
        $("routeBoarding").value = route.boarding;
        $("routeDropoff").value = route.dropoff;
        $("routeRegularFare").value = route.regularFare;
        $("routeStudentFare").value = route.studentFare;
        $("routeTravelTime").value = route.travelTime;
        $("routePeakNotes").value = route.peakNotes || "";
        $("routeDirection").value = route.direction;
        formTitle.textContent = `Edit route: ${route.code}`;
        $("saveRouteBtn").textContent = "Update route";
        $("routeForm").scrollIntoView({ behavior: "smooth", block: "start" });
    }

    function resetForm() {
        editRouteId.value = "";
        routeForm.reset();
        formTitle.textContent = "Add new route";
        $("saveRouteBtn").textContent = "Save route";
        $("routeDirection").value = "toUC";
    }

    function deleteRoute(id) {
        const route = routes.find(r => r.id === id);
        if (!route) return;
        if (!confirm(`Delete route ${route.code}?`)) return;
        routes = routes.filter(r => r.id !== id);
        favorites = favorites.filter(fid => fid !== id);
        selectedForCompare = selectedForCompare.filter(cid => cid !== id);
        saveRoutesToStorage();
        saveFavorites();
        renderCommuterRoutes();
        renderAdminList();
        renderCompareDock();
        updateFavCount();
        if (editRouteId.value === id) resetForm();
        showToast(`Deleted ${route.code}`, "success");
    }

    // ---------- CHUNK: Admin Form Submit ----------
    routeForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const id = editRouteId.value || "r" + Date.now();
        const newRoute = {
            id: id,
            code: $("routeCode").value.trim(),
            mode: $("routeMode").value,
            origin: $("routeOrigin").value.trim(),
            destination: $("routeDestination").value.trim(),
            direction: $("routeDirection").value,
            path: $("routePath").value.trim(),
            boarding: $("routeBoarding").value.trim() || "Not specified",
            dropoff: $("routeDropoff").value.trim() || "Not specified",
            regularFare: parseFloat($("routeRegularFare").value) || 0,
            studentFare: parseFloat($("routeStudentFare").value) || 0,
            travelTime: $("routeTravelTime").value.trim() || "Varies",
            travelMinutes: 30,
            peakNotes: $("routePeakNotes").value.trim(),
            lastUpdated: new Date().toISOString().slice(0, 10)
        };

        if (editRouteId.value) {
            const idx = routes.findIndex(r => r.id === editRouteId.value);
            if (idx !== -1) routes[idx] = newRoute;
            showToast(`Updated ${newRoute.code}`, "success");
        } else {
            routes.push(newRoute);
            showToast(`Added ${newRoute.code}`, "success");
        }

        saveRoutesToStorage();
        renderCommuterRoutes();
        renderAdminList();
        resetForm();
    });
    cancelEditBtn.addEventListener("click", resetForm);

    // ---------- CHUNK: Reset Data ----------
    resetDataBtn.addEventListener("click", () => {
        if (!confirm("Reset all routes to original sample data? This will overwrite any changes.")) return;
        routes = JSON.parse(JSON.stringify(SAMPLE_ROUTES));
        saveRoutesToStorage();
        selectedForCompare = [];
        renderCommuterRoutes();
        renderAdminList();
        renderCompareDock();
        resetForm();
        showToast("Sample data restored", "success");
    });

    // ---------- CHUNK: Initial Boot ----------
    function init() {
        initTheme();
        loadRoutesFromStorage();
        updateFavCount();
        renderCommuterRoutes();
        renderAdminReports();
    }

    init();
// ---------- CHUNK: Scope Info Button Toast ----------
  const scopeInfoBtn = $("scopeInfoBtn");
  if (scopeInfoBtn) {
    scopeInfoBtn.addEventListener("click", () => {
      showToast("UC Commute is a route & fare guide only (no ride booking, online payment, or live GPS tracking).", "info");
    });
  }
    // Expose for debugging
    window.UC = { routes, favorites, selectedForCompare, feedbacks };
})();