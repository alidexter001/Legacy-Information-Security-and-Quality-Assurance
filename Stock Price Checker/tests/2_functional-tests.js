const chaiHttp = require('chai-http');
const chai = require('chai');
const assert = chai.assert;
const server = require('../server');

chai.use(chaiHttp);

suite('Functional Tests', function() {
  this.timeout(15000);

  // Test 1: Viewing one stock
  test('Viewing one stock', function(done) {
    chai.request(server)
      .get('/api/stock-prices')
      .query({ stock: 'GOOG' })
      .end(function(err, res) {
        assert.equal(res.status, 200);
        assert.property(res.body, 'stockData');
        assert.property(res.body.stockData, 'stock');
        assert.property(res.body.stockData, 'price');
        assert.property(res.body.stockData, 'likes');
        assert.isString(res.body.stockData.stock);
        assert.isNumber(res.body.stockData.price);
        assert.isNumber(res.body.stockData.likes);
        done();
      });
  });

  // Test 2: Viewing one stock and liking it
  test('Viewing one stock and liking it', function(done) {
    chai.request(server)
      .get('/api/stock-prices')
      .query({ stock: 'GOOG', like: true })
      .end(function(err, res) {
        assert.equal(res.status, 200);
        assert.property(res.body, 'stockData');
        assert.equal(res.body.stockData.stock, 'GOOG');
        assert.isNumber(res.body.stockData.price);
        assert.isNumber(res.body.stockData.likes);
        assert.isAtLeast(res.body.stockData.likes, 1);
        done();
      });
  });

  // Test 3: An existing total may include likes from other clients.
  test('Viewing the same stock and liking it again', async function() {
    const likeGoog = () => chai.request(server)
      .get('/api/stock-prices')
      .query({ stock: 'GOOG', like: true });

    const first = await likeGoog();
    assert.equal(first.status, 200);
    assert.equal(first.body.stockData.stock, 'GOOG');
    assert.isNumber(first.body.stockData.likes);
    assert.isAtLeast(first.body.stockData.likes, 1);

    const repeat = await likeGoog();
    assert.equal(repeat.status, 200);
    assert.equal(repeat.body.stockData.stock, 'GOOG');
    assert.isNumber(repeat.body.stockData.likes);
    assert.strictEqual(repeat.body.stockData.likes, first.body.stockData.likes);
  });

  // Test 4: Viewing two stocks
  test('Viewing two stocks', function(done) {
    chai.request(server)
      .get('/api/stock-prices')
      .query({ stock: ['GOOG', 'MSFT'] })
      .end(function(err, res) {
        assert.equal(res.status, 200);
        assert.property(res.body, 'stockData');
        assert.isArray(res.body.stockData);
        assert.lengthOf(res.body.stockData, 2);
        res.body.stockData.forEach(function(data) {
          assert.property(data, 'stock');
          assert.property(data, 'price');
          assert.property(data, 'rel_likes');
          assert.isNumber(data.rel_likes);
        });
        done();
      });
  });

  // Test 5: Viewing two stocks and liking them
  test('Viewing two stocks and liking them', function(done) {
    chai.request(server)
      .get('/api/stock-prices')
      .query({ stock: ['GOOG', 'MSFT'], like: true })
      .end(function(err, res) {
        assert.equal(res.status, 200);
        assert.property(res.body, 'stockData');
        assert.isArray(res.body.stockData);
        assert.lengthOf(res.body.stockData, 2);
        res.body.stockData.forEach(function(data) {
          assert.property(data, 'stock');
          assert.property(data, 'price');
          assert.property(data, 'rel_likes');
          assert.isNumber(data.rel_likes);
        });
        done();
      });
  });

});
