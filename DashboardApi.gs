function getBootstrapData() {
  var data = getData_();
  return {
    meta: {
      locale: 'pt-BR',
      currency: 'BRL',
      generatedAt: formatDate_(new Date())
    },
    kpis: data.kpis,
    charts: data.charts,
    transactions: data.transactions,
    budgets: data.budgets,
    abcCurve: data.abcCurve,
    balanceSheet: data.balanceSheet,
    contributionMargin: data.contributionMargin,
    dreReport: data.dreReport,
    cashflowEntries: data.cashflowEntries
  };
}

function getReports() {
  return getData_();
}

function getData_() {
  var transactions = getTransactions_({});
  if (!transactions.length) {
    seedSampleData_();
    transactions = getTransactions_({});
  }
  if (!transactions.length) {
    return getSampleData_();
  }
  return buildMetrics_(transactions);
}

function buildMetrics_(transactions) {
  var income = 0;
  var expense = 0;
  var ebitda = 0;

  transactions.forEach(function(item) {
    if (item.type === 'Receita') {
      income += item.amount;
      ebitda += item.amount;
    } else {
      expense += item.amount;
      ebitda -= item.amount;
    }
  });

  var roi = income === 0 ? 0 : (ebitda / income) * 100;
  var roa = income === 0 ? 0 : (ebitda / (income * 0.8)) * 100;

  var kpis = [
    {
      label: 'Receita Líquida',
      value: formatCurrency_(income)
    },
    {
      label: 'Despesas',
      value: formatCurrency_(expense)
    },
    {
      label: 'EBITDA',
      value: formatCurrency_(ebitda)
    },
    {
      label: 'ROI',
      value: formatPercent_(roi)
    },
    {
      label: 'ROA',
      value: formatPercent_(roa)
    },
    {
      label: 'Ponto de Equilíbrio',
      value: formatCurrency_(expense * 1.12)
    }
  ];

  return {
    kpis: kpis,
    charts: buildCharts_(),
    transactions: transactions,
    budgets: buildBudgets_(),
    abcCurve: buildAbcCurve_(),
    balanceSheet: buildBalanceSheet_(),
    contributionMargin: buildContributionMargin_(),
    dreReport: buildDreReport_({}),
    cashflowEntries: getCashflowEntries_({})
  };
}

function buildCharts_() {
  return {
    dre: {
      categories: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun'],
      series: [
        {
          name: 'Receitas',
          data: [120000, 132000, 128000, 140000, 150000, 162000]
        },
        {
          name: 'Despesas',
          data: [72000, 78000, 76000, 82000, 85000, 88000]
        }
      ]
    },
    cashflow: {
      categories: ['Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'],
      series: [
        {
          name: 'Fluxo de Caixa',
          data: [42000, 50000, 47000, 52000, 58000, 62000]
        }
      ]
    },
    ebitda: {
      categories: ['2022', '2023', '2024'],
      series: [
        {
          name: 'EBITDA',
          data: [320000, 380000, 450000]
        }
      ]
    }
  };
}

function buildBudgets_() {
  return [
    {
      area: 'Marketing',
      planned: formatCurrency_(45000),
      actual: formatCurrency_(41800),
      variance: formatCurrency_(-3200)
    },
    {
      area: 'Operações',
      planned: formatCurrency_(90000),
      actual: formatCurrency_(87000),
      variance: formatCurrency_(-3000)
    },
    {
      area: 'Tecnologia',
      planned: formatCurrency_(120000),
      actual: formatCurrency_(128500),
      variance: formatCurrency_(8500)
    }
  ];
}

function buildAbcCurve_() {
  return [
    {
      product: 'Linha Alpha',
      revenue: formatCurrency_(320000),
      markup: '48%',
      class: 'A'
    },
    {
      product: 'Linha Beta',
      revenue: formatCurrency_(210000),
      markup: '35%',
      class: 'B'
    },
    {
      product: 'Linha Gamma',
      revenue: formatCurrency_(120000),
      markup: '28%',
      class: 'C'
    }
  ];
}

function buildBalanceSheet_() {
  return [
    {
      name: 'Ativo Circulante',
      value: formatCurrency_(320000)
    },
    {
      name: 'Ativo Não Circulante',
      value: formatCurrency_(580000)
    },
    {
      name: 'Passivo Circulante',
      value: formatCurrency_(210000)
    },
    {
      name: 'Passivo Não Circulante',
      value: formatCurrency_(310000)
    },
    {
      name: 'Patrimônio Líquido',
      value: formatCurrency_(380000)
    }
  ];
}

function buildContributionMargin_() {
  return [
    {
      line: 'Serviços Financeiros',
      margin: formatPercent_(38),
      breakEven: formatCurrency_(42000)
    },
    {
      line: 'Consultoria',
      margin: formatPercent_(42),
      breakEven: formatCurrency_(28000)
    },
    {
      line: 'SaaS',
      margin: formatPercent_(51),
      breakEven: formatCurrency_(56000)
    }
  ];
}

function getSampleData_() {
  var sampleTransactions = [
    {
      id: 'TX-1001',
      date: '05/01/2024',
      description: 'Assinaturas SaaS',
      category: 'Receita',
      type: 'Receita',
      amount: 42000
    },
    {
      id: 'TX-1002',
      date: '12/01/2024',
      description: 'Folha de pagamento',
      category: 'Pessoal',
      type: 'Despesa',
      amount: 18500
    },
    {
      id: 'TX-1003',
      date: '18/01/2024',
      description: 'Infraestrutura Cloud',
      category: 'Tecnologia',
      type: 'Despesa',
      amount: 9800
    }
  ];

  var normalized = sampleTransactions.map(normalizeTransaction_);
  return buildMetrics_(normalized);
}

function seedSampleData_() {
  var sheet = getSheet_('Transactions');
  if (!sheet) {
    return;
  }
  if (sheet.getLastRow() > 1) {
    return;
  }
  var sample = getSampleData_().transactions;
  sample.forEach(function(item) {
    sheet.appendRow([
      item.id,
      parseDate_(item.date),
      item.description,
      item.category,
      item.type,
      item.amount
    ]);
  });

  var cashflowSheet = getSheet_('Cashflow');
  if (cashflowSheet && cashflowSheet.getLastRow() <= 1) {
    cashflowSheet.appendRow([
      'CF-2001',
      parseDate_('03/01/2024'),
      'Recebimento SaaS',
      'Receita',
      'Entrada',
      42000
    ]);
    cashflowSheet.appendRow([
      'CF-2002',
      parseDate_('10/01/2024'),
      'Pagamento fornecedores',
      'Operações',
      'Saída',
      15000
    ]);
    cashflowSheet.appendRow([
      'CF-2003',
      parseDate_('20/01/2024'),
      'Folha de pagamento',
      'Pessoal',
      'Saída',
      18500
    ]);
  }
}
