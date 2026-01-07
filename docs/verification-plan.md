# 経費精算PDF自動化 検証計画書

## 1. 検証目的

手動PDF出力と自動PDF出力（Google Apps Script）が同等の品質であることを客観的に確認し、上司への説明責任を果たす。

---

## 2. 検証方法

### 2.1 検証アプローチ

画像差分比較による定量評価

- 手動PDF出力とスクリプトPDF出力を同一条件で生成
- 両PDFを画像化（PNG形式、150dpi）
- 画素単位で差分を比較
- RMSE（二乗平均平方根誤差）で定量評価

### 2.2 検証対象

| シート種別 | シート名例 | 余白設定 |
|-----------|-----------|---------|
| 定期代シート | 定期代-202512 | left_margin: 2.435インチ |
| 交通費シート | 交通費-202512 | left_margin: 2.435インチ |
| 経費シート | 経費-202512 | left_margin: 1.9095インチ |

---

## 3. 事前準備

### 3.1 ツールのインストール

```bash
# ImageMagickとPopplerをインストール（macOS）
brew install imagemagick poppler
```

**必要なツール:**
- ImageMagick: PDF画像比較用
- Poppler: PDF画像化用（pdftoppm）

### 3.2 検証環境

- macOS（Tahoe 26.x）
- ImageMagick 7.x
- Poppler 25.x

---

## 4. 検証手順

### 4.1 PDFの生成

#### 定期代シート

1. Googleスプレッドシートを開く
2. 定期代シートを選択
3. PDF化したいセル範囲を選択
4. **手動出力**
   - メニュー「ファイル」→「ダウンロード」→「PDF」
   - 印刷設定を確認（A4横向き、グリッド線なし、選択範囲）
   - `manual-commuter.pdf` として保存
5. **自動出力**
   - 同じセル範囲を選択
   - メニュー「経費精算」→「PDFを出力」
   - Google Driveから `auto-commuter.pdf` をダウンロード

#### 交通費シート

同様の手順で以下を生成：
- `manual-traffic.pdf`（手動）
- `auto-traffic.pdf`（自動）

#### 経費シート

同様の手順で以下を生成：
- `manual-expense.pdf`（手動）
- `auto-expense.pdf`（自動）

### 4.2 画像化と差分比較

#### 定期代シート

```bash
# PDFを画像化（150dpi）
pdftoppm -png -r 150 manual-commuter.pdf manual-commuter
pdftoppm -png -r 150 auto-commuter.pdf auto-commuter

# 差分画像を生成（RMSE値も同時に表示される）
compare manual-commuter-1.png auto-commuter-1.png diff-commuter.png

# 差分画像を確認
open diff-commuter.png
```

#### 交通費シート

```bash
# PDFを画像化
pdftoppm -png -r 150 manual-traffic.pdf manual-traffic
pdftoppm -png -r 150 auto-traffic.pdf auto-traffic

# 差分画像を生成（RMSE値も同時に表示される）
compare manual-traffic-1.png auto-traffic-1.png diff-traffic.png

# 差分画像を確認
open diff-traffic.png
```

#### 経費シート

```bash
# PDFを画像化
pdftoppm -png -r 150 manual-expense.pdf manual-expense
pdftoppm -png -r 150 auto-expense.pdf auto-expense

# 差分画像を生成（RMSE値も同時に表示される）
compare manual-expense-1.png auto-expense-1.png diff-expense.png

# 差分画像を確認
open diff-expense.png
```

---

## 5. 判定基準

### 5.1 合格基準

| 指標 | 合格基準 | 備考 |
|------|---------|------|
| RMSE値 | < 0.01 | ほぼ完全一致 |
| 目視確認 | 差異なし | 赤色部分が差異を示す |

### 5.2 評価スケール

| RMSE値 | 評価 |
|--------|------|
| 0.000 - 0.001 | ✅ 完全一致 |
| 0.001 - 0.01 | ✅ 合格（差異は許容範囲内） |
| 0.01 - 0.1 | ⚠️ 要確認（軽微な差異） |
| 0.1以上 | ❌ 不合格（明確な差異あり） |

---

## 6. 記録項目

### 6.1 検証結果記録

各シートについて以下を記録：

1. **RMSE値**（数値）
2. **目視確認結果**（差異の有無）
3. **差分画像**（diff-*.png）
4. **検証日時**
5. **使用したセル範囲**（例: B3:F21）

### 6.2 生成ファイル

検証作業により、以下のファイルが生成されます：

**定期代シート:**
- `manual-commuter.pdf` - 手動出力したPDF
- `auto-commuter.pdf` - スクリプトで出力したPDF
- `manual-commuter-1.png` - 手動PDFの画像化
- `auto-commuter-1.png` - 自動PDFの画像化
- `diff-commuter.png` - 差分画像

**交通費シート:**
- `manual-traffic.pdf` - 手動出力したPDF
- `auto-traffic.pdf` - スクリプトで出力したPDF
- `manual-traffic-1.png` - 手動PDFの画像化
- `auto-traffic-1.png` - 自動PDFの画像化
- `diff-traffic.png` - 差分画像

**経費シート:**
- `manual-expense.pdf` - 手動出力したPDF
- `auto-expense.pdf` - スクリプトで出力したPDF
- `manual-expense-1.png` - 手動PDFの画像化
- `auto-expense-1.png` - 自動PDFの画像化
- `diff-expense.png` - 差分画像

**検証報告:**
- `verification-report.md` - 検証結果をまとめた報告書

---

## 7. 報告書テンプレート

検証完了後、以下のテンプレートを使用して報告書を作成：

```markdown
# 検証報告

- 検証日: YYYY-MM-DD
- 対象シート: 定期代 / 交通費 / 経費
- 使用範囲: 例) B3:F21

## 結果
- 定期代: RMSE=____ / 差分画像=____ / 目視=差異なし
- 交通費: RMSE=____ / 差分画像=____ / 目視=差異なし
- 経費: RMSE=____ / 差分画像=____ / 目視=差異なし

結論: 手動出力と同等
```

---

## 8. トラブルシューティング

### 8.1 ツールがインストールされていない

```bash
# エラー: command not found: pdftoppm
brew install poppler

# エラー: command not found: compare
brew install imagemagick
```

### 8.2 RMSE値が高い（> 0.01）

**原因候補:**
1. 手動出力時の設定ミス（用紙サイズ、向き、余白）
2. スクリプトの余白設定が不適切
3. 異なるセル範囲を選択

**対処:**
1. 手動出力の設定を再確認
2. [src/Code.gs:84](../src/Code.gs#L84) の `left_margin` 値を調整
3. セル範囲を再確認

### 8.3 差分画像が真っ赤

完全に異なるPDFが比較されている可能性があります。

**確認事項:**
- 同じスプレッドシート、同じシートを使用しているか
- 同じセル範囲を選択しているか
- PDFファイル名が正しいか

---

## 9. チェックリスト

### 検証実施前

- [ ] ImageMagickがインストール済み
- [ ] Popplerがインストール済み
- [ ] 検証用ディレクトリ作成（`verification/`）
- [ ] スプレッドシートにスクリプトをデプロイ済み

### 検証実施中

- [ ] 定期代シート：手動PDF生成
- [ ] 定期代シート：自動PDF生成
- [ ] 定期代シート：画像化と差分比較
- [ ] 定期代シート：RMSE値記録
- [ ] 交通費シート：手動PDF生成
- [ ] 交通費シート：自動PDF生成
- [ ] 交通費シート：画像化と差分比較
- [ ] 交通費シート：RMSE値記録
- [ ] 経費シート：手動PDF生成
- [ ] 経費シート：自動PDF生成
- [ ] 経費シート：画像化と差分比較
- [ ] 経費シート：RMSE値記録

### 検証完了後

- [ ] 差分画像を確認
- [ ] RMSE値を判定基準と照合
- [ ] 検証報告書を作成
- [ ] 上司に報告

---

## 10. 補足

### 10.1 継続的な検証について

初回検証が完了し、上司への報告が済んだ後は、継続的な自動検証は不要です。問題が発生した場合や、コードを大幅に変更した場合に再度実施してください。

### 10.2 検証の省略可能なケース

以下の場合は検証を省略しても問題ありません：
- 軽微なコメント修正
- ドキュメントのみの更新
- エラーメッセージの文言変更

### 10.3 検証の再実施が必要なケース

以下の場合は必ず再検証してください：
- 余白設定の変更（`left_margin`, `top_margin` 等）
- Export APIパラメータの変更
- PDF生成ロジックの変更
