/**
 * 経費精算PDF自動出力
 * 選択したセル範囲をA4横向き・グリッド線なしでPDF出力し、Google Driveに保存する
 */

// 定数: 保存先フォルダID
const SAVE_FOLDER_ID = 'YOUR_GOOGLE_DRIVE_FOLDER_ID';

/**
 * スプレッドシート起動時にカスタムメニューを追加
 */
function onOpen() {
  const ui = SpreadsheetApp.getUi();
  ui.createMenu('経費精算')
    .addItem('PDFを出力', 'exportToPdf')
    .addToUi();
}

/**
 * PDF出力のエントリーポイント
 * エラーハンドリングを含む
 */
function exportToPdf() {
  const ui = SpreadsheetApp.getUi();

  try {
    const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = spreadsheet.getActiveSheet();
    const range = SpreadsheetApp.getActiveRange();

    // ファイル名生成
    const fileName = generateFileName(spreadsheet.getName(), sheet.getName());

    // PDF Blob作成
    const pdfBlob = createPdfBlob(spreadsheet, range);

    // Google Driveに保存
    savePdfToDrive(pdfBlob, fileName);

    // 完了メッセージ
    ui.alert(`PDFを保存しました: ${fileName}`);

  } catch (error) {
    ui.alert(error.message || 'エラーが発生しました');
    Logger.log(error);
  }
}

/**
 * ファイル名を生成
 * @param {string} spreadsheetName - スプレッドシート名
 * @param {string} sheetName - シート名
 * @return {string} 生成されたファイル名 (例: "経費清算-M00010-山田太郎 - 定期代-202512.pdf")
 */
function generateFileName(spreadsheetName, sheetName) {
  return `${spreadsheetName} - ${sheetName}.pdf`;
}

/**
 * PDF Blobを作成
 * Google Sheets Export APIを使用して、選択範囲をA4横向き・グリッド線なしでPDF化
 * @param {Spreadsheet} spreadsheet - スプレッドシートオブジェクト
 * @param {Range} range - 選択中のセル範囲
 * @return {Blob} PDF Blob
 */
function createPdfBlob(spreadsheet, range) {
  const sheetId = spreadsheet.getActiveSheet().getSheetId();
  const spreadsheetId = spreadsheet.getId();

  // シート名に応じて余白を調整
  const sheetName = spreadsheet.getActiveSheet().getName();
  const isExpense = sheetName.includes('経費');

  // Export API用のURLパラメータ
  const params = {
    format: 'pdf',                    // PDF形式
    size: 'A4',                       // 用紙サイズ: A4
    portrait: false,                  // 横向き (landscape)
    gridlines: false,                 // グリッド線非表示
    gid: sheetId,                     // シートID
    range: range.getA1Notation(),     // 選択範囲指定 (例: A1:E10)

    // 余白設定（inch） ※4つ全部指定
    top_margin: 0.75,
    bottom_margin: 0,
    left_margin: isExpense ? 1.9095 : 2.435,
    right_margin: 0,
  };

  // URLパラメータを構築
  const queryString = Object.keys(params)
    .map(key => `${key}=${params[key]}`)
    .join('&');

  // Export API URL
  const url = `https://docs.google.com/spreadsheets/d/${spreadsheetId}/export?${queryString}`;

  // アクセストークン取得
  const token = ScriptApp.getOAuthToken();

  // PDF取得
  const response = UrlFetchApp.fetch(url, {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });

  // HTTPレスポンスコード確認
  if (response.getResponseCode() !== 200) {
    throw new Error('PDF生成に失敗しました');
  }

  return response.getBlob();
}

/**
 * DriveにPDF保存
 * @param {Blob} blob - PDF Blob
 * @param {string} fileName - ファイル名
 */
function savePdfToDrive(blob, fileName) {
  try {
    const folder = DriveApp.getFolderById(SAVE_FOLDER_ID);
    folder.createFile(blob.setName(fileName));
  } catch (error) {
    throw new Error('保存先フォルダにアクセスできません');
  }
}
