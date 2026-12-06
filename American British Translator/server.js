const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const api = require('./routes/api');

let helmet;
try {
  helmet = require('helmet');
} catch (e) {
  helmet = null;
}

const app = express();

if (helmet) {
  app.use(helmet());
}
app.use(cors());
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());

app.use('/api', api);

app.get('/', (req, res) => {
  res.sendFile(process.cwd() + '/views/index.html');
});

app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

const PORT = process.env.PORT || 3000;
const listener = app.listen(PORT, () => {
  console.log('Your app is listening on port ' + listener.address().port);
});

module.exports = app;
