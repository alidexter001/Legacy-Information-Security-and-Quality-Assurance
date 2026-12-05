/*
 * FCC Personal Library functional tests
 */

const chai = require('chai');
const chaiHttp = require('chai-http');
const server = require('../server');
const ObjectId = require('mongodb').ObjectId;
const assert = chai.assert;

chai.use(chaiHttp);

let testId;

suite('Functional Tests', function() {
  this.timeout(10000);

  suite('POST /api/books -> create a book', function() {
    test('POST a title', async function() {
      const res = await chai.request(server)
        .post('/api/books')
        .send({ title: 'Test Book' });
      assert.equal(res.status, 200);
      assert.property(res.body, '_id');
      assert.equal(res.body.title, 'Test Book');
      assert.isArray(res.body.comments);
      testId = res.body._id;
    });

    test('POST no title', async function() {
      const res = await chai.request(server)
        .post('/api/books')
        .send({});
      assert.equal(res.status, 200);
      assert.equal(res.text, 'missing required field title');
    });
  });

  suite('GET /api/books -> retrieve all books', function() {
    test('GET all books', async function() {
      const res = await chai.request(server)
        .get('/api/books');
      assert.equal(res.status, 200);
      assert.isArray(res.body);
      const book = res.body.find(item => item._id === testId);
      assert.isObject(book);
      assert.property(book, 'commentcount');
      assert.notProperty(book, 'comments');
    });
  });

  suite('GET /api/books/:id -> retrieve a single book', function() {
    test('GET a book by id', async function() {
      const res = await chai.request(server)
        .get('/api/books/' + testId);
      assert.equal(res.status, 200);
      assert.property(res.body, '_id');
      assert.equal(res.body._id, testId);
      assert.property(res.body, 'title');
      assert.property(res.body, 'comments');
      assert.property(res.body, 'commentcount');
    });

    test('GET a book by invalid id', async function() {
      const res = await chai.request(server)
        .get('/api/books/' + new ObjectId());
      assert.equal(res.status, 200);
      assert.equal(res.text, 'no book exists');
    });
  });

  suite('POST /api/books/:id -> add a comment', function() {
    test('POST a comment', async function() {
      const res = await chai.request(server)
        .post('/api/books/' + testId)
        .send({ comment: 'Great read!' });
      assert.equal(res.status, 200);
      assert.property(res.body, '_id');
      assert.property(res.body, 'comments');
      assert.include(res.body.comments, 'Great read!');
    });

    test('POST no comment', async function() {
      const res = await chai.request(server)
        .post('/api/books/' + testId)
        .send({});
      assert.equal(res.status, 200);
      assert.equal(res.text, 'missing required field comment');
    });
  });

  suite('DELETE /api/books/:id -> delete a single book', function() {
    test('DELETE a book by id', async function() {
      const res = await chai.request(server)
        .delete('/api/books/' + testId);
      assert.equal(res.status, 200);
      assert.equal(res.text, 'delete successful');
    });

    test('DELETE a book by invalid id', async function() {
      const res = await chai.request(server)
        .delete('/api/books/notvalid');
      assert.equal(res.status, 200);
      assert.equal(res.text, 'no book exists');
    });
  });

  test('Adding a comment to a missing book', async function() {
    const res = await chai.request(server).post('/api/books/' + new ObjectId()).send({comment:'Hello'});
    assert.equal(res.status, 200);
    assert.equal(res.text, 'no book exists');
  });
});
