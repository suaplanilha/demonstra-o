var SHEET_HEADERS = {
  Transactions: ['ID', 'Data', 'Descrição', 'Categoria', 'Tipo', 'Valor'],
  DRE: ['Mês', 'Receita', 'Despesa', 'Resultado'],
  Cashflow: ['ID', 'Data', 'Descrição', 'Categoria', 'Tipo', 'Valor'],
  Budgets: ['Área', 'Previsto', 'Realizado', 'Variação'],
  BalanceSheet: ['Conta', 'Valor'],
  AbcCurve: ['Produto', 'Receita', 'Markup', 'Classe'],
  ContributionMargin: ['Linha', 'Margem', 'Break-even']
};

function createSchema() {
  var spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  if (!spreadsheet) {
    return { ok: false, message: 'Nenhuma planilha ativa encontrada.' };
  }

  Object.keys(SHEET_HEADERS).forEach(function(name) {
    var sheet = spreadsheet.getSheetByName(name);
    if (!sheet) {
      sheet = spreadsheet.insertSheet(name);
    }
    sheet.clear();
    sheet.getRange(1, 1, 1, SHEET_HEADERS[name].length)
      .setValues([SHEET_HEADERS[name]]);
  });

  seedSampleData_();

  return {
    ok: true,
    message: 'Schema criado com dados de exemplo.'
  };
}
