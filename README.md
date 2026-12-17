# Small Things, Big World.

身近なモノから、世界が生まれる。12作品中の3景を試せるスクロール作品。

## 起動
dist/index.html をブラウザで開く。ビルド、通信、パッケージのインストールは不要。HTTP 経由で見る場合はこのディレクトリで次を実行し http://127.0.0.1:4187 を開く。

    python3 -m http.server 4187 --bind 127.0.0.1 --directory dist

## 体験
スクロール、スワイプ、上下キーで進行・逆送り。左右キーと Index で移動。最終画面の Back to start で最初に戻る。Sound は初期状態でオフ。端末で動きを減らした場合、各景は三段階で変化する。

1. Sugar Peaks（本編01）網付きスプーンから落ちる粉砂糖が、峰から山裾に積もる。
2. Unzip the Canal（本編08）真鍮の引き手で縫い目が開いて小舟が通る。
3. Cosmic Coffee（本編12）マドラーで混ぜたミルクの渦から銀河に入る。

## 開発
Node 22 以降の node --test で時間軸を検証する。dist 内の timeline.js が進行度、scenes.js が共通描画、mountain.js・canal.js・coffee.js が各景の演出、main.js が操作と読み込み。画面の番号は試作内の順番。残り9景は [絵コンテ](docs/storyboard.md) を参照。背景画像は新規生成した試作用素材。粉の軌跡とミルクの流れはスクロール位置から計算する。小舟は簡略化した模型表現。

[コンセプト](docs/concept.md) / [美術設計と調査](docs/art-direction.md) / [素材台帳](docs/assets.md) / [実装計画](docs/implementation-plan.md)
