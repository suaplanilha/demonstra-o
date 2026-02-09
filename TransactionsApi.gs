function getTransactions(filters) {
  return getTransactions_(filters || {});
}

function createTransaction(payload) {
  var transaction = normalizeTransaction_(payload || {});
  transaction.id = transaction.id || generateTransactionId_();
  var sheet = getSheet_('Transactions');
  if (sheet) {
    sheet.appendRow([
      transaction.id,
      parseDate_(transaction.date),
      transaction.description,
      transaction.category,
      transaction.type,
      transaction.amount
    ]);
  }
  return normalizeTransaction_(transaction);
}

function updateTransaction(payload) {
  var sheet = getSheet_('Transactions');
  if (!sheet) {
    return null;
  }
  var transaction = normalizeTransaction_(payload || {});
  var row = findRowById_(sheet, transaction.id);
  if (row < 0) {
    return null;
  }
  sheet.getRange(row, 1, 1, 6).setValues([[
    transaction.id,
    parseDate_(transaction.date),
    transaction.description,
    transaction.category,
    transaction.type,
    transaction.amount
  ]]);
  return normalizeTransaction_(transaction);
}

function deleteTransaction(payload) {
  var sheet = getSheet_('Transactions');
  if (!sheet || !payload || !payload.id) {
    return { ok: false };
  }
  var row = findRowById_(sheet, payload.id);
  if (row < 0) {
    return { ok: false };
  }
  sheet.deleteRow(row);
  return { ok: true };
}

function getTransactions_(filters) {
  var sheet = getSheet_('Transactions');
  if (!sheet || sheet.getLastRow() < 2) {
    return [];
  }
  var headerMap = getHeaderMap_(sheet, SHEET_HEADERS.Transactions);
  var data = sheet.getRange(2, 1, sheet.getLastRow() - 1, sheet.getLastColumn()).getValues();
  var start = filters.startDate ? parseDate_(filters.startDate) : null;
  var end = filters.endDate ? parseDate_(filters.endDate) : null;
  var typeFilter = filters.type || 'Todos';
  var categoryFilter = filters.category || '';
  var descriptionFilter = filters.description || '';

  return data.filter(function(row) {
    var dateValue = row[headerMap['Data']];
    var date = parseDate_(dateValue);
    if (start && date < start) {
      return false;
    }
    if (end && date > end) {
      return false;
    }
    var typeValue = String(row[headerMap['Tipo']] || '');
    if (typeFilter !== 'Todos' && typeValue !== typeFilter) {
      return false;
    }
    var categoryValue = String(row[headerMap['Categoria']] || '');
    if (categoryFilter && categoryValue.toLowerCase().indexOf(categoryFilter.toLowerCase()) === -1) {
      return false;
    }
    var descriptionValue = String(row[headerMap['Descrição']] || '');
    if (descriptionFilter && descriptionValue.toLowerCase().indexOf(descriptionFilter.toLowerCase()) === -1) {
      return false;
    }
    return true;
  }).map(function(row) {
    return normalizeTransaction_({
      id: row[headerMap['ID']],
      date: row[headerMap['Data']],
      description: row[headerMap['Descrição']],
      category: row[headerMap['Categoria']],
      type: row[headerMap['Tipo']],
      amount: row[headerMap['Valor']]
    });
  });
}

function normalizeTransaction_(transaction) {
  var amount = Number(transaction.amount) || 0;
  return {
    id: transaction.id || '',
    date: formatDate_(transaction.date),
    dateIso: formatDateIso_(transaction.date),
    description: transaction.description || '',
    category: transaction.category || '',
    type: transaction.type || 'Receita',
    amount: amount,
    amountFormatted: formatCurrency_(amount)
  };
}

function generateTransactionId_() {
  return 'TX-' + Utilities.getUuid();
}
