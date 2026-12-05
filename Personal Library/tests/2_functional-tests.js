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

  suite('POST /api/books -> create a book', function() {
    test('POST a title', function(done) {
      chai.request(server)
        .post('/api/books')
        .send({ title: 'Test Book' })
        .end(function(err, res) {
          assert.equal(res.status, 200);
          assert.property(res.body, '_id');
          assert.equal(res.body.title, 'Test Book');
          assert.isArray(res.body.comments);
          testId = res.body._id;
          done();
        });
    });

    test('POST no title', function(done) {
      chai.request(server)
        .post('/api/books')
        .send({})
        .end(function(err, res) {
          assert.equal(res.status, 200);
          assert.equal(res.text, 'missing required field title');
          done();
        });
    });
  });

  suite('GET /api/books -> retrieve all books', function() {
    test('GET all books', function(done) {
      chai.request(server)
        .get('/api/books')
        .end(function(err, res) {
          assert.equal(res.status, 200);
          assert.isArray(res.body);
          if (res.body.length > 0) {
            assert.property(res.body[0], 'commentcount');
            assert.notProperty(res.body[0], 'comments');
          }
          done();
        });
    });
  });

  suite('GET /api/books/:id -> retrieve a single book', function() {
    test('GET a book by id', function(done) {
      chai.request(server)
        .get('/api/books/' + testId)
        .end(function(err, res) {
          assert.equal(res.status, 200);
          assert.property(res.body, '_id');
          assert.equal(res.body._id, testId);
          assert.property(res.body, 'title');
          assert.property(res.body, 'comments');
          assert.property(res.body, 'commentcount');
          done();
        });
    });

    test('GET a book by invalid id', function(done) {
      chai.request(server)
        .get('/api/books/' + new ObjectId())
        .end(function(err, res) {
          assert.equal(res.status, 200);
          assert.equal(res.text, 'no book exists');
          done();
        });
    });
  });

  suite('POST /api/books/:id -> add a comment', function() {
    test('POST a comment', function(done) {
      chai.request(server)
        .post('/api/books/' + testId)
        .send({ comment: 'Great read!' })
        .end(function(err, res) {
          assert.equal(res.status, 200);
          assert.property(res.body, '_id');
          assert.property(res.body, 'comments');
          assert.include(res.body.comments, 'Great read!');
          done();
        });
    });

    test('POST no comment', function(done) {
      chai.request(server)
        .post('/api/books/' + testId)
        .send({})
        .end(function(err, res) {
          assert.equal(res.status, 200);
          assert.equal(res.text, 'missing required field comment');
          done();
        });
    });
  });

  suite('DELETE /api/books/:id -> delete a single book', function() {
    test('DELETE a book by id', function(done) {
      chai.request(server)
        .delete('/api/books/' + testId)
        .end(function(err, res) {
          assert.equal(res.status, 200);
          assert.equal(res.text, 'delete successful');
          done();
        });
    });

    test('DELETE a book by invalid id', function(done) {
      chai.request(server)
        .delete('/api/books/notvalid')
        .end(function(err, res) {
          assert.equal(res.status, 200);
          assert.equal(res.text, 'no book exists');
          done();
        });
    });
  });

  test('Adding a comment to a missing book', async function() {
    const res = await chai.request(server).post('/api/books/' + new ObjectId()).send({comment:'Hello'});
    assert.equal(res.status, 200);
    assert.equal(res.text, 'no book exists');
  });
});
