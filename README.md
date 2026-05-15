# nikechan-core

AIニケちゃんの共通coreです。

`nikechan-core` は常時稼働するAPIサーバーではありません。複数の実行systemが取り込むための **共有パッケージ + 契約 + snapshot生成ツール** です。

## Role

- `assistant`: マスターの手元AIアシスタント
- `social`: XなどのSNS投稿者
- `world`: ELYTH/からくり等の別世界AIキャラクター
- `streamer`: YouTubeなどの配信出演者
- `support`: AITuberKitデモ・問い合わせ対応
- `mascot`: Web UI上の軽量キャラクター表現

## System Model

```text
nikechan-core
  identity / role policy / memory contract / prompt fragments / snapshots

nikechan-xangi
  Discord Bot, X approval, ELYTH, karakuri, scheduled workflows

aituber-kit-soul
  AITuberKit demo support agent, Mastra, low-latency local memory

youtube-system
  streamer runtime, comments, voice, OBS, short-term session memory

web-app-system
  mascot UI text and lightweight guidance
```

## Usage

Generate a profile snapshot:

```bash
npm run snapshot -- --profile aituberkit-support --out snapshots/aituberkit-support
```

The snapshot output is designed to be copied or synced into runtime systems and used without a network round trip to a central core API.

## Design

See [docs/architecture.md](docs/architecture.md).

