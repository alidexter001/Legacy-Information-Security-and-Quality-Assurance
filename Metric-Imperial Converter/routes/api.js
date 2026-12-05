'use strict';

const ConvertHandler = require('../controllers/convertHandler.js');

module.exports = function (app) {
  
  let convertHandler = new ConvertHandler();

  app.route('/api/convert')
    .get(function(req, res) {
      let input = req.query.input;
      let initNum = convertHandler.getNum(input);
      let initUnit = convertHandler.getUnit(input);
      
      if (initNum === null && initUnit === null) {
        return res.json({ error: 'invalid number and unit' });
      } else if (initNum === null) {
        return res.json({ error: 'invalid number' });
      } else if (initUnit === null) {
        return res.json({ error: 'invalid unit' });
      }
      
      let returnUnit = convertHandler.getReturnUnit(initUnit);
      let returnNum = convertHandler.convert(initNum, initUnit);
      returnNum = Math.round(returnNum * 100000) / 100000;
      
      let toString = convertHandler.getString(initNum, initUnit, returnNum, returnUnit);
      
      res.json({
        initNum: initNum,
        initUnit: initUnit,
        returnNum: returnNum,
        returnUnit: returnUnit,
        string: toString
      });
    });
  
};
