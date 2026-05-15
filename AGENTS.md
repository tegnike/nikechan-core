# nikechan-core

AIニケちゃんの共通人格・role policy・memory contract・prompt fragments・snapshot生成ツールを管理するリポジトリ。

## 方針

- このrepoは実行システムではない。Discord、X、ELYTH、からくり、YouTube、AITuberKitのAPIを直接実行しない。
- 各systemはこのrepoからcore artifactsを取り込み、実行時はそれぞれの環境で自律する。
- hot pathで中央APIへ依存しない。AITuberKitやYouTubeはsnapshot/local cacheを使う。
- 実行system固有のコードは各repoへ置く。

## コマンド

```bash
npm run typecheck
npm run build
npm run snapshot -- --profile aituberkit-support --out snapshots/aituberkit-support
```

## 編集ルール

- `data/` は配布される契約そのもの。変更時は互換性を意識する。
- `src/` は契約を読み込み、system向けsnapshotを生成する薄いライブラリ。
- system固有の実装をここへ入れない。

