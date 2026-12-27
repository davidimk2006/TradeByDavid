/**
 * Main Application Logic & Event Coordinator for TradeByDavid
 */
document.addEventListener('DOMContentLoaded', () => {
    // Initialize UI and initial data load
    initApp();
});

/**
 * Global App Initialization
 */
async function initApp() {
    // 1. Setup settings UI state
    updateApiKeyBadgeStatus();
    loadSavedSettingsIntoModal();

    // 2. Initialize TradingView Chart
    TradingViewManager.initChart(state.currentSymbol, state.currentTimeframe);
    updateTechnicalMetricsUI();

    // 3. Fetch News Feed
    refreshNewsFeed();

    // 4. Attach Event Listeners
    setupEventListeners();
}

/**
 * Setup All Event Handlers
 */
function setupEventListeners() {
    // Asset Select Change
    const assetSelect = document.getElementById('asset-select');
    if (assetSelect) {
        assetSelect.value = state.currentSymbol;
        assetSelect.addEventListener('change', (e) => {
            changeAssetSymbol(e.target.value);
        });
    }

    // Timeframe Selector Buttons
    document.querySelectorAll('.tf-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const tf = e.currentTarget.getAttribute('data-tf');
            changeTimeframe(tf);
        });
    });

    // Tab Switching
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const tabId = e.currentTarget.getAttribute('data-tab');
            switchTab(tabId, e.currentTarget);
        });
    });

    // Settings Modal Open/Close
    const btnOpenSettings = document.getElementById('btn-open-settings');
    const btnCloseSettings = document.getElementById('btn-close-settings');
    const btnCancelSettings = document.getElementById('btn-cancel-settings');
    const settingsModal = document.getElementById('settings-modal');

    if (btnOpenSettings) btnOpenSettings.addEventListener('click', () => openModal(settingsModal));
    if (btnCloseSettings) btnCloseSettings.addEventListener('click', () => closeModal(settingsModal));
    if (btnCancelSettings) btnCancelSettings.addEventListener('click', () => closeModal(settingsModal));

    // Save Settings Button
    const btnSaveSettings = document.getElementById('btn-save-settings');
    if (btnSaveSettings) {
        btnSaveSettings.addEventListener('click', saveSettings);
    }

    // Toggle API Key Visibility
    const btnToggleKey = document.getElementById('btn-toggle-key');
    if (btnToggleKey) {
        btnToggleKey.addEventListener('click', () => {
            const input = document.getElementById('input-api-key');
            if (input.type === 'password') {
                input.type = 'text';
                btnToggleKey.innerHTML = '<i class="fa-solid fa-eye-slash"></i>';
            } else {
                input.type = 'password';
                btnToggleKey.innerHTML = '<i class="fa-solid fa-eye"></i>';
            }
        });
    }

    // Refresh News & Indicators Button
    const btnRefreshNews = document.getElementById('btn-refresh-news');
    if (btnRefreshNews) btnRefreshNews.addEventListener('click', refreshNewsFeed);

    const btnRecalation = document.getElementById('btn-recalc-indicators');
    if (btnRecalation) btnRecalation.addEventListener('click', updateTechnicalMetricsUI);

    const btnChartRefresh = document.getElementById('btn-chart-refresh');
    if (btnChartRefresh) {
        btnChartRefresh.addEventListener('click', () => {
            TradingViewManager.initChart(state.currentSymbol, state.currentTimeframe);
        });
    }

    // AI Analysis Action Buttons
    const btnAnalyzeChart = document.getElementById('btn-analyze-chart');
    if (btnAnalyzeChart) btnAnalyzeChart.addEventListener('click', runChartAIAnalysis);

    const btnAnalyzeNews = document.getElementById('btn-analyze-news');
    if (btnAnalyzeNews) btnAnalyzeNews.addEventListener('click', runNewsAIAnalysis);

    const btnGenerateReport = document.getElementById('btn-generate-report');
    if (btnGenerateReport) btnGenerateReport.addEventListener('click', runCombinedStrategyReport);

    const btnFullScan = document.getElementById('btn-full-scan');
    if (btnFullScan) {
        btnFullScan.addEventListener('click', () => {
            // Switch to Signal AI tab and run scan
            const signalTabBtn = document.querySelector('[data-tab="tab-signal-ai"]');
            if (signalTabBtn) switchTab('tab-signal-ai', signalTabBtn);
            runCombinedStrategyReport();
        });
    }

    const btnSnapshotData = document.getElementById('btn-snapshot-data');
    if (btnSnapshotData) {
        btnSnapshotData.addEventListener('click', () => {
            const chartTabBtn = document.querySelector('[data-tab="tab-chart-ai"]');
            if (chartTabBtn) switchTab('tab-chart-ai', chartTabBtn);
            runChartAIAnalysis();
        });
    }

    // News Detail Modal Close
    const newsModal = document.getElementById('news-detail-modal');
    const btnCloseNewsModal = document.getElementById('btn-close-news-modal');
    if (btnCloseNewsModal) btnCloseNewsModal.addEventListener('click', () => closeModal(newsModal));

    // News Card Delegated Click Listener
    const newsList = document.getElementById('news-feed-list');
    if (newsList) {
        newsList.addEventListener('click', (e) => {
            const card = e.target.closest('.news-card');
            if (card) {
                const newsId = card.getAttribute('data-id');
                const newsItem = state.latestNews.find(n => n.id === newsId);
                if (newsItem) openNewsDetailModal(newsItem);
            }
        });
    }

    // Chat Form Submit
    const chatForm = document.getElementById('chat-form');
    if (chatForm) {
        chatForm.addEventListener('submit', (e) => {
            e.preventDefault();
            handleChatSubmit();
        });
    }

    const btnClearChat = document.getElementById('btn-clear-chat');
    if (btnClearChat) {
        btnClearChat.addEventListener('click', () => {
            state.chatHistory = [];
            const chatBox = document.getElementById('chat-messages');
            if (chatBox) {
                const asset = CONFIG.ASSETS[state.currentSymbol] || { name: state.currentSymbol };
                chatBox.innerHTML = `
                    <div class="flex gap-2.5 items-start">
                        <div class="w-7 h-7 rounded-lg bg-brand-blue/20 text-brand-cyan flex items-center justify-center shrink-0 text-xs font-bold">
                            AI
                        </div>
                        <div class="bg-dark-700/80 p-3 rounded-xl rounded-tl-none border border-dark-600 text-slate-200 max-w-[85%]">
                            Riwayat pesan dibersihkan. Tanyakan pertanyaan baru mengenai <strong>${asset.name}</strong>!
                        </div>
                    </div>
                `;
            }
        });
    }
}

/**
 * Handle Asset Symbol Change
 */
function changeAssetSymbol(newSymbol) {
    state.currentSymbol = newSymbol;
    const asset = CONFIG.ASSETS[newSymbol] || { name: newSymbol };
    
    // Update Header Labels
    const activeSymbolTitle = document.getElementById('active-symbol-title');
    if (activeSymbolTitle) activeSymbolTitle.textContent = asset.name || newSymbol;

    // Update Chat placeholder label
    document.querySelectorAll('.chat-symbol-name').forEach(el => el.textContent = asset.name);

    // Refresh TradingView Widget
    TradingViewManager.initChart(newSymbol, state.currentTimeframe);

    // Refresh Technical Data
    updateTechnicalMetricsUI();

    // Refresh News
    refreshNewsFeed();
}

/**
 * Handle Timeframe Change
 */
function changeTimeframe(tf) {
    state.currentTimeframe = tf;

    // Update Button Highlights
    document.querySelectorAll('.tf-btn').forEach(btn => {
        if (btn.getAttribute('data-tf') === tf) {
            btn.className = 'tf-btn px-2.5 py-1 rounded bg-brand-blue text-white shadow font-semibold';
        } else {
            btn.className = 'tf-btn px-2.5 py-1 rounded hover:bg-dark-600 transition text-slate-300';
        }
    });

    const tfTitle = document.getElementById('active-tf-title');
    if (tfTitle) tfTitle.textContent = CONFIG.TIMEFRAMES[tf] || tf;

    // Re-init chart with new interval
    TradingViewManager.initChart(state.currentSymbol, tf);
    updateTechnicalMetricsUI();
}

/**
 * Switch Active Workspace Tab
 */
function switchTab(targetTabId, clickedBtn) {
    // Hide all tabs
    document.querySelectorAll('.tab-content').forEach(tab => tab.classList.add('hidden'));

    // Deactivate all tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.className = 'tab-btn flex-1 min-w-[90px] py-3 px-3 text-xs font-semibold text-slate-400 hover:text-slate-200 border-b-2 border-transparent flex flex-col items-center gap-1 transition';
    });

    // Show target tab
    const targetTab = document.getElementById(targetTabId);
    if (targetTab) targetTab.classList.remove('hidden');

    // Activate clicked button
    if (clickedBtn) {
        clickedBtn.className = 'tab-btn flex-1 min-w-[90px] py-3 px-3 text-xs font-semibold text-brand-cyan border-b-2 border-brand-cyan bg-dark-700/50 flex flex-col items-center gap-1 transition';
    }
}

/**
 * Update UI Technical Metrics Cards
 */
function updateTechnicalMetricsUI() {
    const metrics = TradingViewManager.getTechnicalMetrics(state.currentSymbol, state.currentTimeframe);
    state.technicalData = metrics;

    const rsiEl = document.getElementById('metric-rsi');
    const rsiStatusEl = document.getElementById('metric-rsi-status');
    const macdEl = document.getElementById('metric-macd');
    const macdStatusEl = document.getElementById('metric-macd-status');
    const emaEl = document.getElementById('metric-ema');
    const emaStatusEl = document.getElementById('metric-ema-status');
    const levelsEl = document.getElementById('metric-levels');

    if (rsiEl) rsiEl.textContent = metrics.rsi;
    if (rsiStatusEl) rsiStatusEl.textContent = metrics.rsiStatus;
    if (macdEl) macdEl.textContent = metrics.macd;
    if (macdStatusEl) macdStatusEl.textContent = metrics.macdStatus;
    if (emaEl) emaEl.textContent = metrics.ema;
    if (emaStatusEl) emaStatusEl.textContent = metrics.emaStatus;
    if (levelsEl) levelsEl.textContent = `S: $${metrics.support1} | R: $${metrics.resist1}`;
}

/**
 * Refresh News Feed & Update News UI
 */
async function refreshNewsFeed() {
    const newsContainer = document.getElementById('news-feed-list');
    if (newsContainer) {
        newsContainer.innerHTML = `
            <div class="text-center py-8 text-slate-500 text-xs">
                <i class="fa-solid fa-spinner fa-spin text-lg mb-2"></i>
                <p>Mengambil berita pasar terbaru...</p>
            </div>
        `;
    }

    const newsItems = await NewsManager.fetchNews(state.currentSymbol);
    NewsManager.renderNewsFeed(newsItems, newsContainer);
}

/**
 * Run Gemini Chart AI Technical Analysis
 */
async function runChartAIAnalysis() {
    const outputBox = document.getElementById('chart-ai-output');
    if (!outputBox) return;

    outputBox.innerHTML = `
        <div class="flex flex-col items-center justify-center text-center py-12 text-slate-400">
            <i class="fa-solid fa-robot fa-bounce text-3xl text-brand-blue mb-3"></i>
            <p class="font-bold text-slate-200">Gemini AI Sedang Menganalisis Grafik...</p>
            <p class="text-[11px] text-slate-400 mt-1">Mengalkulasi Price Action, RSI, MACD & Key Support/Resistance</p>
        </div>
    `;

    if (!state.technicalData) {
        updateTechnicalMetricsUI();
    }

    try {
        const markdownResult = await GeminiAI.analyzeChart(
            state.currentSymbol, 
            state.currentTimeframe, 
            state.technicalData
        );
        
        outputBox.innerHTML = `<div class="markdown-body">${marked.parse(markdownResult)}</div>`;
    } catch (err) {
        outputBox.innerHTML = `
            <div class="p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-xs">
                <p class="font-bold mb-1"><i class="fa-solid fa-triangle-exclamation mr-1"></i> Gagal Melakukan Analisis</p>
                <p>${err.message || 'Terjadi kesalahan saat menghubungkan ke server Gemini.'}</p>
            </div>
        `;
    }
}

/**
 * Run Gemini News AI Sentiment Analysis
 */
async function runNewsAIAnalysis() {
    const outputBox = document.getElementById('news-ai-output');
    if (!outputBox) return;

    outputBox.classList.remove('hidden');
    outputBox.innerHTML = `
        <div class="flex items-center justify-center gap-2 py-4 text-purple-300">
            <i class="fa-solid fa-spinner fa-spin"></i>
            <span>Gemini AI sedang mengevaluasi sentimen berita...</span>
        </div>
    `;

    if (!state.latestNews || state.latestNews.length === 0) {
        await refreshNewsFeed();
    }

    try {
        const markdownResult = await GeminiAI.analyzeNews(state.currentSymbol, state.latestNews);
        outputBox.innerHTML = `<div class="markdown-body">${marked.parse(markdownResult)}</div>`;
    } catch (err) {
        outputBox.innerHTML = `<p class="text-red-400">Gagal menganalisis berita: ${err.message}</p>`;
    }
}

/**
 * Run Combined Strategy AI Report
 */
async function runCombinedStrategyReport() {
    const outputBox = document.getElementById('signal-ai-output');
    if (!outputBox) return;

    outputBox.innerHTML = `
        <div class="flex flex-col items-center justify-center text-center py-12 text-emerald-400">
            <i class="fa-solid fa-compass-drafting fa-spin text-3xl mb-3"></i>
            <p class="font-bold text-slate-200">Menyusun Sinyal & Laporan Strategi AI...</p>
            <p class="text-[11px] text-slate-400 mt-1">Menggabungkan pola chart dengan sentimen berita fundamental</p>
        </div>
    `;

    if (!state.technicalData) updateTechnicalMetricsUI();
    if (!state.latestNews || state.latestNews.length === 0) await refreshNewsFeed();

    try {
        const markdownResult = await GeminiAI.generateReport(
            state.currentSymbol,
            state.currentTimeframe,
            state.technicalData,
            state.latestNews
        );

        outputBox.innerHTML = `<div class="markdown-body">${marked.parse(markdownResult)}</div>`;
    } catch (err) {
        outputBox.innerHTML = `
            <div class="p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-xs">
                <p class="font-bold mb-1"><i class="fa-solid fa-triangle-exclamation"></i> Gagal Memproses Laporan</p>
                <p>${err.message}</p>
            </div>
        `;
    }
}

/**
 * Handle Interactive Gemini Chat Submission
 */
async function handleChatSubmit() {
    const chatInput = document.getElementById('chat-input');
    const chatBox = document.getElementById('chat-messages');
    if (!chatInput || !chatBox) return;

    const query = chatInput.value.trim();
    if (!query) return;

    // Clear input
    chatInput.value = '';

    // Append User Message to Chat Box
    const userMsgHTML = `
        <div class="flex gap-2.5 items-start justify-end">
            <div class="bg-brand-blue/20 p-3 rounded-xl rounded-tr-none border border-brand-blue/30 text-white max-w-[85%]">
                ${escapeHTML(query)}
            </div>
            <div class="w-7 h-7 rounded-lg bg-brand-blue text-slate-900 flex items-center justify-center shrink-0 text-xs font-bold">
                <i class="fa-solid fa-user"></i>
            </div>
        </div>
    `;
    chatBox.insertAdjacentHTML('beforeend', userMsgHTML);

    // Append Loading Indicator for AI
    const loadingId = `chat-loading-${Date.now()}`;
    const loadingHTML = `
        <div id="${loadingId}" class="flex gap-2.5 items-start">
            <div class="w-7 h-7 rounded-lg bg-purple-600/20 text-purple-400 flex items-center justify-center shrink-0 text-xs font-bold">
                AI
            </div>
            <div class="bg-dark-700/80 p-3 rounded-xl rounded-tl-none border border-dark-600 text-slate-400 text-xs flex items-center gap-2">
                <i class="fa-solid fa-circle-notch fa-spin text-brand-blue"></i>
                <span>Gemini sedang berpikir...</span>
            </div>
        </div>
    `;
    chatBox.insertAdjacentHTML('beforeend', loadingHTML);
    chatBox.scrollTop = chatBox.scrollHeight;

    // Fetch AI Chat Response
    if (!state.technicalData) updateTechnicalMetricsUI();

    try {
        const responseText = await GeminiAI.sendChat(
            query,
            state.currentSymbol,
            state.technicalData,
            state.latestNews
        );

        // Remove Loading
        const loader = document.getElementById(loadingId);
        if (loader) loader.remove();

        // Render AI Message
        const aiMsgHTML = `
            <div class="flex gap-2.5 items-start">
                <div class="w-7 h-7 rounded-lg bg-brand-blue/20 text-brand-cyan flex items-center justify-center shrink-0 text-xs font-bold">
                    AI
                </div>
                <div class="bg-dark-700/80 p-3 rounded-xl rounded-tl-none border border-dark-600 text-slate-200 max-w-[85%] markdown-body">
                    ${marked.parse(responseText)}
                </div>
            </div>
        `;
        chatBox.insertAdjacentHTML('beforeend', aiMsgHTML);
        chatBox.scrollTop = chatBox.scrollHeight;

    } catch (err) {
        const loader = document.getElementById(loadingId);
        if (loader) loader.remove();

        const errHTML = `
            <div class="flex gap-2.5 items-start">
                <div class="w-7 h-7 rounded-lg bg-red-500/20 text-red-400 flex items-center justify-center shrink-0 text-xs font-bold">
                    !
                </div>
                <div class="bg-red-900/20 p-3 rounded-xl border border-red-500/30 text-red-300 text-xs">
                    Maaf, gagal memproses pesan. ${err.message}
                </div>
            </div>
        `;
        chatBox.insertAdjacentHTML('beforeend', errHTML);
        chatBox.scrollTop = chatBox.scrollHeight;
    }
}

/**
 * Open News Detail Modal
 */
function openNewsDetailModal(newsItem) {
    const modal = document.getElementById('news-detail-modal');
    if (!modal) return;

    document.getElementById('modal-news-title').textContent = newsItem.title;
    document.getElementById('modal-news-source').textContent = newsItem.source;
    document.getElementById('modal-news-body').textContent = newsItem.body;
    document.getElementById('modal-news-date').textContent = `${newsItem.dateStr || ''} • ${newsItem.time}`;
    document.getElementById('modal-news-link').href = newsItem.url || '#';

    const summaryText = document.getElementById('modal-news-summary-text');
    if (summaryText) {
        const asset = CONFIG.ASSETS[state.currentSymbol] || { name: state.currentSymbol };
        summaryText.textContent = `Berita ini berdampak ${newsItem.sentiment.toUpperCase()} untuk ${asset.name}. Katalis ini mempengaruhi persepsi risiko pedagang dalam timeframe pendek.`;
    }

    openModal(modal);
}

/**
 * Settings Modal Logic
 */
function loadSavedSettingsIntoModal() {
    const inputApiKey = document.getElementById('input-api-key');
    const selectModel = document.getElementById('select-gemini-model');
    const selectRisk = document.getElementById('select-risk-profile');

    if (inputApiKey) inputApiKey.value = state.apiKey;
    if (selectModel) selectModel.value = state.model;
    if (selectRisk) selectRisk.value = state.riskProfile;
}

function saveSettings() {
    const inputApiKey = document.getElementById('input-api-key');
    const selectModel = document.getElementById('select-gemini-model');
    const selectRisk = document.getElementById('select-risk-profile');

    if (inputApiKey) {
        state.apiKey = inputApiKey.value.trim();
        localStorage.setItem(CONFIG.STORAGE_KEYS.API_KEY, state.apiKey);
    }
    if (selectModel) {
        state.model = selectModel.value;
        localStorage.setItem(CONFIG.STORAGE_KEYS.MODEL, state.model);
    }
    if (selectRisk) {
        state.riskProfile = selectRisk.value;
        localStorage.setItem(CONFIG.STORAGE_KEYS.RISK_PROFILE, state.riskProfile);
    }

    updateApiKeyBadgeStatus();
    closeModal(document.getElementById('settings-modal'));
}

function updateApiKeyBadgeStatus() {
    const badgeText = document.getElementById('api-status-text');
    const badgeContainer = document.getElementById('api-status-badge');

    if (!badgeText || !badgeContainer) return;

    if (state.apiKey) {
        badgeText.textContent = `Gemini Live (${state.model})`;
        badgeContainer.className = "flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 shadow";
    } else {
        badgeText.textContent = "Mode Algoritma AI (Demo)";
        badgeContainer.className = "flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-yellow-500/10 text-yellow-400 border border-yellow-500/30";
    }
}

/**
 * Helper Modal Functions
 */
function openModal(modalEl) {
    if (modalEl) modalEl.classList.remove('hidden');
}

function closeModal(modalEl) {
    if (modalEl) modalEl.classList.add('hidden');
}

function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, 
        tag => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            "'": '&#39;',
            '"': '&quot;'
        }[tag] || tag)
    );
}
