const chaiHttp = require('chai-http');
const chai = require('chai');
const assert = chai.assert;
const server = require('../server');

chai.use(chaiHttp);

suite('Functional Tests', function() {
  let issueIdAllFields;
  let issueIdRequiredOnly;
  const projectName = 'testproject';

  // Test 1: Create an issue with every field
  test('Create an issue with every field', function(done) {
    chai.request(server)
      .post(`/api/issues/${projectName}`)
      .send({
        issue_title: 'Test Title',
        issue_text: 'Test Text',
        created_by: 'Test User',
        assigned_to: 'Assigned User',
        status_text: 'In Progress'
      })
      .end(function(err, res) {
        assert.equal(res.status, 200);
        assert.equal(res.body.issue_title, 'Test Title');
        assert.equal(res.body.issue_text, 'Test Text');
        assert.equal(res.body.created_by, 'Test User');
        assert.equal(res.body.assigned_to, 'Assigned User');
        assert.equal(res.body.status_text, 'In Progress');
        assert.equal(res.body.open, true);
        assert.property(res.body, 'created_on');
        assert.property(res.body, 'updated_on');
        assert.property(res.body, '_id');
        issueIdAllFields = res.body._id;
        done();
      });
  });

  // Test 2: Create an issue with only required fields
  test('Create an issue with only required fields', function(done) {
    chai.request(server)
      .post(`/api/issues/${projectName}`)
      .send({
        issue_title: 'Required Only Title',
        issue_text: 'Required Only Text',
        created_by: 'Required User'
      })
      .end(function(err, res) {
        assert.equal(res.status, 200);
        assert.equal(res.body.issue_title, 'Required Only Title');
        assert.equal(res.body.issue_text, 'Required Only Text');
        assert.equal(res.body.created_by, 'Required User');
        assert.equal(res.body.assigned_to, '');
        assert.equal(res.body.status_text, '');
        assert.equal(res.body.open, true);
        assert.property(res.body, 'created_on');
        assert.property(res.body, 'updated_on');
        assert.property(res.body, '_id');
        issueIdRequiredOnly = res.body._id;
        done();
      });
  });

  // Test 3: Create an issue with missing required fields
  test('Create an issue with missing required fields', function(done) {
    chai.request(server)
      .post(`/api/issues/${projectName}`)
      .send({
        issue_title: 'Missing Text'
      })
      .end(function(err, res) {
        assert.equal(res.status, 200);
        assert.deepEqual(res.body, { error: 'required field(s) missing' });
        done();
      });
  });

  // Test 4: View issues on a project
  test('View issues on a project', function(done) {
    chai.request(server)
      .get(`/api/issues/${projectName}`)
      .end(function(err, res) {
        assert.equal(res.status, 200);
        assert.isArray(res.body);
        assert.isAtLeast(res.body.length, 2);
        done();
      });
  });

  // Test 5: View issues on a project with one filter
  test('View issues on a project with one filter', function(done) {
    chai.request(server)
      .get(`/api/issues/${projectName}?open=true`)
      .end(function(err, res) {
        assert.equal(res.status, 200);
        assert.isArray(res.body);
        res.body.forEach(issue => {
          assert.equal(issue.open, true);
        });
        done();
      });
  });

  // Test 6: View issues on a project with multiple filters
  test('View issues on a project with multiple filters', function(done) {
    chai.request(server)
      .get(`/api/issues/${projectName}?open=true&created_by=Test User`)
      .end(function(err, res) {
        assert.equal(res.status, 200);
        assert.isArray(res.body);
        res.body.forEach(issue => {
          assert.equal(issue.open, true);
          assert.equal(issue.created_by, 'Test User');
        });
        done();
      });
  });

  // Test 7: Update one field on an issue
  test('Update one field on an issue', function(done) {
    chai.request(server)
      .put(`/api/issues/${projectName}`)
      .send({
        _id: issueIdAllFields,
        status_text: 'Completed'
      })
      .end(function(err, res) {
        assert.equal(res.status, 200);
        assert.deepEqual(res.body, { result: 'successfully updated', _id: issueIdAllFields });
        done();
      });
  });

  // Test 8: Update multiple fields on an issue
  test('Update multiple fields on an issue', function(done) {
    chai.request(server)
      .put(`/api/issues/${projectName}`)
      .send({
        _id: issueIdAllFields,
        issue_title: 'Updated Title',
        assigned_to: 'New Assignee'
      })
      .end(function(err, res) {
        assert.equal(res.status, 200);
        assert.deepEqual(res.body, { result: 'successfully updated', _id: issueIdAllFields });
        done();
      });
  });

  // Test 9: Update an issue with missing _id
  test('Update an issue with missing _id', function(done) {
    chai.request(server)
      .put(`/api/issues/${projectName}`)
      .send({
        issue_title: 'No ID Title'
      })
      .end(function(err, res) {
        assert.equal(res.status, 200);
        assert.deepEqual(res.body, { error: 'missing _id' });
        done();
      });
  });

  // Test 10: Update an issue with no fields to update
  test('Update an issue with no fields to update', function(done) {
    chai.request(server)
      .put(`/api/issues/${projectName}`)
      .send({
        _id: issueIdAllFields
      })
      .end(function(err, res) {
        assert.equal(res.status, 200);
        assert.deepEqual(res.body, { error: 'no update field(s) sent', _id: issueIdAllFields });
        done();
      });
  });

  // Test 11: Update an issue with an invalid _id
  test('Update an issue with an invalid _id', function(done) {
    chai.request(server)
      .put(`/api/issues/${projectName}`)
      .send({
        _id: 'invalid_id_12345',
        issue_title: 'Should Not Update'
      })
      .end(function(err, res) {
        assert.equal(res.status, 200);
        assert.deepEqual(res.body, { error: 'could not update', _id: 'invalid_id_12345' });
        done();
      });
  });

  // Test 12: Delete an issue
  test('Delete an issue', function(done) {
    chai.request(server)
      .delete(`/api/issues/${projectName}`)
      .send({
        _id: issueIdRequiredOnly
      })
      .end(function(err, res) {
        assert.equal(res.status, 200);
        assert.deepEqual(res.body, { result: 'successfully deleted', _id: issueIdRequiredOnly });
        done();
      });
  });

  // Test 13: Delete an issue with an invalid _id
  test('Delete an issue with an invalid _id', function(done) {
    chai.request(server)
      .delete(`/api/issues/${projectName}`)
      .send({
        _id: 'invalid_id_67890'
      })
      .end(function(err, res) {
        assert.equal(res.status, 200);
        assert.deepEqual(res.body, { error: 'could not delete', _id: 'invalid_id_67890' });
        done();
      });
  });

  // Test 14: Delete an issue with missing _id
  test('Delete an issue with missing _id', function(done) {
    chai.request(server)
      .delete(`/api/issues/${projectName}`)
      .send({})
      .end(function(err, res) {
        assert.equal(res.status, 200);
        assert.deepEqual(res.body, { error: 'missing _id' });
        done();
      });
  });
});
