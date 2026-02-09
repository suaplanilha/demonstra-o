function getDreReport(filters) {
  return buildDreReport_(filters || {});
}

function buildDreReport_(filters) {
  var transactions = getTransactions_(filters || {});
  var rows = transactions.map(function(item) {
    return {
      date: item.date,
      description: item.description,
      category: item.category,
      type: item.type,
      amount: item.amount,
      amountFormatted: item.amountFormatted
    };
  });

  var totalIncome = 0;
  var totalExpense = 0;
  rows.forEach(function(item) {
    if (item.type === 'Receita') {
      totalIncome += item.amount;
    } else {
      totalExpense += item.amount;
    }
  });

  return {
    rows: rows,
    totals: {
      income: formatCurrency_(totalIncome),
      expense: formatCurrency_(totalExpense),
      result: formatCurrency_(totalIncome - totalExpense)
    }
  };
}
