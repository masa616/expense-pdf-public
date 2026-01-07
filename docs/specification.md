# 経費精算PDF自動出力 機能仕様書

## 1. 概要

### 1.1 目的
Google スプレッドシートで管理している経費精算データを、定型フォーマット（A4横・グリッド線なし）でPDF出力する作業を自動化する。

### 1.2 現状の課題
毎月の経費精算時に以下の手順を手動で実施している：
1. セル範囲を選択
2. メニューから「ファイル」→「ダウンロード」→「PDF」を選択
3. 印刷設定で複数項目を設定
   - エクスポート：選択中のセル
   - 用紙サイズ：A4
   - ページの向き：横向き
   - スケール：1ページに収まるよう調整
   - 印刷形式：グリッド線を表示のチェックを外す
4. ファイル名を規則に従って変更
5. 指定フォルダに手動配置
6. Slackで担当者に通知

### 1.3 解決策
Google Apps Scriptでカスタムメニューを追加し、ワンクリックでPDF生成・保存を実現する。

---

## 2. 機能要件

### 2.1 カスタムメニュー

スプレッドシート起動時に以下のメニューを自動追加する：

```
経費精算
  └─ PDFを出力
```

### 2.2 PDF出力機能

#### 2.2.1 実行フロー
```
1. ユーザーがPDF化したいセル範囲を選択
2. メニュー「経費精算」→「PDFを出力」をクリック
3. ファイル名を生成（スプレッドシート名とシート名を結合）
4. PDF生成（設定は自動適用）
5. Google Driveの指定フォルダに保存
6. 完了メッセージを表示
```

#### 2.2.2 PDF生成設定

| 設定項目 | 値 |
|---------|---|
| 用紙サイズ | A4 |
| ページの向き | 横向き（Landscape） |
| 出力範囲 | ユーザーが選択中のセル範囲 |
| グリッド線 | 非表示 |
| 余白（上） | 0.75インチ |
| 余白（下） | 0インチ |
| 余白（左） | シート名により自動調整 |
| 余白（右） | 0インチ |

**余白の自動調整:**
- **経費シート**（シート名に「経費」を含む）: 左余白 1.9095インチ
- **その他シート**（交通費、定期代など）: 左余白 2.435インチ

この設定により、Export APIの `range` パラメータがA1起点で配置する仕様に対応し、手動出力と同等のレイアウトを実現しています。

#### 2.2.3 ファイル名生成規則

**フォーマット:**
```
{スプレッドシート名} - {シート名}.pdf
```

**例:**
```
経費清算-M00010-山田太郎 - 交通費-202512.pdf
経費清算-M00010-山田太郎 - 定期代-202512.pdf
経費清算-M00010-山田太郎 - 経費-202512.pdf
```

**生成ロジック:**
1. スプレッドシート名を取得: `経費清算-M00010-山田太郎`
2. アクティブシート名を取得: `定期代-202512`
3. 結合: `{スプレッドシート名} - {シート名}.pdf`
   - 間に ` - ` (半角スペース+ハイフン+半角スペース) を挿入
   - 末尾に `.pdf` を付与

**想定される名前のフォーマット:**

| 対象 | フォーマット | 例 |
|------|-------------|-----|
| スプレッドシート名 | `経費清算-{社員番号}-{氏名}` | `経費清算-M00010-山田太郎` |
| シート名 | `{種別}-{年月}` | `定期代-202512` |

**備考:**
- シート名やスプレッドシート名の解析は不要
- 単純にスプレッドシート名とシート名を結合するだけ

#### 2.2.4 保存先

**保存場所:**
Google Driveの指定フォルダに保存する。

**保存先フォルダIDの設定:**
各ユーザーが導入時に、スクリプト内の `SAVE_FOLDER_ID` 定数を自分のGoogle DriveフォルダIDに変更する必要があります。

**フォルダIDの取得方法:**
1. Google DriveでPDFを保存したいフォルダを開く
2. URLから `folders/` 以降の文字列をコピー
3. 例: `https://drive.google.com/drive/folders/YOUR_GOOGLE_DRIVE_FOLDER_ID`
   → フォルダID: `YOUR_GOOGLE_DRIVE_FOLDER_ID`

**備考:**
- フォルダIDはスクリプト内の定数（7行目）として管理
- 各ユーザーが自分の保存先フォルダを指定できる

---

## 3. 非機能要件

### 3.1 エラーハンドリング

| エラー状況 | 動作 |
|-----------|------|
| 保存先フォルダにアクセス不可 | エラーメッセージ「保存先フォルダにアクセスできません」を表示 |
| PDF生成失敗 | エラーメッセージ「PDF生成に失敗しました」を表示 |
| その他の実行時エラー | エラーメッセージを表示し、ログに詳細を記録 |

**備考:**
- シート名やスプレッドシート名の形式チェックは行わない（どんな名前でも受け入れる）
- 保存先フォルダIDは各ユーザーが設定する必要がある（導入時に `SAVE_FOLDER_ID` を変更）
- すべてのエラーは `Logger.log()` に記録され、スクリプトエディタの「実行数」から確認可能

### 3.2 必要な権限

Google Apps Scriptで以下の権限が必要：
- `https://www.googleapis.com/auth/spreadsheets.readonly` - スプレッドシート読み取り
- `https://www.googleapis.com/auth/drive.file` - Driveファイル作成
- `https://www.googleapis.com/auth/script.external_request` - PDF Export API呼び出し

### 3.3 動作環境

- Google スプレッドシート
- Google Apps Script
- Google Drive

---

## 4. 技術仕様

### 4.1 ファイル構成

```
src/
└── Code.gs              # すべての処理を含む（1ファイル構成）
```

**1ファイル構成の理由:**
- 社内展開時にコピペ1回で完結
- 複数ファイルの追加手順が不要
- 非エンジニアでも簡単に導入可能

**備考:**
- OAuth2スコープ（`spreadsheets.readonly`, `drive.file`, `script.external_request`）は初回実行時に自動で要求されます
- clasp等のツールを使用する場合は、別途`appsscript.json`を作成してください

### 4.2 主要関数

#### Code.gs

**定数:**
- `SAVE_FOLDER_ID` - 保存先フォルダIDの定数

**メニュー関数:**
- `onOpen()` - スプレッドシート起動時にメニューを追加

**メイン処理:**
- `exportToPdf()` - PDF出力のエントリーポイント（エラーハンドリング含む）

**ヘルパー関数:**
- `generateFileName(spreadsheetName, sheetName)` - ファイル名を生成
- `createPdfBlob(spreadsheet, range)` - PDFBlobを作成
- `savePdfToDrive(blob, fileName)` - DriveにPDF保存

### 4.3 Google Apps Script API使用箇所

**SpreadsheetApp:**
- `SpreadsheetApp.getActiveSpreadsheet()` - アクティブなスプレッドシート取得
- `spreadsheet.getName()` - スプレッドシート名取得
- `spreadsheet.getActiveSheet()` - アクティブシート取得
- `sheet.getName()` - シート名取得
- `SpreadsheetApp.getActiveRange()` - 選択中のセル範囲取得

**DriveApp:**
- `DriveApp.getFolderById(folderId)` - フォルダ取得
- `folder.createFile(blob)` - ファイル作成

**UrlFetchApp:**
- Google Sheets Export APIを使用してPDF生成
- 選択範囲、A4横向き、グリッド線なし、余白設定などの詳細設定を実現

---

## 5. 導入手順

### 5.1 初回セットアップ

1. **スクリプトエディタを開く**
   - 経費精算用のスプレッドシートを開く
   - メニュー「拡張機能」→「Apps Script」をクリック

2. **コードをコピー&ペースト**
   - [src/Code.gs](../src/Code.gs) の内容をすべてコピー
   - スクリプトエディタに貼り付け（既存のコードを全削除してから貼り付け）
   - 💾 保存ボタンをクリック

3. **実行権限を付与**
   - 初回実行時に権限リクエストが表示される
   - 「権限を確認」→ アカウント選択 → 「許可」をクリック

4. **完了**
   - スプレッドシートをリロードすると「経費精算」メニューが表示される

### 5.2 使用方法

1. PDF化したいセル範囲を選択
2. メニュー「経費精算」→「PDFを出力」をクリック
3. 完了メッセージが表示されたら、Google Driveの保存先フォルダを確認
4. （手動）Slackで担当者に通知

---

## 6. 制約事項

### 6.1 現バージョンの制約

- Slack通知は自動化対象外（手動で実施）
- 複数シートの一括PDF化は非対応
- PDF生成履歴の記録機能なし

### 6.2 命名規則

**推奨される命名規則:**

スプレッドシート名とシート名は任意ですが、以下の規則に従うことを推奨します：

**スプレッドシート名:**
```
経費清算-{社員番号}-{氏名}
```
例: `経費清算-M00010-山田太郎`

**シート名:**
```
{種別}-{年月}
```
例: `定期代-202512`, `交通費-202512`, `経費-202512`

**備考:**
- 名前の形式チェックは行わないため、上記以外の名前でも動作します
- ただし、ファイル名は `{スプレッドシート名} - {シート名}.pdf` の形式で生成されます

---

## 7. 参考資料

### 7.1 Google Apps Script API
- [SpreadsheetApp](https://developers.google.com/apps-script/reference/spreadsheet/spreadsheet-app)
- [DriveApp](https://developers.google.com/apps-script/reference/drive/drive-app)
- [UrlFetchApp](https://developers.google.com/apps-script/reference/url-fetch/url-fetch-app)

### 7.2 PDF Export API
- [Generate & send PDFs from Google Sheets (公式サンプル)](https://developers.google.com/apps-script/samples/automations/generate-pdfs)
- [Export Google Sheets as PDF (コミュニティガイド)](https://spreadsheet.dev/comprehensive-guide-export-google-sheets-to-pdf-excel-csv-apps-script)
- [PDF Export Parameters Reference (GitHub Gist)](https://gist.github.com/Spencer-Easton/78f9867a691e549c9c70)

## 8. 技術的な課題と解決策

### 8.1 Export APIの `range` パラメータの挙動

**課題:**
Google Sheets Export APIの `range` パラメータは、選択範囲の内容を **A1セルを起点として再配置** する仕様です。そのため、例えば `B3:F21` を指定しても、出力されるPDFでは内容が左上（A1起点）に寄ってしまいます。

**解決策:**
余白設定（`top_margin`, `left_margin` 等）を使用して、A1起点のコンテンツを適切な位置に配置します。

**実装:**
```javascript
// シート名に応じて余白を調整
const sheetName = spreadsheet.getActiveSheet().getName();
const isExpense = sheetName.includes('経費');

const params = {
  ...
  top_margin: 0.75,
  bottom_margin: 0,
  left_margin: isExpense ? 1.9095 : 2.435,  // シート種別により調整
  right_margin: 0,
};
```

この設定により、手動エクスポートと同等のレイアウトを実現できます。

---

## 9. 変更履歴

| 日付 | バージョン | 変更内容 |
|------|-----------|---------|
| 2025-12-26 | 1.0 | 初版作成 |
| 2025-12-27 | 1.1 | 余白自動調整機能を追加、技術的課題と解決策を追記 |
