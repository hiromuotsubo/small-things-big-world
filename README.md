# Small Things, Big World.

身近なモノから、世界が生まれる。山から海を経て夜空に星をあけるとまた山に戻る、全10景のスクロール作品。

## 起動
dist/index.html をブラウザで開く。ビルド、通信、パッケージのインストールは不要。HTTP 経由で見る場合はこのディレクトリで次を実行し http://127.0.0.1:4187 を開く。

    python3 -m http.server 4187 --bind 127.0.0.1 --directory dist

## 体験
冒頭の題字から自動で雪山へ移る。タップ、スクロール、矢印キーなどで読み込み後の待ち時間を省略できる。スクロール、スワイプ、上下キーで進行・逆送り。左右キーは各景の冒頭へ、章分けのない Index の写真はその瞬間へ移動する。10景とも箱庭を外から眺め、人物や車の動きを追う。Home は山、End はオリオン座。オリオン座を過ぎると山に戻り、逆方向にも一周できる。初回は無音。右上の Sound off を押すと演出に合わせて効果音が鳴る。Sound on を押すと消音。端末で動きを減らした場合、各景を三段階で表示する。

5景には山頂の旗を模した赤い目印に手のマークと短い操作案内が表示され、対象物と案内の両方を押せる。操作すると専用の短い演出が始まり、終わると同じスクロール位置の場面に戻る。スクロールやスワイプだけでも最後まで鑑賞できる。Index でも同じマークを表示する。[操作設計と確認方法](docs/interaction.md)

## 音響と動き

dist/sound.js が Web Audio で再生する音を端末内で合成する。外部の録音、ライブラリ、追加のダウンロードは不要。初回に音をオンにすると別スレッドで波形を作る。利用できない場合はメインスレッドで合成。常時鳴る環境音は置かず、動作の節目に短い音を鳴らす。車とジッパーは動きに合わせて音の高さと強さを変え、静止時には自動で止める。余韻が終わると無音になる。目次からのジャンプでは途中の効果音を省き、タブ非表示時は休止する。

## 開発
Node 22 以降で node --test を実行。外部パッケージ不要。単体版は次のコマンドで作る。出力先に既存ファイルがある場合は上書きしない。

    node scripts/standalone.mjs ../output.html

dist/collection.js が順序と読み込む素材、timeline.js が周回と進行度、voyage.js が視点と10種類のつなぎ、main.js が操作と読み込み、lettering.js が題字・見出しの字形を担当する。各景は scenes.js と motion.js の共通処理を使う。各景の編集後は @napi-rs/canvas 0.1.100 を参照できる環境で node scripts/previews.cjs を実行し、目次画像と単体版を更新する。

[コンセプト](docs/concept.md) / [美術と調査](docs/art-direction.md) / [絵コンテ](docs/storyboard.md) / [素材台帳](docs/assets.md) / [実装計画](docs/implementation-plan.md)

### 赤いバンを作り直す場合
@napi-rs/canvas が参照できる環境で node scripts/van.cjs を実行。scripts/source 内の原画を参照し、81方向と傾き3段階の計243コマの車体を dist/art/turn.webp に書き出す。1コマ176×144、9列で配置。寸法を変えたら dist/journey.js も合わせる。車と麺を再生成した場合は、その後に目次と単体版を更新する。

### 巻いた麺を作り直す場合
通常は同梱の coils.webp をそのまま使う。形状や照明を変える場合のみ、Node から @napi-rs/canvas 0.1.100 を参照できる環境で node scripts/coils.cjs を実行する。出力は既存の dist/art/coils.webp を更新する。コマ数や寸法を変えたら dist/pasta.js の切り出しも合わせる。

### URL と共有用画像
[作品を開く](https://small-things-big-world.vercel.app/) · [共有画像](https://small-things-big-world.vercel.app/share.jpg)

GitHub リポジトリは Private。Vercel の GitHub 連携で main の更新を自動デプロイする。配信対象は dist のみ。scripts/vercel-build.mjs がビルド時に VERCEL_PROJECT_PRODUCTION_URL を使って canonical と共有カードの URL を設定する。ドメインを変更する場合は単体版用に dist/index.html の URL とこの案内も更新する。

アイコンを変更する場合は dist/favicon.svg を編集し、目次と同じ環境で node scripts/identity.cjs を実行する。node scripts/previews.cjs は共有用の share.jpg も更新する。最後に単体版を書き出す。

### 人物とツバメの再生成

配信時は dist/art の WebP を使う。再生成時はリポジトリのルートで作業する。

1. 以前の作業用ディレクトリ `../bake11` があれば別名に退避する。中断から再開する場合に限り、既存の PNG を再利用する。
2. `node scripts/poses.cjs` で階段の接地点から姿勢データを作る。
3. Blender 5.2 のテキストエディターで `scripts/figures.py` を開き、スクリプトを実行する。Cycles の CPU で描画し、`../bake11/progress.txt` が done になったら次へ進む。
4. `node scripts/figures.cjs` で枠のはみ出しを検査し、雪山64コマ、パスタ64コマ、階段483コマ、ツバメ125コマを4枚にまとめる。

オレンジだけを作り直す場合は `node scripts/press.cjs` を使う。各変換には @napi-rs/canvas を使用。素材更新後は目次と単体版を更新し、`node --test` を実行する。
