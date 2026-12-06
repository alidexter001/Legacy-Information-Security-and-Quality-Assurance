'use strict';

const https = require('https');
const { MongoClient } = require('mongodb');

const PROXY_BASE = 'https://stock-price-checker-proxy.freecodecamp.rocks/api/stock-prices';

module.exports = function (app) {
  let db;
  let dbReady = Promise.resolve();

  const mongoUri =
    process.env.DB ||
    process.env.MONGO_URI ||
    process.env.MONGODB_URI ||
    'mongodb://localhost:27017';

  const client = new MongoClient(mongoUri, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
    serverSelectionTimeoutMS: 5000,
    connectTimeoutMS: 5000,
    socketTimeoutMS: 5000,
  });

  // Connect with a timeout so the route always responds
  const connectTimeout = new Promise((_, reject) =>
    setTimeout(() => reject(new Error('MongoDB connection timeout')), 8000)
  );

  dbReady = Promise.race([client.connect(), connectTimeout])
    .then((conn) => {
      db = conn.db('stockchecker');
      console.log('Connected to MongoDB');
    })
    .catch((err) => {
      console.log('MongoDB connection error:', err.message);
      db = null;
    });

  // Anonymize IP address before saving (GDPR compliance)
  function anonymizeIp(ip) {
    if (!ip) return '0.0.0.0';

    // Handle IPv4-mapped IPv6 addresses (::ffff:127.0.0.1 -> 127.0.0.1)
    if (ip.startsWith('::ffff:')) {
      ip = ip.substring(7);
    }

    // Handle IPv6 loopback (::1 -> 127.0.0.0)
    if (ip === '::1') {
      return '127.0.0.0';
    }

    if (ip.includes(':')) {
      // IPv6: keep only the first 4 groups
      return ip.split(':').slice(0, 4).join(':');
    }

    const parts = ip.split('.');
    if (parts.length === 4) {
      parts[3] = '0';
      return parts.join('.');
    }

    return ip;
  }

  // Fetch stock price from the freeCodeCamp proxy API with a hard timeout
  function fetchStockPrice(stock) {
    const url = `${PROXY_BASE}?stock=${encodeURIComponent(stock)}`;
    const timeout = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Request timeout')), 3000)
    );
    const fetch = new Promise((resolve, reject) => {
      const req = https
        .get(url, (res) => {
          let data = '';
          res.on('data', (chunk) => {
            data += chunk;
          });
          res.on('end', () => {
            try {
              resolve(JSON.parse(data));
            } catch (e) {
              reject(new Error('Invalid proxy response'));
            }
          });
        })
        .on('error', reject);
      req.setTimeout(3000, () => req.destroy(new Error('Request timeout')));
    });
    return Promise.race([fetch, timeout]);
  }

  app.route('/api/stock-prices').get(async function (req, res) {
    try {
      await dbReady;
    } catch (e) {
      // ignore, db may be null
    }

    if (!db) {
      return res.status(500).json({ error: 'Database unavailable' });
    }

    // Normalize stock parameter to an array
    const stocks = Array.isArray(req.query.stock)
      ? req.query.stock
      : [req.query.stock];
    const like = req.query.like === true || req.query.like === 'true';
    const ip = anonymizeIp(
      req.ip ||
        req.connection.remoteAddress ||
        req.socket.remoteAddress ||
        '0.0.0.0'
    );

    const stockData = [];

    for (const stock of stocks) {
      const symbol = String(stock).toUpperCase();

      // Fetch current price from the proxy
      let price = 0;
      try {
        const priceData = await fetchStockPrice(symbol);
        price = typeof priceData.price === 'number' ? priceData.price : 0;
      } catch (e) {
        price = 0;
      }

      // Find or create the stock document
      let stockDoc = await db
        .collection('stocks')
        .findOne({ stock: symbol });

      if (!stockDoc) {
        stockDoc = { stock: symbol, likes: 0, ips: [] };
        await db.collection('stocks').insertOne(stockDoc);
      }

      let likes = stockDoc.likes;

      // Handle like: only 1 like per anonymized IP per stock
      if (like && !stockDoc.ips.includes(ip)) {
        likes += 1;
        await db
          .collection('stocks')
          .updateOne(
            { stock: symbol },
            { $set: { likes: likes }, $push: { ips: ip } }
          );
      }

      stockData.push({
        stock: symbol,
        price: price,
        likes: likes,
      });
    }

    if (stockData.length === 1) {
      res.json({ stockData: stockData[0] });
    } else {
      // Two stocks: return rel_likes instead of likes
      const rel0 = stockData[0].likes - stockData[1].likes;
      const rel1 = stockData[1].likes - stockData[0].likes;
      res.json({
        stockData: [
          { stock: stockData[0].stock, price: stockData[0].price, rel_likes: rel0 },
          { stock: stockData[1].stock, price: stockData[1].price, rel_likes: rel1 },
        ],
      });
    }
  });
};
