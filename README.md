# TradeByDavid - TradingView & Gemini AI Market Analyzer

Website dashboard analisis trading modern yang memadukan **TradingView Advanced Charting Widget** dan **Google Gemini AI (1.5 Flash / 2.0 Flash / Pro)** dengan analisis teknikal chart mendalam serta sentimen berita fundamental pasar secara real-time.

---

## 🚀 Fitur Unggulan

1. **TradingView Advanced Interactive Chart**:
   - Candlestick interaktif dengan timeframe dinamis (1m, 5m, 15m, 1H, 4H, 1D).
   - Indikator bawaan (RSI, MACD, Simple Moving Average).
   - Dukungan multi-aset: Crypto (BTC, ETH, SOL, BNB, XRP), Forex (EURUSD, GBPUSD, USDJPY, XAUUSD Gold), dan Saham US (NVDA, AAPL, TSLA, MSFT).
   - TradingView Technical Gauge Widget terintegrasi.

2. **Gemini AI Technical Analysis**:
   - Analisis struktur Price Action, momentum indikator RSI & MACD.
   - Perhitungan Support 1 & 2 serta Resistance 1 & 2.
   - Rekomendasi zona entry, Take Profit 1 & 2, serta Stop Loss berbasis R/R rasio.

3. **News & Market Sentiment**:
   - Agregasi feed berita pasar teraktual (CryptoCompare & Curated Market Feeds).
   - Evaluasi skor sentimen pasar (0-100%) dan klasifikasi Bullish/Bearish oleh AI.
   - Pop-up detail berita dengan analisis ringkasan dampak pasar dari Gemini.

4. **Strategic AI Signal Report**:
   - Sintesis gabungan (*confluence*) antara data teknikal chart dan katalis berita fundamental.
   - Rekomendasi sinyal eksekusi (STRONG BUY, BUY, WAIT, SELL).
   - Penilaian tingkat kepercayaan sinyal (Confidence Score) dan panduan alokasi risiko.

5. **Interaktif Gemini Chatbot**:
   - Konsultasi dan tanya jawab real-time seputar pair aset yang sedang dilihat, strategi trading, maupun tanya jawab seputar istilah pasar.

6. **Dukungan API Key & Smart Fallback**:
   - Masukkan Google Gemini API Key Anda sendiri di menu **Kunci API** (tersimpan aman di local browser).
   - Dilengkapi *Smart Algorithmic Fallback Engine*, sehingga aplikasi tetap berfungsi menghasilkan analisa mendalam meski tanpa API key sekalipun!

---

## 📂 Struktur File Proyek

```
TradeByDavid/
├── index.html          # Halaman utama dashboard trading responsif & dark theme
├── css/
│   └── styles.css      # Styling custom, animasi dan markdown styling
├── js/
│   ├── config.js       # Konfigurasi aset, pasangan trading, timeframes, & state
│   ├── gemini.js       # Integrasi Google Gemini API, prompt engineering, & fallback
│   ├── news.js         # News feed aggregator & evaluasi sentimen berita
│   ├── tradingview.js  # Embed widget TradingView Chart & Gauge teknikal
│   └── app.js          # Controller utama, event listeners, & interaksi UI
└── README.md           # Panduan penggunaan proyek
```

---

## 🛠️ Cara Menggunakan

1. Buka file `index.html` langsung di browser Anda atau jalankan melalui web server lokal (seperti Live Server di VS Code / Acode, Python `python -m http.server 8080`, atau Termux).
2. Pilih pasangan aset yang ingin Anda analisis melalui dropdown di header (contoh: `BTC/USDT`, `XAU/USD`, atau `NVDA`).
3. Pilih timeframe grafik yang diinginkan (`15m`, `1H`, `4H`, dsb.).
4. Untuk hasil Gemini AI langsung:
   - Klik tombol **Kunci API** di kanan atas.
   - Masukkan API Key dari [Google AI Studio](https://aistudio.google.com/app/apikey).
   - Pilih model (contoh: `gemini-1.5-flash` atau `gemini-2.0-flash`), lalu klik **Simpan Pengaturan**.
5. Gunakan tab di sebelah kanan untuk:
   - **Analisis Chart**: Klik *Analisis Chart* untuk membaca pola teknikal.
   - **Berita & Sentiment**: Baca berita pasar dan klik *Analisis Sentiment*.
   - **Sinyal & Laporan**: Klik *Generate Combined Strategy Signal* untuk ringkasan menyeluruh.
   - **Chat Gemini**: Tanyakan pertanyaan spesifik seputar strategi perdagangan Anda.
