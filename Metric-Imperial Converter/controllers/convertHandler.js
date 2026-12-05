function ConvertHandler() {
  
  this.getNum = function(input) {
    let unitStart = input.search(/[a-zA-Z]/);
    let numStr;
    
    if (unitStart === -1) {
      numStr = input;
    } else {
      numStr = input.slice(0, unitStart);
    }
    
    if (numStr === undefined || numStr.trim() === '') {
      return 1;
    }
    
    // Check for double fraction (more than one '/')
    if (numStr.split('/').length > 2) {
      return null;
    }
    
    if (numStr.includes('/')) {
      let parts = numStr.split('/');
      let numerator = parseFloat(parts[0]);
      let denominator = parseFloat(parts[1]);
      if (isNaN(numerator) || isNaN(denominator) || denominator === 0) {
        return null;
      }
      return numerator / denominator;
    } else {
      let result = parseFloat(numStr);
      if (isNaN(result)) {
        return null;
      }
      return result;
    }
  };
  
  this.getUnit = function(input) {
    let unitStart = input.search(/[a-zA-Z]/);
    if (unitStart === -1) {
      return null;
    }
    let unit = input.slice(unitStart).toLowerCase();
    
    // Normalize liter to uppercase L
    if (unit === 'l') {
      unit = 'L';
    }
    
    const validUnits = ['gal', 'L', 'lbs', 'kg', 'mi', 'km'];
    
    if (!validUnits.includes(unit)) {
      return null;
    }
    
    return unit;
  };
  
  this.getReturnUnit = function(initUnit) {
    const unitMap = {
      'gal': 'L',
      'L': 'gal',
      'lbs': 'kg',
      'kg': 'lbs',
      'mi': 'km',
      'km': 'mi'
    };
    return unitMap[initUnit] || null;
  };
  
  this.spellOutUnit = function(unit) {
    const spellMap = {
      'gal': 'gallons',
      'L': 'liters',
      'lbs': 'pounds',
      'kg': 'kilograms',
      'mi': 'miles',
      'km': 'kilometers'
    };
    return spellMap[unit] || null;
  };
  
  this.convert = function(initNum, initUnit) {
    const galToL = 3.78541;
    const lbsToKg = 0.453592;
    const miToKm = 1.60934;
    
    let unit = initUnit;
    let result;
    
    switch(unit) {
      case 'gal':
        result = initNum * galToL;
        break;
      case 'L':
        result = initNum / galToL;
        break;
      case 'lbs':
        result = initNum * lbsToKg;
        break;
      case 'kg':
        result = initNum / lbsToKg;
        break;
      case 'mi':
        result = initNum * miToKm;
        break;
      case 'km':
        result = initNum / miToKm;
        break;
      default:
        result = null;
    }
    
    return result;
  };
  
  this.getString = function(initNum, initUnit, returnNum, returnUnit) {
    return initNum + ' ' + this.spellOutUnit(initUnit) + ' converts to ' + returnNum + ' ' + this.spellOutUnit(returnUnit);
  };
  
}

module.exports = ConvertHandler;
