'use strict';
require('dotenv').config();
const express     = require('express');
const bodyParser  = require('body-parser');
const cors        = require('cors');
const MongoClient = require('mongodb').MongoClient;

const apiRoutes         = require('./routes/api.js');
const fccTestingRoutes  = require('./routes/fcctesting.js');
const runner            = require('./test-runner');

const app = express();

app.use('/public', express.static(process.cwd() + '/public'));

// Security headers
// Test 2: Only allow your site to be loaded in an iFrame on your own pages
app.use((req, res, next) => {
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  next();
});
// Test 3: Do not allow DNS prefetching
app.use((req, res, next) => {
  res.setHeader('X-DNS-Prefetch-Control', 'off');
  next();
});
// Test 4: Only allow your site to send the referrer for your own pages
app.use((req, res, next) => {
  res.setHeader('Referrer-Policy', 'same-origin');
  next();
});

app.use(cors({origin: '*'})); //For FCC testing purposes only

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Connect to MongoDB
MongoClient.connect(process.env.DB, { useUnifiedTopology: true })
  .then(client => {
    const db = client.db();

    // Make db accessible to routes
    app.use((req, res, next) => {
      req.db = db;
      next();
    });

    //Sample front-end
    app.route('/b/:board/')
      .get(function (req, res) {
        res.sendFile(process.cwd() + '/views/board.html');
      });
    app.route('/b/:board/:threadid')
      .get(function (req, res) {
        res.sendFile(process.cwd() + '/views/thread.html');
      });

    //Index page (static HTML)
    app.route('/')
      .get(function (req, res) {
        res.sendFile(process.cwd() + '/views/index.html');
      });

    //For FCC testing purposes
    fccTestingRoutes(app);

    //Routing for API
    apiRoutes(app);

    //404 Not Found Middleware
    app.use(function(req, res, next) {
      res.status(404)
        .type('text')
        .send('Not Found');
    });

    //Start our server and tests!
    const listener = app.listen(process.env.PORT || 3000, function () {
      console.log('Your app is listening on port ' + listener.address().port);
      if(process.env.NODE_ENV==='test') {
        console.log('Running Tests...');
        setTimeout(function () {
          try {
            runner.run();
          } catch(e) {
            console.log('Tests are not valid:');
            console.error(e);
          }
        }, 1500);
      }
    });
  })
  .catch(err => {
    console.error('Database connection error:', err);
  });

module.exports = app; //for testing
