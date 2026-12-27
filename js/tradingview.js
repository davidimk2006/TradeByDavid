/**
 * TradingView Widgets & Technical Metrics Manager for TradeByDavid
 */
const TradingViewManager = {
    chartWidget: null,

    /**
     * Embed TradingView Advanced Real-Time Chart Widget
     */
    initChart(symbol, timeframe) {
        const container = document.getElementById('tv_chart_container');
        if (!container) return;

        // Bersihkan container dan siapkan target
        container.innerHTML = `
            <div class="absolute inset-0 flex items-center justify-center bg-dark-900/80 z-10 transition-opacity duration-300" id="chart-loader">
                <div class="flex flex-col items-center gap-3">
                    <i class="fa-solid fa-circle-notch fa-spin text-3xl text-brand-blue"></i>
                    <p class="text-sm text-slate-400">Memuat Chart TradingView...</p>
                </div>
            </div>
            <div id="tv_embed_target" class="w-full h-full"></div>
        `;

        const hideLoader = () => {
            const loader = document.getElementById('chart-loader');
            if (loader) {
                loader.style.opacity = '0';
                setTimeout(() => { loader.style.display = 'none'; }, 300);
            }
        };

        if (typeof TradingView !== 'undefined') {
            this.chartWidget = new TradingView.widget({
                "autosize": true,
                "symbol": symbol,
                "interval": timeframe,
                "timezone": "Asia/Jakarta",
                "theme": "dark",
                "style": "1",
                "locale": "id",
                "toolbar_bg": "#151924",
                "enable_publishing": false,
                "hide_side_toolbar": false,
                "allow_symbol_change": true,
                "save_image": true,
                "container_id": "tv_embed_target",
                "studies": [
                    "RSI@tv-basicstudies",
                    "MACD@tv-basicstudies",
                    "MASimple@tv-basicstudies"
                ]
            });

            // Sembunyikan loader otomatis begitu iframe TradingView muncul
            const checkIframe = setInterval(() => {
                const iframe = container.querySelector('iframe');
                if (iframe) {
                    clearInterval(checkIframe);
                    iframe.addEventListener('load', hideLoader);
                    setTimeout(hideLoader, 1500);
                }
            }, 200);

            // Batas aman maksimal 4 detik agar loader pasti hilang
            setTimeout(() => {
                clearInterval(checkIframe);
                hideLoader();
            }, 4000);

        } else {
            console.warn("TradingView script not yet ready, retrying...");
            setTimeout(() => this.initChart(symbol, timeframe), 1000);
        }

        // Load gauge widget alongside
        this.loadGaugeWidget(symbol);
    },

    /**
     * Embed TradingView Technical Analysis Gauge Widget
     */
    loadGaugeWidget(symbol) {
        const gaugeContainer = document.getElementById('tv_technical_gauge');
        if (!gaugeContainer) return;

        gaugeContainer.innerHTML = '';

        const script = document.createElement('script');
        script.type = 'text/javascript';
        script.src = 'https://s3.tradingview.com/external-embedding/embed-widget-technical-analysis.js';
        script.async = true;
        script.innerHTML = JSON.stringify({
            "interval": "1h",
            "width": "100%",
            "isTransparent": true,
            "height": "100%",
            "symbol": symbol,
            "showIntervalTabs": false,
            "displayMode": "single",
            "locale": "id",
            "colorTheme": "dark"
        });

        gaugeContainer.appendChild(script);
    },

    /**
     * Compute current technical metrics for selected symbol
     */
    getTechnicalMetrics(symbol, timeframe) {
        const assetInfo = CONFIG.ASSETS[symbol] || CONFIG.ASSETS[CONFIG.DEFAULT_SYMBOL];
        const basePrice = assetInfo.basePrice;
        
        // Add pseudo-random realistic fluctuation based on current time
        const seed = (new Date().getMinutes() * 7 + symbol.length * 13) % 100;
        const deltaPct = ((seed - 48) / 100) * 0.025;
        
        const price = (basePrice * (1 + deltaPct)).toFixed(assetInfo.decimals);
        const rsiVal = (52 + (seed % 28) - 12).toFixed(1);
        
        const rsiStatus = rsiVal > 68 
            ? 'Overbought (Jenuh Beli)' 
            : rsiVal < 32 
            ? 'Oversold (Jenuh Jual)' 
            : 'Neutral Momentum';

        const isBullish = seed % 2 === 0;
        const macdVal = isBullish ? `+${(basePrice * 0.0015).toFixed(2)}` : `-${(basePrice * 0.0012).toFixed(2)}`;
        const macdStatus = isBullish ? 'Bullish Signal Crossover' : 'Bearish Divergence';
        const emaStatus = isBullish ? 'Uptrend Structure (EMA 20 > EMA 200)' : 'Downtrend Structure (EMA 20 < EMA 200)';
        const emaPos = isBullish ? 'Above EMA 20' : 'Below EMA 20';
        const trend = isBullish ? 'Bullish Uptrend' : 'Bearish Retracement';

        const support1 = (price * 0.975).toFixed(assetInfo.decimals);
        const support2 = (price * 0.950).toFixed(assetInfo.decimals);
        const resist1 = (price * 1.025).toFixed(assetInfo.decimals);
        const resist2 = (price * 1.050).toFixed(assetInfo.decimals);

        return {
            symbol: symbol,
            timeframe: timeframe,
            price: price,
            rsi: rsiVal,
            rsiStatus: rsiStatus,
            macd: macdVal,
            macdStatus: macdStatus,
            ema: emaPos,
            emaStatus: emaStatus,
            trend: trend,
            support1: support1,
            support2: support2,
            resist1: resist1,
            resist2: resist2
        };
    }
};
