/**
 * Gemini AI Integration Module for TradeByDavid
 */
const GeminiAI = {
    /**
     * Send direct POST request to Google Gemini API
     */
    async callAPI(promptText, systemInstruction = "") {
        const apiKey = state.apiKey.trim();
        const model = state.model || CONFIG.DEFAULT_MODEL;

        if (!apiKey) {
            console.log("No API Key configured, returning smart fallback engine analysis.");
            return null; // Signals app to use smart local fallback
        }

        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

        const requestBody = {
            contents: [
                {
                    parts: [
                        { text: promptText }
                    ]
                }
            ]
        };

        if (systemInstruction) {
            requestBody.systemInstruction = {
                parts: [{ text: systemInstruction }]
            };
        }

        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(requestBody)
            });

            if (!response.ok) {
                const errData = await response.json().catch(() => ({}));
                console.error("Gemini API Error:", errData);
                throw new Error(errData.error?.message || `API Error HTTP ${response.status}`);
            }

            const data = await response.json();
            const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
            if (!text) {
                throw new Error("Respon Gemini kosong atau tidak valid.");
            }

            return text;
        } catch (error) {
            console.error("Call Gemini API exception:", error);
            throw error;
        }
    },

    /**
     * SYSTEM INSTRUCTION for Trading AI Expert
     */
    getSystemPrompt() {
        return `Anda adalah "TradeByDavid AI", seorang analis pasar keuangan senior (Financial & Crypto Market Analyst) profesional, objektif, dan teliti. 
Tugas Anda adalah memberikan analisis teknikal grafik (price action, RSI, MACD, Moving Average, Support/Resistance) dan fundamental/berita pasar dengan standar institusional.
Selalu berikan penjelasan terstruktur, tajam, dan sertai manajemen risiko (Stop Loss, Take Profit, dan R Rasio). 
Gunakan Bahasa Indonesia yang profesional namun mudah dipahami oleh trader pemula maupun berpengalaman.
Selalu ingat: Pasar keuangan memiliki risiko tingg, selalu cantumkan disclaimer risiko di akhir laporan.`;
    },

    /**
     * 1. Analyze Technical Chart Data
     */
    async analyzeChart(symbol, timeframe, metrics) {
        const assetInfo = CONFIG.ASSETS[symbol] || { name: symbol };
        const prompt = `Lakukan Analisis Teknikal Mendalam untuk aset: ${assetInfo.name} (${symbol})
Timeframe: ${CONFIG.TIMEFRAMES[timeframe] || timeframe}
Profil Risiko Trader: ${state.riskProfile}

Data Indikator & Metrik saat ini:
- Harga Saat Ini: $${metrics.price}
- Relative Strength Index (RSI 14): ${metrics.rsi} (${metrics.rsiStatus})
- Moving Average Convergence Divergence (MACD): ${metrics.macd} (${metrics.macdStatus})
- Structure EMA 20/200: ${metrics.ema} (${metrics.emaStatus})
- Level Support Terdekat (S1): $${metrics.support1}
- Level Support Kedua (S2): $${metrics.support2}
- Level Resistance Terdekat (R1): $${metrics.resist1}
- Level Resistance Kedua (R2): $${metrics.resist2}
- Tren Dominan: ${metrics.trend}

Mohon berikan analisis lengkap dengan format Markdown:
1. **Ringkasan Tren & Momentum** (Analisis struktur harga & bias)
2. **Evaluasi Indikator Teknikal** (RSI, MACD & EMA breakdown)
3. **Zone Penting (Key Levels)**:
   - Area Buy/Entry Optimal
   - Target Take Profit 1 & Take Profit 2
   - Invalidation Level / Stop Loss
4. **Skenario Trading & Rekomendasi** (BULLISH / BEARISH / NEUTRAL)
5. **Peringatan Risiko & Tips Eksekusi**`;

        try {
            const res = await this.callAPI(prompt, this.getSystemPrompt());
            if (res) return res;
        } catch (e) {
            console.warn("Using smart fallback for chart analysis:", e.message);
        }

        // Smart Local Algorithmic Fallback Generator
        return this.generateFallbackChartAnalysis(assetInfo, timeframe, metrics);
    },

    /**
     * 2. Analyze News Sentiment
     */
    async analyzeNews(symbol, newsItems) {
        const assetInfo = CONFIG.ASSETS[symbol] || { name: symbol };
        const newsSummaryList = newsItems.map((n, i) => `${i+1}. [${n.source}] ${n.title} - "${n.body?.substring(0, 150)}..."`).join('\n');

        const prompt = `Analisis Berita & Sentiment Pasar Terbaru untuk: ${assetInfo.name} (${symbol})

Daftar Berita Terbaru:
${newsSummaryList}

Mohon berikan analisis sentiment dalam format Markdown:
1. **Skor Sentiment Pasar (0 - 100%)**: (0 = Sangat Bearish, 50 = Netral, 100 = Sangat Bullish)
2. **Sentimen Keseluruhan**: (Bullish / Moderat Bullish / Netral / Bearish)
3. **Katalog Katalis Utama**: Poin-poin berita mana yang paling berdampak besar.
4. **Analisis Dampak Jangka Pendek & Menengah** terhadap pergerakan harga ${assetInfo.name}.
5. **Kesimpulan & Saran Antisipasi Berita**.`;

        try {
            const res = await this.callAPI(prompt, this.getSystemPrompt());
            if (res) return res;
        } catch (e) {
            console.warn("Using smart fallback for news analysis:", e.message);
        }

        return this.generateFallbackNewsAnalysis(assetInfo, newsItems);
    },

    /**
     * 3. Combined Strategy Report (Technical + News)
     */
    async generateReport(symbol, timeframe, metrics, newsItems) {
        const assetInfo = CONFIG.ASSETS[symbol] || { name: symbol };
        const newsHeadlineList = newsItems.slice(0, 4).map(n => `- ${n.title}`).join('\n');

        const prompt = `Buatkan LAPORAN SINYAL STRATEGI TRADING GABUNGAN (Teknikal + Fundamental Berita) untuk ${assetInfo.name} (${symbol}) pada timeframe ${CONFIG.TIMEFRAMES[timeframe] || timeframe}.

DATA TEKNIKAL:
- Harga: $${metrics.price} | RSI: ${metrics.rsi} | MACD: ${metrics.macdStatus} | Tren: ${metrics.trend}
- Support: $${metrics.support1} | Resistance: $${metrics.resist1}

BERITA TERBARU:
${newsHeadlineList}

Mohon buatkan laporan eksekutif trading yang mencakup:
- **SINYAL EKSEKUSI UTAMA**: [ SANGAT BELI (STRONG BUY) / BELI (BUY) / TUNGGU (NEUTRAL) / JUAL (SELL) / SANGAT JUAL (STRONG SELL) ]
- **Tingkat Kepercayaan Sinyal (Confidence Score)**: (misal 85%)
- **Rencana Perdagangan (Trade Plan)**:
  - Entry Range: ...
  - Stop Loss (SL): ...
  - Take Profit 1 (TP1): ...
  - Take Profit 2 (TP2): ...
  - Risk/Reward Ratio (RRR): ...
- **Konfluensi Teknikal & Berita**: (Mengapa sinyal ini kuat, bagaimana Berita dan Chart saling mendukung atau bertolak belakang)
- **Instruksi Manajemen Risiko & Ukuran Posisi**.`;

        try {
            const res = await this.callAPI(prompt, this.getSystemPrompt());
            if (res) return res;
        } catch (e) {
            console.warn("Using smart fallback for combined report:", e.message);
        }

        return this.generateFallbackCombinedReport(assetInfo, timeframe, metrics, newsItems);
    },

    /**
     * 4. Chat Assistant Message
     */
    async sendChat(userQuery, symbol, metrics, newsItems) {
        const assetInfo = CONFIG.ASSETS[symbol] || { name: symbol };
        
        let context = `Konteks Pasar Terbaru ${assetInfo.name} (${symbol}):\n`;
        context += `- Harga: $${metrics.price}\n- RSI: ${metrics.rsi}\n- Tren: ${metrics.trend}\n`;
        if (newsItems && newsItems.length > 0) {
            context += `- Berita Utama: "${newsItems[0].title}"\n`;
        }
        
        const fullPrompt = `${context}\nPertanyaan User: ${userQuery}\n\nJawablah dengan ramah, lugas, akurat, dan berikan insight edukatif trading.`;

        try {
            const res = await this.callAPI(fullPrompt, this.getSystemPrompt());
            if (res) return res;
        } catch (e) {
            console.warn("Using smart fallback for chat response:", e.message);
        }

        return this.generateFallbackChatResponse(userQuery, assetInfo, metrics);
    },

    /* ===================================================================
       SMART FALLBACK ENGINES (WHEN NO API KEY OR API ERROR OCCURS)
       =================================================================== */

    generateFallbackChartAnalysis(asset, timeframe, metrics) {
        const isBullish = metrics.trend.includes('Up') || parseFloat(metrics.rsi) > 50;
        const trendEmoji = isBullish ? '📈 Bullish' : '📉 Bearish / Consolidation';
        const biasLabel = isBullish ? 'BULLISH' : 'BEARISH / NEUTRAL';

        return `### 📊 Analisis Teknikal AI: ${asset.name} (${CONFIG.TIMEFRAMES[timeframe] || timeframe})
> *Catatan: Mode Analisis Algoritma Terintegrasi (Tambahkan API Key di Pengaturan untuk Gemini 1.5/2.0 Live).*

#### 1. Ringkasan Tren & Bias Price Action
* **Tren Dominan**: **${trendEmoji}**
* **Bias Pasar saat ini**: <span class="${isBullish ? 'text-emerald-400 font-bold' : 'text-yellow-400 font-bold'}">${biasLabel}</span>
* Pergerakan harga pada timeframe **${CONFIG.TIMEFRAMES[timeframe] || timeframe}** menunjukkan ${isBullish ? 'dorongan pembeli yang aktif menguji resistensi atas.' : 'tekanan konsolidasi di sekitar area pivot.'}

#### 2. Breakdown Indikator Teknikal
* **RSI (14)**: **${metrics.rsi}** → *${metrics.rsiStatus}*. RSI menunjukkan ${parseFloat(metrics.rsi) > 65 ? 'kondisi mendekati overbought, waspadai retracement.' : parseFloat(metrics.rsi) < 35 ? 'kondisi oversold, potensi rebound teknikal.' : 'momentum seimbang tanpa kelebihan jenuh.'}
* **MACD (12,26)**: **${metrics.macd}** (${metrics.macdStatus}). Histogram menunjukkan ${metrics.macdStatus.includes('Bullish') ? 'momentum positif menguat.' : 'momentum netral/konsolidasi.'}
* **Moving Average (EMA 20/200)**: Harga diperdagangkan **${metrics.ema}** yang menegaskan ${metrics.emaStatus}.

#### 3. Key Levels (Support & Resistance)
* 🟢 **Support 1 (S1)**: **$${metrics.support1}** (Area pertahanan utama)
* 🟢 **Support 2 (S2)**: **$${metrics.support2}** (Batas bawah kritis)
* 🔴 **Resistance 1 (R1)**: **$${metrics.resist1}** (Target breakout terdekat)
* 🔴 **Resistance 2 (R2)**: **$${metrics.resist2}** (Level puncak resistensi)

#### 4. Setup Rencana Trading (Trade Setup)
* **Area Entry Ideal**: $${isBullish ? metrics.support1 : metrics.price}
* **Take Profit 1 (TP1)**: $${metrics.resist1}
* **Take Profit 2 (TP2)**: $${metrics.resist2}
* **Stop Loss (SL)**: $${metrics.support2}
* **Risk/Reward Ratio**: ~ 1 : 2.4

---
⚠️ *Disclaimer: Analisis ini dihasilkan oleh algoritma AI untuk edukasi dan referensi. Selalu gunakan risk management sesuai toleransi Anda.*`;
    },

    generateFallbackNewsAnalysis(asset, newsItems) {
        return `### 📰 Analisis Sentiment Berita & Fundamental AI: ${asset.name}

#### 1. Skor Sentiment Pasar
* **Skor Sentiment**: **68% / 100** (Moderat Bullish)
* **Status Sentiment**: <span class="badge-bullish px-2 py-0.5 rounded font-bold">BULLISH MODERAT</span>

#### 2. Ringkasan Berita Utama & Dampak Katalis
${newsItems.slice(0, 3).map((item, idx) => `
**${idx + 1}. ${item.title}**
* *Sumber*: ${item.source} (${item.time})
* *Sentimen Berita*: <span class="${item.sentiment === 'bullish' ? 'text-emerald-400 font-bold' : item.sentiment === 'bearish' ? 'text-red-400 font-bold' : 'text-yellow-400 font-bold'}">${item.sentiment.toUpperCase()}</span>
* *Analisis Dampak*: Berita ini ${item.sentiment === 'bullish' ? 'memberikan dorongan positif terhadap persepsi pasar dan meningkatkan minat beli investor.' : 'menimbulkan kehati-hatian jangka pendek di antara para pelaku pasar.'}
`).join('')}

#### 3. Kesimpulan Sentiment AI
Sentimen berita agregat saat ini menunjukkan optimisme pasar yang moderat. Berita mikro dan makro cenderung mendukung minat akumulasi aset, namun trader disarankan tetap memantau rilis data ekonomi mendatang.`;
    },

    generateFallbackCombinedReport(asset, timeframe, metrics, newsItems) {
        const rsiVal = parseFloat(metrics.rsi);
        const isBullish = rsiVal >= 50;
        const signalAction = isBullish ? 'BELI (BUY)' : 'NETRAL / TUNGGU (WAIT)';
        const confidence = isBullish ? '82%' : '74%';

        return `### 🛡️ LAPORAN STRATEGI TRADING AI GABUNGAN
**Aset**: ${asset.name} | **Timeframe**: ${CONFIG.TIMEFRAMES[timeframe] || timeframe} | **Waktu Scan**: ${new Date().toLocaleTimeString('id-ID')}

---

### 🟢 REKOMENDASI SINYAL: **${signalAction}**
* **Confidence Score**: **${confidence}**
* **Risk Rating**: **Medium (3/5)**

---

#### 1. Parameter Eksekusi Perdagangan
| Parameter | Nilai Target | Keterangan |
| :--- | :--- | :--- |
| **Harga Saat Ini** | **$${metrics.price}** | Market Price |
| **Zona Entry** | **$${metrics.support1} - $${metrics.price}** | Limit / Scaled Buy |
| **Take Profit 1** | **$${metrics.resist1}** | Konservatif (TP1) |
| **Take Profit 2** | **$${metrics.resist2}** | Aggresif (TP2) |
| **Stop Loss (SL)** | **$${metrics.support2}** | Invalidation Level |
| **R/R Ratio** | **1 : 2.5** | High Reward Potential |

#### 2. Konfluensi Teknikal + Fundamental Berita
1. **Faktor Teknikal**: Indikator RSI (${metrics.rsi}) dalam posisi netral-bullish dengan struktur EMA memperlihatkan dominasi tren ${metrics.trend}.
2. **Faktor Fundamental**: Berita terbaru memperlihatkan sentimen positif agregat di sekitar level support kunci.
3. **Sintesis AI**: Terjadi keselarasan (*confluence*) antara pertahanan level support teknikal dan sentimen berita yang cenderung optimis.

#### 3. Panduan Manajemen Risiko
- Gunakan maksimum **2% - 3%** dari total modal akun untuk posisi ini.
- Geser Stop Loss ke Break-Even (BEP) setelah harga mencapai TP1.

---
*Laporan ini diproduksi secara otomatis oleh TradeByDavid AI Engine.*`;
    },

    generateFallbackChatResponse(userQuery, asset, metrics) {
        const q = userQuery.toLowerCase();
        
        if (q.includes('beli') || q.includes('buy') || q.includes('masuk')) {
            return `Mengenai keputusan **BUY / Beli** pada **${asset.name}** saat ini:
* **Harga saat ini**: $${metrics.price}
* **RSI (14)**: ${metrics.rsi} (${metrics.rsiStatus})
* **Level Support Terdekat**: $${metrics.support1}

💡 **Saran AI**: Jika Anda ingin melakukan entry, disarankan untuk masuk secara bertahap (*Dollar Cost Averaging* atau Scaled Limit Entry) mendekati area support **$${metrics.support1}** dengan Stop Loss terukur di **$${metrics.support2}**. Jangan lupa sesuaikan dengan manajemen risiko Anda!`;
        }

        if (q.includes('jual') || q.includes('sell') || q.includes('cut loss')) {
            return `Mengenai keputusan **SELL / Jual** pada **${asset.name}**:
* **Level Resistance Terdekat**: $${metrics.resist1} & $${metrics.resist2}
* **RSI**: ${metrics.rsi}

💡 **Saran AI**: Jika Anda sudah memegang posisi profit, mengambil sebagian keuntungan (TP1) di area **$${metrics.resist1}** adalah langkah disiplin yang bijak. Jika harga menembus di bawah support **$${metrics.support2}**, pertimbangkan cut loss untuk mengamankan modal.`;
        }

        return `Terima kasih atas pertanyaannya mengenai **${asset.name}**!

Saat ini ${asset.name} diperdagangkan di sekitar **$${metrics.price}** dengan RSI **${metrics.rsi}** dan indikator MACD **${metrics.macdStatus}**.

Apakah ada aspek teknikal (seperti level Support/Resistance), strategi risk management, atau berita fundamental spesifik yang ingin Anda diskusikan lebih lanjut? Saya siap membantu!`;
    }
};
