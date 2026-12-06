const chaiHttp = require('chai-http');
const chai = require('chai');
const assert = chai.assert;
const server = require('../server');

chai.use(chaiHttp);

suite('Functional Tests', function() {

  // Test 5: Creating a new thread
  test('Creating a new thread: POST /api/threads/{board}', function(done) {
    chai.request(server)
      .post('/api/threads/test')
      .send({ text: 'Test thread text', delete_password: 'password123' })
      .end(function(err, res) {
        assert.equal(res.status, 200);
        assert.property(res.body, '_id');
        assert.property(res.body, 'text');
        assert.property(res.body, 'created_on');
        assert.property(res.body, 'bumped_on');
        assert.property(res.body, 'replies');
        assert.equal(res.body.text, 'Test thread text');
        // Sensitive fields should not be sent to client
        assert.notProperty(res.body, 'reported');
        assert.notProperty(res.body, 'delete_password');
        done();
      });
  });

  // Test 7: Viewing the 10 most recent threads with 3 replies each
  test('Viewing the 10 most recent threads with 3 replies each: GET /api/threads/{board}', function(done) {
    chai.request(server)
      .get('/api/threads/test')
      .end(function(err, res) {
        assert.equal(res.status, 200);
        assert.isArray(res.body);
        assert.isAtMost(res.body.length, 10);
        res.body.forEach(function(thread) {
          assert.property(thread, '_id');
          assert.property(thread, 'text');
          assert.property(thread, 'created_on');
          assert.property(thread, 'bumped_on');
          assert.property(thread, 'replies');
          assert.isAtMost(thread.replies.length, 3);
          // Sensitive fields should not be sent to client
          assert.notProperty(thread, 'reported');
          assert.notProperty(thread, 'delete_password');
          thread.replies.forEach(function(reply) {
            assert.property(reply, '_id');
            assert.property(reply, 'text');
            assert.property(reply, 'created_on');
            assert.property(reply, 'reported');
            assert.notProperty(reply, 'delete_password');
          });
        });
        done();
      });
  });

  // Test 9: Deleting a thread with the incorrect password
  test('Deleting a thread with the incorrect password: DELETE /api/threads/{board}', function(done) {
    chai.request(server)
      .post('/api/threads/test')
      .send({ text: 'Thread to delete with wrong password', delete_password: 'correctpass' })
      .end(function(err, res) {
        const threadId = res.body._id;
        chai.request(server)
          .delete('/api/threads/test')
          .send({ thread_id: threadId, delete_password: 'wrongpass' })
          .end(function(err, res) {
            assert.equal(res.status, 200);
            assert.equal(res.text, 'incorrect password');
            done();
          });
      });
  });

  // Test 9: Deleting a thread with the correct password
  test('Deleting a thread with the correct password: DELETE /api/threads/{board}', function(done) {
    chai.request(server)
      .post('/api/threads/test')
      .send({ text: 'Thread to delete with correct password', delete_password: 'correctpass' })
      .end(function(err, res) {
        const threadId = res.body._id;
        chai.request(server)
          .delete('/api/threads/test')
          .send({ thread_id: threadId, delete_password: 'correctpass' })
          .end(function(err, res) {
            assert.equal(res.status, 200);
            assert.equal(res.text, 'success');
            done();
          });
      });
  });

  // Test 11: Reporting a thread
  test('Reporting a thread: PUT /api/threads/{board}', function(done) {
    chai.request(server)
      .post('/api/threads/test')
      .send({ text: 'Thread to report', delete_password: 'password123' })
      .end(function(err, res) {
        const threadId = res.body._id;
        chai.request(server)
          .put('/api/threads/test')
          .send({ thread_id: threadId })
          .end(function(err, res) {
            assert.equal(res.status, 200);
            assert.equal(res.text, 'reported');
            done();
          });
      });
  });

  // Test 6: Creating a new reply
  test('Creating a new reply: POST /api/replies/{board}', function(done) {
    chai.request(server)
      .post('/api/threads/test')
      .send({ text: 'Thread for reply test', delete_password: 'password123' })
      .end(function(err, res) {
        const threadId = res.body._id;
        chai.request(server)
          .post('/api/replies/test')
          .send({ thread_id: threadId, text: 'Test reply text', delete_password: 'replypass' })
          .end(function(err, res) {
            assert.equal(res.status, 200);
            assert.property(res.body, '_id');
            done();
          });
      });
  });

  // Test 8: Viewing a single thread with all replies
  test('Viewing a single thread with all replies: GET /api/replies/{board}', function(done) {
    chai.request(server)
      .post('/api/threads/test')
      .send({ text: 'Thread for full view', delete_password: 'password123' })
      .end(function(err, res) {
        const threadId = res.body._id;
        chai.request(server)
          .get('/api/replies/test')
          .query({ thread_id: threadId })
          .end(function(err, res) {
            assert.equal(res.status, 200);
            assert.property(res.body, '_id');
            assert.property(res.body, 'text');
            assert.property(res.body, 'created_on');
            assert.property(res.body, 'bumped_on');
            assert.property(res.body, 'replies');
            assert.isArray(res.body.replies);
            // Sensitive fields should not be sent to client
            assert.notProperty(res.body, 'reported');
            assert.notProperty(res.body, 'delete_password');
            res.body.replies.forEach(function(reply) {
              assert.property(reply, '_id');
              assert.property(reply, 'text');
              assert.property(reply, 'created_on');
              assert.property(reply, 'reported');
              assert.notProperty(reply, 'delete_password');
            });
            done();
          });
      });
  });

  // Test 10: Deleting a reply with the incorrect password
  test('Deleting a reply with the incorrect password: DELETE /api/replies/{board}', function(done) {
    chai.request(server)
      .post('/api/threads/test')
      .send({ text: 'Thread for reply delete test', delete_password: 'password123' })
      .end(function(err, res) {
        const threadId = res.body._id;
        chai.request(server)
          .post('/api/replies/test')
          .send({ thread_id: threadId, text: 'Reply to delete wrong pass', delete_password: 'correctreplypass' })
          .end(function(err, res) {
            const replyId = res.body._id;
            chai.request(server)
              .delete('/api/replies/test')
              .send({ thread_id: threadId, reply_id: replyId, delete_password: 'wrongpass' })
              .end(function(err, res) {
                assert.equal(res.status, 200);
                assert.equal(res.text, 'incorrect password');
                done();
              });
          });
      });
  });

  // Test 10: Deleting a reply with the correct password
  test('Deleting a reply with the correct password: DELETE /api/replies/{board}', function(done) {
    chai.request(server)
      .post('/api/threads/test')
      .send({ text: 'Thread for reply delete test', delete_password: 'password123' })
      .end(function(err, res) {
        const threadId = res.body._id;
        chai.request(server)
          .post('/api/replies/test')
          .send({ thread_id: threadId, text: 'Reply to delete correct pass', delete_password: 'correctreplypass' })
          .end(function(err, res) {
            const replyId = res.body._id;
            chai.request(server)
              .delete('/api/replies/test')
              .send({ thread_id: threadId, reply_id: replyId, delete_password: 'correctreplypass' })
              .end(function(err, res) {
                assert.equal(res.status, 200);
                assert.equal(res.text, 'success');
                done();
              });
          });
      });
  });

  // Test 12: Reporting a reply
  test('Reporting a reply: PUT /api/replies/{board}', function(done) {
    chai.request(server)
      .post('/api/threads/test')
      .send({ text: 'Thread for reply report test', delete_password: 'password123' })
      .end(function(err, res) {
        const threadId = res.body._id;
        chai.request(server)
          .post('/api/replies/test')
          .send({ thread_id: threadId, text: 'Reply to report', delete_password: 'password123' })
          .end(function(err, res) {
            const replyId = res.body._id;
            chai.request(server)
              .put('/api/replies/test')
              .send({ thread_id: threadId, reply_id: replyId })
              .end(function(err, res) {
                assert.equal(res.status, 200);
                assert.equal(res.text, 'reported');
                done();
              });
          });
      });
  });

});
