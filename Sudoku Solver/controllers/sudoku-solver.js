class SudokuSolver {

  validate(puzzleString) {
    if (typeof puzzleString !== 'string') return false;
    return puzzleString.length === 81 && /^[1-9.]+$/.test(puzzleString);
  }

  checkRowPlacement(puzzleString, row, column, value) {
    for (let col = 0; col < 9; col++) {
      if (col !== column && puzzleString[row * 9 + col] === value) return false;
    }
    return true;
  }

  checkColPlacement(puzzleString, row, column, value) {
    for (let r = 0; r < 9; r++) {
      if (r !== row && puzzleString[r * 9 + column] === value) return false;
    }
    return true;
  }

  checkRegionPlacement(puzzleString, row, column, value) {
    const startRow = Math.floor(row / 3) * 3;
    const startCol = Math.floor(column / 3) * 3;
    for (let r = startRow; r < startRow + 3; r++) {
      for (let c = startCol; c < startCol + 3; c++) {
        if ((r !== row || c !== column) && puzzleString[r * 9 + c] === value) return false;
      }
    }
    return true;
  }

  isValidPuzzle(puzzleString) {
    for (let i = 0; i < 81; i++) {
      if (puzzleString[i] === '.') continue;
      const row = Math.floor(i / 9);
      const col = i % 9;
      const value = puzzleString[i];
      if (!this.checkRowPlacement(puzzleString, row, col, value)) return false;
      if (!this.checkColPlacement(puzzleString, row, col, value)) return false;
      if (!this.checkRegionPlacement(puzzleString, row, col, value)) return false;
    }
    return true;
  }

  solve(puzzleString) {
    if (!this.validate(puzzleString)) return null;
    if (!this.isValidPuzzle(puzzleString)) return null;
    const grid = puzzleString.split('');
    if (this.solveGrid(grid, 0)) {
      return grid.join('');
    }
    return null;
  }

  solveGrid(grid, pos) {
    if (pos === 81) return true;
    const row = Math.floor(pos / 9);
    const col = pos % 9;
    if (grid[pos] !== '.') return this.solveGrid(grid, pos + 1);
    for (let v = 1; v <= 9; v++) {
      const value = String(v);
      if (this.checkRowPlacement(grid.join(''), row, col, value) &&
          this.checkColPlacement(grid.join(''), row, col, value) &&
          this.checkRegionPlacement(grid.join(''), row, col, value)) {
        grid[pos] = value;
        if (this.solveGrid(grid, pos + 1)) return true;
        grid[pos] = '.';
      }
    }
    return false;
  }
}

module.exports = SudokuSolver;
