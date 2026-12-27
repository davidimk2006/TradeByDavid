/**
 * Configuration & Asset Registry for TradeByDavid
 */
const CONFIG = {
    DEFAULT_SYMBOL: 'BINANCE:BTCUSDT',
    DEFAULT_TIMEFRAME: '60',
    DEFAULT_MODEL: 'gemini-1.5-flash',
    DEFAULT_RISK_PROFILE: 'balanced',

    STORAGE_KEYS: {
        API_KEY: 'tbd_gemini_api_key',
        MODEL: 'tbd_gemini_model',
        RISK_PROFILE: 'tbd_risk_profile'
    },

    // Asset definitions for news searching and technical mapping
    ASSETS: {
        'BINANCE:BTCUSDT': {
            symbol: 'BTCUSDT',
            fullSymbol: 'BINANCE:BTCUSDT',
            name: 'Bitcoin (BTC/USDT)',
            category: 'crypto',
            newsQuery: 'Bitcoin crypto BTC',
            basePrice: 87500,
            decimals: 2
        },
        'BINANCE:ETHUSDT': {
            symbol: 'ETHUSDT',
            fullSymbol: 'BINANCE:ETHUSDT',
            name: 'Ethereum (ETH/USDT)',
            category: 'crypto',
            newsQuery: 'Ethereum ETH crypto',
            basePrice: 3150,
            decimals: 2
        },
        'BINANCE:SOLUSDT': {
            symbol: 'SOLUSDT',
            fullSymbol: 'BINANCE:SOLUSDT',
            name: 'Solana (SOL/USDT)',
            category: 'crypto',
            newsQuery: 'Solana SOL crypto',
            basePrice: 195,
            decimals: 2
        },
        'BINANCE:BNBUSDT': {
            symbol: 'BNBUSDT',
            fullSymbol: 'BINANCE:BNBUSDT',
            name: 'Binance Coin (BNB/USDT)',
            category: 'crypto',
            newsQuery: 'Binance BNB crypto',
            basePrice: 620,
            decimals: 2
        },
        'BINANCE:XRPUSDT': {
            symbol: 'XRPUSDT',
            fullSymbol: 'BINANCE:XRPUSDT',
            name: 'Ripple (XRP/USDT)',
            category: 'crypto',
            newsQuery: 'Ripple XRP crypto',
            basePrice: 2.15,
            decimals: 4
        },
        'FX:EURUSD': {
            symbol: 'EURUSD',
            fullSymbol: 'FX:EURUSD',
            name: 'Euro / US Dollar',
            category: 'forex',
            newsQuery: 'EURUSD Forex ECB Federal Reserve',
            basePrice: 1.054,
            decimals: 4
        },
        'FX:GBPUSD': {
            symbol: 'GBPUSD',
            fullSymbol: 'FX:GBPUSD',
            name: 'British Pound / US Dollar',
            category: 'forex',
            newsQuery: 'GBPUSD Forex Bank of England USD',
            basePrice: 1.265,
            decimals: 4
        },
        'FX:USDJPY': {
            symbol: 'USDJPY',
            fullSymbol: 'FX:USDJPY',
            name: 'US Dollar / Japanese Yen',
            category: 'forex',
            newsQuery: 'USDJPY Forex Bank of Japan Yen',
            basePrice: 154.20,
            decimals: 2
        },
        'OANDA:XAUUSD': {
            symbol: 'XAUUSD',
            fullSymbol: 'OANDA:XAUUSD',
            name: 'Gold / US Dollar (Emas)',
            category: 'forex',
            newsQuery: 'Gold XAUUSD commodities inflation market',
            basePrice: 2680,
            decimals: 2
        },
        'NASDAQ:NVDA': {
            symbol: 'NVDA',
            fullSymbol: 'NASDAQ:NVDA',
            name: 'NVIDIA Corporation',
            category: 'stock',
            newsQuery: 'NVIDIA NVDA stock AI chips',
            basePrice: 140.50,
            decimals: 2
        },
        'NASDAQ:AAPL': {
            symbol: 'AAPL',
            fullSymbol: 'NASDAQ:AAPL',
            name: 'Apple Inc.',
            category: 'stock',
            newsQuery: 'Apple AAPL stock iPhone earnings',
            basePrice: 235.10,
            decimals: 2
        },
        'NASDAQ:TSLA': {
            symbol: 'TSLA',
            fullSymbol: 'NASDAQ:TSLA',
            name: 'Tesla Inc.',
            category: 'stock',
            newsQuery: 'Tesla TSLA stock EV Elon Musk',
            basePrice: 320.00,
            decimals: 2
        },
        'NASDAQ:MSFT': {
            symbol: 'MSFT',
            fullSymbol: 'NASDAQ:MSFT',
            name: 'Microsoft Corp.',
            category: 'stock',
            newsQuery: 'Microsoft MSFT stock Azure AI',
            basePrice: 425.00,
            decimals: 2
        }
    },

    TIMEFRAMES: {
        '1': '1 Menit',
        '5': '5 Menit',
        '15': '15 Menit',
        '60': '1 Jam (1H)',
        '240': '4 Jam (4H)',
        'D': '1 Hari (1D)',
        'W': '1 Minggu (1W)'
    }
};

// Global State object
const state = {
    currentSymbol: CONFIG.DEFAULT_SYMBOL,
    currentTimeframe: CONFIG.DEFAULT_TIMEFRAME,
    apiKey: localStorage.getItem(CONFIG.STORAGE_KEYS.API_KEY) || '',
    model: localStorage.getItem(CONFIG.STORAGE_KEYS.MODEL) || CONFIG.DEFAULT_MODEL,
    riskProfile: localStorage.getItem(CONFIG.STORAGE_KEYS.RISK_PROFILE) || CONFIG.DEFAULT_RISK_PROFILE,
    technicalData: null,
    latestNews: [],
    newsSentiment: null,
    chatHistory: []
};
