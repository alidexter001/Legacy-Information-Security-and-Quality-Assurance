const chai = require('chai');
const chaiHttp = require('chai-http');
const app = require('../server');

chai.use(chaiHttp);
const expect = chai.expect;

suite('Functional Tests', () => {
  test('Translation with text and locale fields: POST request to /api/translate', (done) => {
    chai.request(app)
      .post('/api/translate')
      .send({ text: 'Mangoes are my favorite fruit.', locale: 'american-to-british' })
      .end((err, res) => {
        expect(res).to.have.status(200);
        expect(res.body).to.have.property('text');
        expect(res.body).to.have.property('translation');
        done();
      });
  });

  test('Translation with text and invalid locale field: POST request to /api/translate', (done) => {
    chai.request(app)
      .post('/api/translate')
      .send({ text: 'Mangoes are my favorite fruit.', locale: 'invalid-locale' })
      .end((err, res) => {
        expect(res).to.have.status(200);
        expect(res.body).to.have.property('error', 'Invalid value for locale field');
        done();
      });
  });

  test('Translation with missing text field: POST request to /api/translate', (done) => {
    chai.request(app)
      .post('/api/translate')
      .send({ locale: 'american-to-british' })
      .end((err, res) => {
        expect(res).to.have.status(200);
        expect(res.body).to.have.property('error', 'Required field(s) missing');
        done();
      });
  });

  test('Translation with missing locale field: POST request to /api/translate', (done) => {
    chai.request(app)
      .post('/api/translate')
      .send({ text: 'Mangoes are my favorite fruit.' })
      .end((err, res) => {
        expect(res).to.have.status(200);
        expect(res.body).to.have.property('error', 'Required field(s) missing');
        done();
      });
  });

  test('Translation with empty text: POST request to /api/translate', (done) => {
    chai.request(app)
      .post('/api/translate')
      .send({ text: '', locale: 'american-to-british' })
      .end((err, res) => {
        expect(res).to.have.status(200);
        expect(res.body).to.have.property('error', 'No text to translate');
        done();
      });
  });

  test('Translation with text that needs no translation: POST request to /api/translate', (done) => {
    chai.request(app)
      .post('/api/translate')
      .send({ text: 'Hello world', locale: 'american-to-british' })
      .end((err, res) => {
        expect(res).to.have.status(200);
        expect(res.body).to.have.property('text', 'Hello world');
        expect(res.body).to.have.property('translation', 'Everything looks good to me!');
        done();
      });
  });
});
