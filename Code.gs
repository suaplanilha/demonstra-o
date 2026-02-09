function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('Apollo Finance ERP')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}
