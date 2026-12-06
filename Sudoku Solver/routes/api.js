'use strict';

const SudokuSolver = require('../controllers/sudoku-solver.js');

module.exports = function (app) {

  let solver = new SudokuSolver();

  app.route('/api/check')
    .post((req, res) => {

      const { puzzle, coordinate, value } = req.body;

      // Check for missing fields
      if (puzzle === undefined || coordinate === undefined || value === undefined) {
        return res.json({ error: 'Required field(s) missing' });
      }

      // Validate puzzle characters
      if (typeof puzzle !== 'string' || !/^[1-9.]*$/.test(puzzle)) {
        return res.json({ error: 'Invalid characters in puzzle' });
      }

      // Validate puzzle length
      if (puzzle.length !== 81) {
        return res.json({ error: 'Expected puzzle to be 81 characters long' });
      }

      // Validate coordinate
      const coordMatch = String(coordinate).match(/^([A-I])([1-9])$/);
      if (!coordMatch) {
        return res.json({ error: 'Invalid coordinate' });
      }

      const row = coordMatch[1].charCodeAt(0) - 'A'.charCodeAt(0);
      const column = parseInt(coordMatch[2]) - 1;

      // Validate value
      const valueStr = String(value);
      if (!/^[1-9]$/.test(valueStr)) {
        return res.json({ error: 'Invalid value' });
      }

      // Check if value is already placed at that coordinate
      const grid = puzzle.split('');
      if (grid[row * 9 + column] === valueStr) {
        return res.json({ valid: true });
      }

      // Check for conflicts
      const conflicts = [];
      if (!solver.checkRowPlacement(puzzle, row, column, valueStr)) conflicts.push('row');
      if (!solver.checkColPlacement(puzzle, row, column, valueStr)) conflicts.push('column');
      if (!solver.checkRegionPlacement(puzzle, row, column, valueStr)) conflicts.push('region');

      if (conflicts.length > 0) {
        return res.json({ valid: false, conflict: conflicts });
      }

      return res.json({ valid: true });
    });

  app.route('/api/solve')
    .post((req, res) => {

      const { puzzle } = req.body;

      // Check for missing field
      if (puzzle === undefined) {
        return res.json({ error: 'Required field missing' });
      }

      // Validate puzzle characters
      if (typeof puzzle !== 'string' || !/^[1-9.]*$/.test(puzzle)) {
        return res.json({ error: 'Invalid characters in puzzle' });
      }

      // Validate puzzle length
      if (puzzle.length !== 81) {
        return res.json({ error: 'Expected puzzle to be 81 characters long' });
      }

      // Try to solve
      const solution = solver.solve(puzzle);
      if (!solution) {
        return res.json({ error: 'Puzzle cannot be solved' });
      }

      return res.json({ solution });
    });
};
