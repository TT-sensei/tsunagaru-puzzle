# つながる！点つなぎパズル｜TT-sensei

小学1〜3年生向けの点つなぎパズルです。数字・ABC・あいうの順に点をつないで、絵を完成させます。

公開サイト: https://tt-sensei.github.io/tsunagaru-puzzle/

## 内容

- 全90さつの絵本パズル（どうぶつ／のりもの／たべもの／しぜん・うちゅう／せいかつ・おもちゃ／うみ・むしの6テーマ、各15さつ）
- むずかしさは3段階（かんたん〜32てん／ふつう33〜46てん／むずかしい47てん〜）
- 点のじゅんばんは「数字 123」「ABC」「あいう」「ランダム」から選べます
- 完成したらぬりえができます
- 「じぶんでつくる」で自分の点つなぎを作って保存できます
- モノクロ印刷シートの印刷に対応しています
- 案内役は、1年生担当のナビキャラ「りく」です

## 技術メモ

- HTML / CSS / TypeScript の静的サイトです。外部API・APIキー・課金サービスは使いません
- 記録（完成した絵本・じぶんで作ったパズル・音の設定）は端末内の localStorage のみに保存し、外部へ送信しません
- BGMは同梱の音源、効果音は Web Audio による合成です。音のON/OFFは端末に保存されます
- 背景画像は WebP 化して軽量化しています
- フォントは Varela Round（SIL Open Font License 1.1、`assets/fonts/OFL.txt`）を同梱しています

## ビルド

```bash
esbuild src/main.ts --bundle --format=iife --target=es2020 --charset=utf8 --outfile=dist/bundle.js
```
