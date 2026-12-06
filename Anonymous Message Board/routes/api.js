'use strict';

const ObjectId = require('mongodb').ObjectId;

module.exports = function (app) {

  // Helper: sanitize a thread document for the client (remove sensitive fields)
  function sanitizeThread(thread) {
    return {
      _id: thread._id,
      text: thread.text,
      created_on: thread.created_on,
      bumped_on: thread.bumped_on,
      replies: thread.replies.map(rep => ({
        _id: rep._id,
        text: rep.text,
        created_on: rep.created_on,
        reported: rep.reported
      }))
    };
  }

  // ============================================================
  // POST /api/threads/:board  - Create a new thread
  // ============================================================
  app.route('/api/threads/:board')
    .post(function (req, res) {
      const board = req.params.board;
      const text = req.body.text;
      const delete_password = req.body.delete_password;
      const now = new Date();

      const thread = {
        _id: new ObjectId(),
        text: text,
        created_on: now,
        bumped_on: now,
        reported: false,
        delete_password: delete_password,
        replies: []
      };

      req.db.collection(board).insertOne(thread, function (err, result) {
        if (err) {
          console.error(err);
          return res.status(500).send('Error creating thread');
        }
        res.json(sanitizeThread(thread));
      });
    })

    // ============================================================
    // GET /api/threads/:board  - View 10 most recent threads with 3 replies each
    // ============================================================
    .get(function (req, res) {
      const board = req.params.board;

      req.db.collection(board)
        .find({})
        .sort({ bumped_on: -1 })
        .limit(10)
        .toArray(function (err, threads) {
          if (err) {
            console.error(err);
            return res.status(500).send('Error fetching threads');
          }

          const sanitized = threads.map(thread => {
            // Get only the 3 most recent replies
            const recentReplies = thread.replies
              .slice()
              .sort((a, b) => new Date(b.created_on) - new Date(a.created_on))
              .slice(0, 3);

            return {
              _id: thread._id,
              text: thread.text,
              created_on: thread.created_on,
              bumped_on: thread.bumped_on,
              replies: recentReplies.map(rep => ({
                _id: rep._id,
                text: rep.text,
                created_on: rep.created_on,
                reported: rep.reported
              }))
            };
          });

          res.json(sanitized);
        });
    })

    // ============================================================
    // DELETE /api/threads/:board  - Delete a thread
    // ============================================================
    .delete(function (req, res) {
      const board = req.params.board;
      const thread_id = req.body.thread_id;
      const delete_password = req.body.delete_password;

      if (!ObjectId.isValid(thread_id)) {
        return res.send('incorrect password');
      }

      req.db.collection(board).findOne({ _id: new ObjectId(thread_id) }, function (err, thread) {
        if (err || !thread) {
          return res.send('incorrect password');
        }

        if (thread.delete_password !== delete_password) {
          return res.send('incorrect password');
        }

        req.db.collection(board).deleteOne({ _id: new ObjectId(thread_id) }, function (err, result) {
          if (err) {
            console.error(err);
            return res.status(500).send('Error deleting thread');
          }
          res.send('success');
        });
      });
    })

    // ============================================================
    // PUT /api/threads/:board  - Report a thread
    // ============================================================
    .put(function (req, res) {
      const board = req.params.board;
      const thread_id = req.body.thread_id;

      if (!ObjectId.isValid(thread_id)) {
        return res.send('reported');
      }

      req.db.collection(board).updateOne(
        { _id: new ObjectId(thread_id) },
        { $set: { reported: true } },
        function (err, result) {
          if (err) {
            console.error(err);
            return res.status(500).send('Error reporting thread');
          }
          res.send('reported');
        }
      );
    });

  // ============================================================
  // POST /api/replies/:board  - Create a new reply
  // ============================================================
  app.route('/api/replies/:board')
    .post(function (req, res) {
      const board = req.params.board;
      const thread_id = req.body.thread_id;
      const text = req.body.text;
      const delete_password = req.body.delete_password;
      const now = new Date();

      const reply = {
        _id: new ObjectId(),
        text: text,
        created_on: now,
        delete_password: delete_password,
        reported: false
      };

      if (!ObjectId.isValid(thread_id)) {
        return res.status(400).send('Invalid thread id');
      }

      req.db.collection(board).updateOne(
        { _id: new ObjectId(thread_id) },
        {
          $push: { replies: reply },
          $set: { bumped_on: now }
        },
        function (err, result) {
          if (err) {
            console.error(err);
            return res.status(500).send('Error creating reply');
          }
          // Return the new reply id so tests can reference it
          res.json({ _id: reply._id, thread_id: thread_id });
        }
      );
    })

    // ============================================================
    // GET /api/replies/:board  - View a single thread with all replies
    // ============================================================
    .get(function (req, res) {
      const board = req.params.board;
      const thread_id = req.query.thread_id;

      if (!ObjectId.isValid(thread_id)) {
        return res.status(400).send('Invalid thread id');
      }

      req.db.collection(board).findOne({ _id: new ObjectId(thread_id) }, function (err, thread) {
        if (err || !thread) {
          return res.status(404).send('Thread not found');
        }

        res.json({
          _id: thread._id,
          text: thread.text,
          created_on: thread.created_on,
          bumped_on: thread.bumped_on,
          replies: thread.replies.map(rep => ({
            _id: rep._id,
            text: rep.text,
            created_on: rep.created_on,
            reported: rep.reported
          }))
        });
      });
    })

    // ============================================================
    // DELETE /api/replies/:board  - Delete a reply
    // ============================================================
    .delete(function (req, res) {
      const board = req.params.board;
      const thread_id = req.body.thread_id;
      const reply_id = req.body.reply_id;
      const delete_password = req.body.delete_password;

      if (!ObjectId.isValid(thread_id) || !ObjectId.isValid(reply_id)) {
        return res.send('incorrect password');
      }

      req.db.collection(board).findOne({ _id: new ObjectId(thread_id) }, function (err, thread) {
        if (err || !thread) {
          return res.send('incorrect password');
        }

        const reply = thread.replies.find(rep => rep._id.toString() === reply_id);
        if (!reply || reply.delete_password !== delete_password) {
          return res.send('incorrect password');
        }

        req.db.collection(board).updateOne(
          { _id: new ObjectId(thread_id) },
          { $set: { 'replies.$[elem].text': '[deleted]' } },
          { arrayFilters: [{ 'elem._id': new ObjectId(reply_id) }] },
          function (err, result) {
            if (err) {
              console.error(err);
              return res.status(500).send('Error deleting reply');
            }
            res.send('success');
          }
        );
      });
    })

    // ============================================================
    // PUT /api/replies/:board  - Report a reply
    // ============================================================
    .put(function (req, res) {
      const board = req.params.board;
      const thread_id = req.body.thread_id;
      const reply_id = req.body.reply_id;

      if (!ObjectId.isValid(thread_id) || !ObjectId.isValid(reply_id)) {
        return res.send('reported');
      }

      req.db.collection(board).updateOne(
        { _id: new ObjectId(thread_id), 'replies._id': new ObjectId(reply_id) },
        { $set: { 'replies.$.reported': true } },
        function (err, result) {
          if (err) {
            console.error(err);
            return res.status(500).send('Error reporting reply');
          }
          res.send('reported');
        }
      );
    });

};
