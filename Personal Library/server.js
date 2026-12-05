'use strict';

const express     = require('express');
const bodyParser  = require('body-parser');
const cors        = require('cors');
require('dotenv').config();

const { MongoClient } = require('mongodb');
const apiRoutes         = require('./routes/api.js');
const fccTestingRoutes  = require('./routes/fcctesting.js');
const runner            = require('./test-runner');

const app = express();

app.use('/public', express.static(process.cwd() + '/public'));

app.use(cors({origin: '*'})); //USED FOR FCC TESTING PURPOSES ONLY!

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

//Index page (static HTML)
app.route('/')
  .get(function (req, res) {
    res.sendFile(process.cwd() + '/views/index.html');
  });

//For FCC testing purposes
fccTestingRoutes(app);

//Routing for API 
function databaseFailure(err) {
  const errors = [err];
  for (const server of err.reason?.servers?.values?.() || []) {
    if (server.error) errors.push(server.error);
  }
  // Driver messages may contain connection details. Log only diagnostic codes.
  const tags = new Set();
  for (const failure of errors) {
    for (const detail of [failure, failure.cause]) {
      if (!detail) continue;
      for (const value of [detail.name, detail.code, detail.codeName]) {
        if (value != null && /^[A-Za-z0-9_]{1,64}$/.test(String(value))) tags.add(value);
      }
    }
  }
  return Array.from(tags).join(' ') || 'unknown error';
}

let connection;
app.use('/api/books', async function(req, res, next) {
  const uri = process.env.DB || process.env.MONGODB_URI || process.env.MONGO_URI;
  if (!uri) {
    console.error('MongoDB: DB, MONGODB_URI and MONGO_URI are unset.');
    return res.status(503).send('Database connection is not configured');
  }
  try {
    if (!connection) {
      connection = MongoClient.connect(uri, {serverSelectionTimeoutMS: 5000}).catch(function(err) {
        connection = undefined;
        console.error('MongoDB connection failed:', databaseFailure(err));
        throw err;
      });
    }
    const client = await connection;
    req.libraryDb = client.db('fccpersonallib');
  } catch {
    return res.status(503).send('Database unavailable');
  }
  next();
});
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

module.exports = app; //for unit/functional testing
