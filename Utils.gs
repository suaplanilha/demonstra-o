function getSheet_(name) {
  try {
    var spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    if (!spreadsheet) {
      return null;
    }
    var sheet = spreadsheet.getSheetByName(name);
    if (!sheet) {
      sheet = spreadsheet.insertSheet(name);
    }
    ensureSheetHeaders_(sheet, SHEET_HEADERS[name] || SHEET_HEADERS.Transactions);
    return sheet;
  } catch (error) {
    return null;
  }
}

function ensureSheetHeaders_(sheet, headers) {
  if (!headers || headers.length === 0) {
    return;
  }
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    return;
  }
  var existing = sheet.getRange(1, 1, 1, headers.length).getValues()[0];
  var mismatch = headers.some(function(header, index) {
    return existing[index] !== header;
  });
  if (mismatch) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  }
}

function getHeaderMap_(sheet, headers) {
  var headerRow = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  var map = {};
  (headers || headerRow).forEach(function(header) {
    var index = headerRow.indexOf(header);
    if (index >= 0) {
      map[header] = index;
    }
  });
  return map;
}

function formatDate_(value) {
  var date = value;
  if (Object.prototype.toString.call(value) !== '[object Date]') {
    date = parseDate_(value);
  }
  return Utilities.formatDate(date, 'America/Sao_Paulo', 'dd/MM/yyyy');
}

function formatDateIso_(value) {
  var date = value;
  if (Object.prototype.toString.call(value) !== '[object Date]') {
    date = parseDate_(value);
  }
  return Utilities.formatDate(date, 'America/Sao_Paulo', 'yyyy-MM-dd');
}

function parseDate_(value) {
  if (Object.prototype.toString.call(value) === '[object Date]') {
    return value;
  }
  if (!value) {
    return new Date();
  }
  var stringValue = String(value).trim();
  if (stringValue.indexOf('T') > -1) {
    return new Date(stringValue);
  }
  if (stringValue.indexOf('-') > -1) {
    var isoParts = stringValue.split(' ')[0].split('-');
    if (isoParts.length === 3) {
      return new Date(Number(isoParts[0]), Number(isoParts[1]) - 1, Number(isoParts[2]));
    }
  }
  var parts = stringValue.split('/');
  if (parts.length === 3) {
    return new Date(Number(parts[2]), Number(parts[1]) - 1, Number(parts[0]));
  }
  return new Date(stringValue);
}

function formatCurrency_(value) {
  var amount = Number(value) || 0;
  var negative = amount < 0;
  var absValue = Math.abs(amount).toFixed(2);
  var formatted = absValue.replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return (negative ? '-R$ ' : 'R$ ') + formatted;
}

function formatPercent_(value) {
  var amount = Number(value) || 0;
  return amount.toFixed(1).replace('.', ',') + '%';
}

function findRowById_(sheet, id) {
  if (!sheet || !id) {
    return -1;
  }
  var finder = sheet.getRange(2, 1, sheet.getLastRow() - 1, 1).createTextFinder(id).matchEntireCell(true);
  var found = finder.findNext();
  return found ? found.getRow() : -1;
}
