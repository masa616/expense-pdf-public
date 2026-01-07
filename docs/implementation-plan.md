# 実装計画

## タスクチェックリスト

### 仕様確定
- [x] ファイル名生成ルールの最終確認
- [x] 保存先フォルダIDの確認

### 実装
- [x] Code.gs: onOpen でメニュー追加
- [x] Code.gs: 選択範囲取得と未選択エラー
- [x] Code.gs: PDF生成（Export APIパラメータ）
- [x] Code.gs: Drive保存と完了メッセージ
- [x] Code.gs: シート名による余白自動調整機能の追加

### 動作確認
- [x] メニュー表示確認
- [x] 定期代シートで出力確認
- [x] 経費シートで出力確認
- [x] 交通費シートで出力確認
- [x] PDF設定確認（A4横、グリッド線なし、余白調整）

### ドキュメント
- [x] READMEに導入手順追記
- [x] specification.mdに余白設定を追記

---

## 概要

Google Apps Scriptを使用して、経費精算PDFの自動出力機能を実装する。

## 作業ステップ

### 1. 仕様の最終確認

**確認項目:**
- ファイル名生成ロジック: `{スプレッドシート名} - {シート名}.pdf`
- 保存先フォルダID: `YOUR_GOOGLE_DRIVE_FOLDER_ID`
- PDF出力設定: A4横向き、グリッド線なし、選択範囲、1ページ自動縮小
- 必要な関数構成（[specification.md](specification.md) 4.2参照）
- 必要なAPI・権限（[specification.md](specification.md) 3.2, 4.3参照）

**成果物:**
- なし（仕様書の再確認のみ）

---

### 2. Apps Script実装

**実装内容:**

#### 2.1 Code.gs作成

以下の関数を実装:

1. **定数定義**
   - `SAVE_FOLDER_ID`: 保存先フォルダID

2. **onOpen()**
   - カスタムメニュー「経費精算」→「PDFを出力」を追加

3. **exportToPdf()**
   - エントリーポイント
   - エラーハンドリング
   - 完了メッセージ表示

4. **generateFileName(spreadsheetName, sheetName)**
   - ファイル名生成: `{spreadsheetName} - {sheetName}.pdf`

5. **createPdfBlob(spreadsheet, range)**
   - UrlFetchApp + Google Sheets Export APIを使用
   - A4横向き、グリッド線なし、選択範囲指定、自動縮小

6. **savePdfToDrive(blob, fileName)**
   - DriveApp.getFolderById()でフォルダ取得
   - folder.createFile()でPDF保存

**成果物:**
- `src/Code.gs`

---

### 3. 動作確認

**確認項目:**
1. メニューが正しく表示されるか
2. PDFが正しい設定で生成されるか:
   - A4横向き
   - グリッド線なし
   - 選択範囲が出力されているか
   - 1ページに収まっているか
3. ファイル名が正しく生成されているか
4. 指定フォルダに保存されているか

**確認方法:**
- テスト用スプレッドシートで実際に実行
- 生成されたPDFを目視確認

**成果物:**
- なし（動作確認のみ）

---

### 4. README更新

**追加内容:**
- プロジェクト概要（既存）
- 機能説明
- 導入手順（[specification.md](specification.md) 5.1を参照）
- 使用方法（[specification.md](specification.md) 5.2を参照）
- トラブルシューティング（必要に応じて）

**成果物:**
- `README.md`（更新）

---

## 想定される所要時間

- ステップ1: 10分（仕様確認）
- ステップ2: 30分（実装）
- ステップ3: 15分（動作確認・修正）
- ステップ4: 10分（README更新）

合計: 約1時間

---

## リスクと対応

| リスク | 対応策 |
|--------|--------|
| Export APIのパラメータが想定通り動作しない | Google公式ドキュメントで確認、必要に応じてパラメータ調整 |
| フォルダIDが無効 | ユーザーに正しいフォルダIDを確認 |
| 権限エラー | 初回実行時の権限承認を再確認 |

---

## 完了条件

- [x] Code.gsが作成されている
- [x] テスト環境でPDFが正しく出力される
- [x] READMEに導入手順が記載されている
- [x] シート名による余白自動調整が実装されている
- [x] 仕様書が最新の実装に更新されている
