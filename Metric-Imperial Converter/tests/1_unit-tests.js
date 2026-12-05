const chai = require('chai');
let assert = chai.assert;
const ConvertHandler = require('../controllers/convertHandler.js');

let convertHandler = new ConvertHandler();

suite('Unit Tests', function(){

  suite('Function convertHandler.getNum()', function() {
    
    test('convertHandler should correctly read a whole number input.', function(done) {
      let input = '10L';
      assert.equal(convertHandler.getNum(input), 10);
      done();
    });
    
    test('convertHandler should correctly read a decimal number input.', function(done) {
      let input = '2.5L';
      assert.equal(convertHandler.getNum(input), 2.5);
      done();
    });
    
    test('convertHandler should correctly read a fractional input.', function(done) {
      let input = '1/2L';
      assert.equal(convertHandler.getNum(input), 0.5);
      done();
    });
    
    test('convertHandler should correctly read a fractional input with a decimal.', function(done) {
      let input = '2.5/6L';
      assert.equal(convertHandler.getNum(input), 2.5/6);
      done();
    });
    
    test('convertHandler should correctly return an error on a double-fraction (i.e. 3/2/3).', function(done) {
      let input = '3/2/3L';
      assert.equal(convertHandler.getNum(input), null);
      done();
    });
    
    test('convertHandler should correctly default to a numerical input of 1 when no numerical input is provided.', function(done) {
      let input = 'L';
      assert.equal(convertHandler.getNum(input), 1);
      done();
    });
    
  });

  suite('Function convertHandler.getUnit()', function() {
    
    test('convertHandler should correctly read each valid input unit.', function(done) {
      let validUnits = ['gal','L','mi','lbs','kg','km'];
      validUnits.forEach(function(ele) {
        assert.equal(convertHandler.getUnit('3'+ele), ele);
      });
      done();
    });
    
    test('convertHandler should correctly return an error for an invalid input unit.', function(done) {
      assert.equal(convertHandler.getUnit('32g'), null);
      done();
    });
    
  });

  suite('Function convertHandler.getReturnUnit()', function() {
    
    test('convertHandler should return the correct return unit for each valid input unit.', function(done) {
      let unitMap = {
        'gal': 'L',
        'L': 'gal',
        'mi': 'km',
        'lbs': 'kg',
        'kg': 'lbs',
        'km': 'mi'
      };
      for (let initUnit in unitMap) {
        assert.equal(convertHandler.getReturnUnit(initUnit), unitMap[initUnit]);
      }
      done();
    });
    
  });

  suite('Function convertHandler.spellOutUnit()', function() {
    
    test('convertHandler should correctly return the spelled-out string unit for each valid input unit.', function(done) {
      let unitMap = {
        'gal': 'gallons',
        'L': 'liters',
        'mi': 'miles',
        'lbs': 'pounds',
        'kg': 'kilograms',
        'km': 'kilometers'
      };
      for (let unit in unitMap) {
        assert.equal(convertHandler.spellOutUnit(unit), unitMap[unit]);
      }
      done();
    });
    
  });

  suite('Function convertHandler.convert()', function() {
    
    test('convertHandler should correctly convert gal to L.', function(done) {
      assert.equal(convertHandler.convert(1, 'gal'), 3.78541);
      done();
    });
    
    test('convertHandler should correctly convert L to gal.', function(done) {
      assert.equal(convertHandler.convert(1, 'L'), 1/3.78541);
      done();
    });
    
    test('convertHandler should correctly convert mi to km.', function(done) {
      assert.equal(convertHandler.convert(1, 'mi'), 1.60934);
      done();
    });
    
    test('convertHandler should correctly convert km to mi.', function(done) {
      assert.equal(convertHandler.convert(1, 'km'), 1/1.60934);
      done();
    });
    
    test('convertHandler should correctly convert lbs to kg.', function(done) {
      assert.equal(convertHandler.convert(1, 'lbs'), 0.453592);
      done();
    });
    
    test('convertHandler should correctly convert kg to lbs.', function(done) {
      assert.equal(convertHandler.convert(1, 'kg'), 1/0.453592);
      done();
    });
    
  });

});
