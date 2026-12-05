const ObjectId = require('mongodb').ObjectId;

module.exports = function (app) {

  // POST /api/books - create a new book
  app.route('/api/books')
    .post(function (req, res) {
      const title = req.body.title;
      if (!title) {
        return res.type('text').send('missing required field title');
      }
      const collection = req.libraryDb.collection('books');
      collection.insertOne({ title: title, comments: [] }, function(err, doc) {
        if (err) {
          return res.json({ error: 'could not add book' });
        }
        res.json({ _id: doc.insertedId, title: title, comments: [] });
      });
    })

    // GET /api/books - retrieve all books
    .get(function (req, res) {
      const collection = req.libraryDb.collection('books');
      collection.find({}).toArray(function(err, docs) {
        if (err) {
          return res.json({ error: 'could not get books' });
        }
        const books = docs.map(function(book) {
          return {
            _id: book._id,
            title: book.title,
            commentcount: book.comments ? book.comments.length : 0
          };
        });
        res.json(books);
      });
    })

    // DELETE /api/books - delete all books
    .delete(function (req, res) {
      const collection = req.libraryDb.collection('books');
      collection.deleteMany({}, function(err, result) {
        if (err) {
          return res.json({ error: 'could not delete books' });
        }
        res.type('text').send('complete delete successful');
      });
    });

  // POST /api/books/:id - add a comment to a book
  app.route('/api/books/:id')
    .post(function (req, res) {
      const bookid = req.params.id;
      const comment = req.body.comment;
      if (!comment) {
        return res.type('text').send('missing required field comment');
      }
      if (!ObjectId.isValid(bookid)) {
        return res.type('text').send('no book exists');
      }
      const collection = req.libraryDb.collection('books');
      collection.findOneAndUpdate(
        { _id: new ObjectId(bookid) },
        { $push: { comments: comment } },
        { returnDocument: 'after' },
        function(err, doc) {
          if (err || !doc.value) {
            return res.type('text').send('no book exists');
          }
          res.json({
            _id: doc.value._id,
            title: doc.value.title,
            comments: doc.value.comments
          });
        }
      );
    })

    // GET /api/books/:id - retrieve a single book with comments
    .get(function (req, res) {
      const bookid = req.params.id;
      if (!ObjectId.isValid(bookid)) {
        return res.type('text').send('no book exists');
      }
      const collection = req.libraryDb.collection('books');
      collection.findOne({ _id: new ObjectId(bookid) }, function(err, doc) {
        if (err || !doc) {
          return res.type('text').send('no book exists');
        }
        res.json({
          _id: doc._id,
          title: doc.title,
          comments: doc.comments || [],
          commentcount: (doc.comments || []).length
        });
      });
    })

    // DELETE /api/books/:id - delete a single book
    .delete(function (req, res) {
      const bookid = req.params.id;
      if (!ObjectId.isValid(bookid)) {
        return res.type('text').send('no book exists');
      }
      const collection = req.libraryDb.collection('books');
      collection.findOneAndDelete({ _id: new ObjectId(bookid) }, function(err, doc) {
        if (err || !doc.value) {
          return res.type('text').send('no book exists');
        }
        res.type('text').send('delete successful');
      });
    });
};
