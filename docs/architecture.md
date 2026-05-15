# Architecture

## Goal

AIニケちゃんを、単一の実行基盤ではなく、複数のsystemが同じ人格・記憶契約・公開ポリシーを共有して動く構成にする。

`nikechan-core` は実行systemではない。coreは以下を配布する。

- identity
- role policy
- memory contract
- prompt fragments
- publication/safety policy
- system profile snapshots

## Non-Goals

このrepoは以下をしない。

- Discord Botを起動する
- Xへ投稿する
- ELYTH MCPを実行する
- からくりREST APIを叩く
- YouTube/OBS/音声を制御する
- AITuberKit Mastra agentを実行する
- 会話ごとの中央APIとしてhot pathに入る

## Connection Modes

### Package Import

Node.js系systemが `@nikechan/core` を依存として入れ、role contextやsnapshot生成関数を同一プロセス内で使う。

### Snapshot Sync

低遅延system向け。起動時、デプロイ時、または定期同期でprofile snapshotを生成し、system側へ配置する。

例:

```text
.nikechan-core/
  snapshot.json
  prompt.md
  version.json
```

### Shared DB Contract

記憶・人物・エピソードは共有DBに保存できる。ただし各systemはroleごとのmemory scopeとvisibilityに従う。

### Async Sync

会話や行動のログは実行後に非同期保存し、後段の要約・同期ジョブで共通記憶へ反映する。

## Current Systems

| system | repo | role | latency model |
|---|---|---|---|
| xangi | `nikechan-xangi` | assistant/social/world | direct DB and scheduled workflows |
| AITuberKit demo | `aituber-kit-soul` | support | local memory + snapshot, async log sync |
| YouTube | planned | streamer | local session memory + snapshot, async summary |
| Web mascot | planned | mascot | static snapshot |

## Core Artifact Boundary

Core artifacts are stable inputs for systems. They should be versioned and safe to cache.

Runtime systems may add local short-term state, but they must not redefine core identity or memory access policy independently.

