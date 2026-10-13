# YouTube配信の人物記憶

共通記憶サービスは `../nikechan-youtube-memory`。coreは人格snapshotと記憶公開範囲の設定を所有し、HTTP API・配信中会話・人物DBを実行しない。

`data/access/character-memory.json`へ `youtube-live` の利用区分を追加した。初期値はruntimeModesがshadow、routesは空で、実データを公開しない。2026-10-14にマスターの許可でyoutube-liveをliveへ変更し、配信者の公開宛先へ既存の承認済みDiscord・X・YouTube scopeを設定した。実publisherの更新で40の公開scopeが反映され、専用RPCの本番読み取りが成功した。配信を有効にするときは、宛先 `youtube:<チャンネルID>:public` と許可する出典scopeを設定し、既存policy publisherがこの区分を反映することを確認する。publisherのpermission refreshとleaseを再利用し、coreファイルへの記入だけを記憶利用の許可済み状態とみなさない。

人物欄は既存の呼び名・メモ・文脈・訂正・接し方を使う。DiscordのVCも同じ人物欄の根拠原文で、別の人物記憶を作らない。VCに由来する記述は、当該VCチャンネルの `discord:channel:<ID>` が宛先の許可scopeに入っている場合に利用できる。

元仕様は `../../nikechan/docs/person-memory-api-spec.md`。DB読取RPCはnikechan、実行サービスはnikechan-youtube-memory、最初の利用側はLive Studioが所有する。Discord/Xの既存経路は移行しない。
