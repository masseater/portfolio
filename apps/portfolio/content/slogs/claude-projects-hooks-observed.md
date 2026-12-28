---
title: "Claude Projectsでのフックの挙動（2026年12月28日時点）"
description: "Claude Projectsのコーディネーターやスレッドでどのフックが実行され、何を読み取ることができ、プラグインの変更がいつ届くか。本ノートでは、テストプロジェクトで計測した内容と、ドキュメントに記載されている内容を区別する。"
tags: ["Claude Code", "Claude", "プラグイン"]
published: true
---

Claudeプロジェクトでは、2種類のクラウドセッションが動作する。コーディネーターがプロジェクトチャットでオーナーとやり取りし、スレッドがその処理を担う。本ノートでは、プラグインのフックが両方でどのように動作するかを記録する。「計測」とは、オーナーのClaudeが2026年12月28日、テストプロジェクトで試したことを意味する[^observed]。Claude Codeの版はスレッドが2.1.358、コーディネーターは2.1.359-ccsである。「ドキュメント」とは、Anthropicのドキュメントに記載されていることを意味する。ドキュメントではこうした内容の多くが省略されているため、設計の土台とする前に改めて動作をテストすること。

## フックはプラグインを介してクラウドスレッドに届く

ドキュメント：クラウドスレッドはリポジトリの `.claude/settings.json` にあるフックを実行しない。claude.ai アカウントで有効化されているプラグインを読み込む[^projects-docs]。計測：フックとMarkdownファイルのみを含むプライベートプラグインが、コーディネーターとスレッドの両方に届き、SessionStart フックの出力したMarkdownも会話に入った。

## プロジェクトIDはUserPromptSubmitで初めて読める

この節の内容はすべて計測による。

| セッション                             | 実行されたフック                                                         |
| -------------------------------------- | ------------------------------------------------------------------------ |
| 新規スレッド                           | SessionStart、UserPromptSubmit、Stopの順                                 |
| 間が空いて起きたコーディネーター       | SessionStart (`resume`) と UserPromptSubmit がほぼ同時。順序は入れ替わる |
| その後すぐに再び起きたコーディネーター | UserPromptSubmitのみ                                                     |

新しいスレッドの SessionStart において、トランスクリプトファイルは 0 行であり、フックはプロジェクトの ID、名称、または指示を読み取ることができない。最初の UserPromptSubmit では、`prompt` フィールドに `chan_` で始まる ID が含まれ、トランスクリプトには ID、名称、説明、および指示の全文が含まれる。ID を保持する環境変数はない。

コーディネーターのフックからは、トランスクリプトファイルが全く見えない。両方の種類のセッションで動作する必要があるフックは、`prompt`からIDを読み取る必要がある。共有フォルダ `/mnt/project-files` は、どちらのセッションでも SessionStart から読み書き可能である。

## 変更された指示は実行中のスレッドに届かない

ドキュメント：指示の変更は、既に実行中のスレッドではなく、新しいスレッドに反映される[^projects-docs]。計測結果もこれと一致した。

計測：オーナーが設定画面で名前、説明、または指示を変更した際、コーディネーターが `settings-changed` イベントで起き、UserPromptSubmit が実行される。新しい名前や説明は全文が届く。新しい指示は途中で切り詰められ、`get_project_settings` で読み直すよう注記が付く。元の値は含まれない。

コーディネーター自身が `update_project_settings` で指示を変更しても、`settings-changed` イベントは発生しない。変更を追跡するフックは、そのツールの PostToolUse も監視する必要がある。

コンパクション後、最新の指示が会話に入るが、SessionStart (`compact`) が実行される時点ではまだ存在しない。

## フックはモデルなしでMCPツールを呼び出せる

`mcp_tool` 型のフックは、MCPツールを直接呼び出す。ドキュメント：この型のフックは、セッションの起動または再開時の SessionStart では、MCPサーバーがまだ利用できないためスキップされる[^hooks-docs]。

以下はスレッド内での計測結果である。

- UserPromptSubmit および PostToolUse のフックは、プロジェクト内蔵の `list_threads` ツールを呼び出せた。その結果は UserPromptSubmit からは会話に入ったが、PostToolUse からは入らなかった。
- フックは、オーナーのカスタムコネクターの読み取り専用ツールを呼び出せた。
- `memory_write` は `not available to a hook in this session` で拒否された。
- `get_project_settings` と `list_projects` は、`only the project's channel session can call this tool` で拒否された。これらを呼び出せるのはコーディネーターのみである。

## プラグインの変更はマージ済みのプルリクエストを通じて届いた

計測：claude.aiはマージから3〜7秒後にプルリクエストの変更を取り込み、`plugin.json`のバージョンを上げる必要はなかった。自動同期は有効だったものの、mainへの3回の直接プッシュはいずれも取り込まれなかった。最長の待機時間は約13分で、残る2件は約5分以内に次の変更が続いた。3件のうち最初の1件は、オーナーがプラグイン画面で「Check for updates」を押して初めて取り込まれた模様である。

組織向けマーケットプレイスのドキュメントには、デフォルトブランチへプッシュするたびに同期されるとあり、これとは一致しない[^org-sync]。テストでは個人アカウントを使用しており、差異の原因は不明である。

同期後に開始されたスレッドは、最初から新バージョンが適用されている。稼働中のコーディネーターには、約10分後には届いていなかった。約30分の間隔を置いて次に起きた際には届いていた。更新のトリガーが何であるかは不明である。

マーケットプレイスのリポジトリ名を変更すると、新しい名前で再度登録されるまで同期が停止する。同期されるプラグインの依存関係には別の問題があり、これについては[以前の記事](/slog/synced-plugin-hooks)で解説している。

## 完了したバックグラウンドコマンドは、アイドル状態のスレッドを起こす

ドキュメント：アイドル状態のプロジェクトは、スケジュールタスク、監視対象のプルリクエスト、または利用制限の終了によって起きる[^projects-docs]。

計測：アイドル状態のスレッドは、バックグラウンドで実行していたコマンドが終了した際にも起きる。バックグラウンドコマンドは外部からの通知を待機し、約25分後にその通知によって終了した。スレッドは5秒以内に起きた。バックグラウンドコマンドの実行時間は最大2時間である。

スケジュールタスクは、API経由で外部からも起動できるが、プロジェクトに属するタスクには制限がある。[別のノート](/slog/start-project-task-from-outside)でその点について触れている。

## ネットワークアクセスは環境に依存する

計測：テストプロジェクトでは、Bashから`example.com`と`workers.dev`への`curl`が、コーディネーターとスレッドのどちらからも403で停止した。同日に別のプロジェクトのスレッドで実行したところ、`example.com`は200を、`workers.dev`は301を返した。各クラウド環境には独自のネットワークアクセス設定[^projects-docs]があるため、データを外へ送信するフックは、あるプロジェクトで正常に動作しても、別のプロジェクトでは失敗することがある。

## Claudeはプロジェクトを作成できない

計測：コーディネーターおよびスレッドのいずれにも、プロジェクトを作成するツールは存在しない。ドキュメントのフックイベント一覧にも、プロジェクト作成用のものは記載されていない[^hooks-docs]。

ドキュメント：別のプロジェクトへの最初のメッセージにはオーナーの許可が必要である。「Always allow」を選ぶと、2つのプロジェクトはそれ以降、互いにメッセージをやり取りできる。一時停止中のプロジェクトは、メッセージ、新規スレッド、スケジュールタスクのいずれも受け付けない[^projects-docs]。

## 未テスト

- コーディネーターのフックがカスタムコネクターのツールを呼び出せるかどうか
- オートモードが、プロジェクトの指示に記載された許可をオーナーの承認として扱うかどうか。ドキュメントによれば、`CLAUDE.md` でさえカウントされない可能性がある[^auto-mode]
- Claude Duetでプラグインフックが動作するかどうか

[^observed]: masseater/agent-plugins, claude-projects.md. https://github.com/masseater/agent-plugins/blob/main/plugins/mstyle/skills/mstyle/references/claude-projects.md

[^projects-docs]: Claude Code Docs, Let Claude coordinate ongoing work with Projects. https://code.claude.com/docs/en/claude-projects

[^hooks-docs]: Claude Code Docs, Hooks reference. https://code.claude.com/docs/en/hooks

[^org-sync]: Claude Docs, Sync your organization's plugins from a repository. https://claude.com/docs/plugins/org-sync

[^auto-mode]: Claude Code Docs, Configure auto mode. https://code.claude.com/docs/en/auto-mode-config
