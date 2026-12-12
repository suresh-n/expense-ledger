function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Entries')
              || SpreadsheetApp.getActiveSpreadsheet().insertSheet('Entries');
  var rows = JSON.parse(e.postData.contents);
  rows.forEach(function(r) {
    sheet.appendRow([r.date, r.amount, r.category, r.paymethod, r.note]);
  });
  return ContentService.createTextOutput(JSON.stringify({status:'ok'}))
         .setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName('Entries');
  var rows = [];
  if (sheet) {
    var data = sheet.getDataRange().getValues();
    var tz = ss.getSpreadsheetTimeZone();
    rows = data.map(function(r) {
      var dateVal = r[0];
      var dateStr = dateVal;
      if (Object.prototype.toString.call(dateVal) === '[object Date]') {
        dateStr = Utilities.formatDate(dateVal, tz, 'yyyy-MM-dd');
      }
      return { date: dateStr, amount: r[1], category: r[2], paymethod: r[3], note: r[4] };
    }).filter(function(r){ return r.date; });
  }
  var json = JSON.stringify(rows);
  if (e.parameter.callback) {
    return ContentService.createTextOutput(e.parameter.callback + '(' + json + ')')
           .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}
