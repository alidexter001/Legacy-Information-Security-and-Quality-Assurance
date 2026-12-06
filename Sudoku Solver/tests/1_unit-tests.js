const chai = require('chai');
const assert = chai.assert;

const Solver = require('../controllers/sudoku-solver.js');
let solver;

suite('Unit Tests', () => {

  suiteSetup(() => {
    solver = new Solver();
  });

  const validPuzzle = '1.5..2.84..63.12.7.2..5.....9..1....8.2.3674.3.7.2..9.47...8..1..16....926914.37.';
  const expectedSolution = '135762984946381257728459613694517832812936745357824196473298561581673429269145378';
  const dots81 = '.'.repeat(81);

  test('Logic handles a valid puzzle string of 81 characters', () => {
    assert.isTrue(solver.validate(validPuzzle));
  });

  test('Logic handles a puzzle string with invalid characters (not 1-9 or .)', () => {
    const invalidChars = validPuzzle.slice(0, 80) + 'a';
    assert.isFalse(solver.validate(invalidChars));
  });

  test('Logic handles a puzzle string that is not 81 characters in length', () => {
    assert.isFalse(solver.validate('1.5..2.84'));
    assert.isFalse(solver.validate(validPuzzle + 'extra'));
  });

  test('Logic handles a valid row placement', () => {
    const puzzle = '5........' + '.'.repeat(72);
    assert.isTrue(solver.checkRowPlacement(puzzle, 0, 1, '3'));
  });

  test('Logic handles an invalid row placement', () => {
    const puzzle = '5........' + '.'.repeat(72);
    assert.isFalse(solver.checkRowPlacement(puzzle, 0, 1, '5'));
  });

  test('Logic handles a valid column placement', () => {
    const puzzle = '5........' + '.'.repeat(72);
    assert.isTrue(solver.checkColPlacement(puzzle, 1, 0, '3'));
  });

  test('Logic handles an invalid column placement', () => {
    const puzzle = '5........' + '.'.repeat(72);
    assert.isFalse(solver.checkColPlacement(puzzle, 1, 0, '5'));
  });

  test('Logic handles a valid region (3x3 grid) placement', () => {
    const puzzle = '5........' + '.'.repeat(72);
    assert.isTrue(solver.checkRegionPlacement(puzzle, 0, 1, '3'));
  });

  test('Logic handles an invalid region (3x3 grid) placement', () => {
    const puzzle = '5........' + '.'.repeat(72);
    assert.isFalse(solver.checkRegionPlacement(puzzle, 0, 1, '5'));
  });

  test('Valid puzzle strings pass the solver', () => {
    const solution = solver.solve(validPuzzle);
    assert.isNotNull(solution);
    assert.strictEqual(solution.length, 81);
  });

  test('Invalid puzzle strings fail the solver', () => {
    const unsolvable = '111111111222222222333333333444444444555555555666666666777777777888888888999999999';
    assert.isNull(solver.solve(unsolvable));
  });

  test('Solver returns the expected solution for an incomplete puzzle', () => {
    assert.strictEqual(solver.solve(validPuzzle), expectedSolution);
  });

});
