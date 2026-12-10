/**
 * 一次性工具:把 2026 年(民國 115 年)台灣的國定假日匯入月曆看板。
 * 用法跟 import-2027-holidays.gs 完全一樣,請見那份檔案開頭的說明(貼到跟 Code.gs
 * 同一個 Apps Script 專案、選 importNationalHolidays2026 執行、注意 BOARD_NAME 要對應)。
 *
 * 資料來源:行政院人事行政總處公告「中華民國115年政府行政機關辦公日曆表」,
 * 經多家新聞媒體(udn、商業周刊、今周刊等)交叉比對、並以星期數推算驗證過
 * (已知 2026/1/1 為星期四這個公開事實當作推算起點)。
 * 正式日期仍以人事行政總處官網公告為準,如有出入請自行調整下面 HOLIDAYS 清單。
 */
function importNationalHolidays2026() {
  // 如果你有把網頁最上方的看板名稱改掉(預設是「樂聯工業CHOICE」),這裡也要改成一模一樣的字串。
  var BOARD_NAME = '樂聯工業CHOICE';

  var HOLIDAYS = [
    ['2026-01-01', '開國紀念日'],
    ['2026-02-15', '小年夜'],
    ['2026-02-16', '除夕'],
    ['2026-02-17', '春節(初一)'],
    ['2026-02-18', '春節(初二)'],
    ['2026-02-19', '春節(初三)'],
    ['2026-02-20', '春節(初四)'],
    ['2026-02-27', '和平紀念日補假'],
    ['2026-02-28', '和平紀念日'],
    ['2026-04-03', '兒童節補假'],
    ['2026-04-04', '兒童節'],
    ['2026-04-05', '清明節'],
    ['2026-04-06', '清明節補假'],
    ['2026-05-01', '勞動節'],
    ['2026-06-19', '端午節'],
    ['2026-09-25', '中秋節'],
    ['2026-09-28', '教師節'],
    ['2026-10-09', '國慶日補假'],
    ['2026-10-10', '國慶日'],
    ['2026-10-25', '台灣光復節'],
    ['2026-10-26', '台灣光復節補假'],
    ['2026-12-25', '行憲紀念日'],
  ];

  var byMonth = {};
  HOLIDAYS.forEach(function (h) {
    var parts = h[0].split('-');
    var key = BOARD_NAME + '_' + parts[0] + '-' + parts[1];
    var day = String(Number(parts[2]));
    if (!byMonth[key]) byMonth[key] = {};
    byMonth[key][day] = h[1];
  });

  var sheet = getSheet();
  var count = 0, fixed = 0;
  Object.keys(byMonth).forEach(function (key) {
    var rowIndex = findRowIndex(sheet, key);
    var data;
    if (rowIndex === -1) {
      data = { days: {} };
      sheet.appendRow([key, JSON.stringify(data), new Date()]);
      rowIndex = sheet.getLastRow();
    } else {
      data = safeParse(sheet.getRange(rowIndex, 2).getValue());
    }
    Object.keys(byMonth[key]).forEach(function (day) {
      var dayData = data.days[day] || { leave: [], items: [] };
      var name = byMonth[key][day];
      // 用文字比對找出先前(舊版用「其他」部門)匯入過的項目,把部門改成「國定假日」,
      // 而不是重複新增一筆——這樣重跑這支工具也能順便把舊資料修成紅色分類。
      var existing = (dayData.items || []).find(function (it) { return it.text === name && (it.dept === '其他' || it.dept === '國定假日'); });
      if (existing) {
        if (existing.dept !== '國定假日') { existing.dept = '國定假日'; fixed++; }
      } else {
        dayData.items = (dayData.items || []).concat([{ text: name, dept: '國定假日', time: '', owner: '', done: false }]);
        count++;
      }
      data.days[day] = dayData;
    });
    sheet.getRange(rowIndex, 2).setValue(JSON.stringify(data));
    sheet.getRange(rowIndex, 3).setValue(new Date());
  });

  Logger.log('已匯入 ' + count + ' 筆、修正 ' + fixed + ' 筆 2026 年國定假日(其餘略過已存在的重複項目)');
}
