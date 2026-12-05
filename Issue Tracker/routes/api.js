'use strict';

// In-memory database: projectName -> Map of _id -> issue object
const db = new Map();
let counter = 0;

function generateId() {
  return String(++counter);
}

function getProjectIssues(project) {
  if (!db.has(project)) {
    db.set(project, new Map());
  }
  return db.get(project);
}

module.exports = function (app) {
  app.route('/api/issues/:project')
    .get(function (req, res) {
      const project = req.params.project;
      const projectIssues = getProjectIssues(project);
      let issues = Array.from(projectIssues.values());

      // Apply filters from query parameters
      const query = req.query;
      if (query && Object.keys(query).length > 0) {
        issues = issues.filter(issue => {
          return Object.entries(query).every(([key, value]) => {
            if (key === 'open') {
              return issue.open === (value === 'true');
            }
            return String(issue[key]) === String(value);
          });
        });
      }

      res.json(issues);
    })

    .post(function (req, res) {
      const project = req.params.project;
      const { issue_title, issue_text, created_by, assigned_to, status_text } = req.body;

      // Validate required fields
      if (!issue_title || !issue_text || !created_by) {
        return res.json({ error: 'required field(s) missing' });
      }

      const now = new Date().toISOString();
      const _id = generateId();

      const issue = {
        _id,
        issue_title,
        issue_text,
        created_by,
        assigned_to: assigned_to || '',
        status_text: status_text || '',
        open: true,
        created_on: now,
        updated_on: now
      };

      getProjectIssues(project).set(_id, issue);
      res.json(issue);
    })

    .put(function (req, res) {
      const project = req.params.project;
      const { _id, ...updateData } = req.body;

      if (!_id) {
        return res.json({ error: 'missing _id' });
      }

      const updateKeys = Object.keys(updateData);
      if (updateKeys.length === 0) {
        return res.json({ error: 'no update field(s) sent', _id: _id });
      }

      const projectIssues = getProjectIssues(project);
      if (!projectIssues.has(_id)) {
        return res.json({ error: 'could not update', _id: _id });
      }

      const issue = projectIssues.get(_id);

      for (const key of updateKeys) {
        if (key === 'open') {
          issue[key] = updateData[key] === 'true' || updateData[key] === true;
        } else {
          issue[key] = updateData[key];
        }
      }

      issue.updated_on = new Date().toISOString();
      projectIssues.set(_id, issue);

      res.json({ result: 'successfully updated', _id: _id });
    })

    .delete(function (req, res) {
      const project = req.params.project;
      const { _id } = req.body;

      if (!_id) {
        return res.json({ error: 'missing _id' });
      }

      const projectIssues = getProjectIssues(project);
      if (!projectIssues.has(_id)) {
        return res.json({ error: 'could not delete', _id: _id });
      }

      projectIssues.delete(_id);
      res.json({ result: 'successfully deleted', _id: _id });
    });
};
