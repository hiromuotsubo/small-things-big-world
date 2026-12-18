# 素材台帳

dist/art 内の36点のうち34点は本件用に画像生成ツールで新規に作成し WebP 化。冬の山、空の瓶、瓶を除いた斜面、粉が積もった斜面、無地の段ボール、草地、削る前の鉛筆削り、落ち葉の絨毯、岬の昼と夕方は本件用の原画をもとに作った差分。参考画像や外部配布の写真、音源、フォントファイルは収録していない。

|ファイル|内容・用途|
|---|---|
|ridge.webp|赤い小屋、登山者を含む岩山の遠景|
|winter.webp|同画角の雪化粧。生成差分のため輪郭に微差あり|
|spoon.webp|粉砂糖を盛った網付きの粉ふりスプーン。透過、横幅1400px|
|slider.webp|真鍮のスライダーと引き手を真上から見た透過素材。横幅420px|
|canal.webp|運河と両岸を真上から見た原板。中央の水面と岸を分けて描画|
|drift.webp、empty.webp|粉の入った瓶と空瓶。口と胴を共通の座標で傾け、流れには粉の部分を抽出して使う|
|slope.webp、bank.webp|瓶のない雪面と積もった粉の山。旗や木が重ならないように着地点だけを抽出|
|carve.webp|スノーボーダーの滑走と転倒|
|noodle.webp|垂れた麺の表面と丸い先端|
|coils.webp|自作の立体形状から scripts/coils.cjs で描画した一回転分の麺。12列8行、1コマ288×243。画像の書き出しにのみ @napi-rs/canvas 0.1.100（MIT）を使用。ライブラリ本体は配布物に含めない|
|ledge.webp、grip.webp、stride.webp|岩棚、麺につかまる人物、階段を上る3人|
|carton.webp、plain.webp|階段になった段ボールと破れる前の紙面|
|ribbon.webp、bare.webp|布テープが道になる丘、草地の差分|
|turn.webp|赤いバンの立体モデルを81方向から3段階の傾きで描画したシート|
|brass.webp、leaf.webp、carpet.webp|鉛筆削りと木立、落ち葉、赤い絨毯|
|port.webp、grater.webp、chocolate.webp|港、おろし器、チョコレート|
|blue.webp、dusk.webp、squeeze.webp、juice.webp|昼と夕暮れの海、みかん、果汁と滴の透過素材|
|night.webp、punch.webp|灯台のある海と穴あけ器|
|swallow.webp|ツバメの羽ばたき24姿勢と滑空を5方向の傾きで描画|
|maple.webp|道路から鉛筆削りへ渡るモミジ|
|previews.webp|本作のCanvas描画から作った目次用の10コマ|

ファスナーの歯と織り布・船・粉・積雪マスク・フォークの軸回転・星座・アイコンはこのサイト用にコードで制作。題字・左下の10景の作品名・目次見出しは dist/lettering.js に新規に描いた英字の SVG パスを使用。雪山と小旗を載せたスプーンのロゴは dist/index.html 内の自作 SVG。目次の各景にも同じ字形を使う。操作部には端末標準フォントを使用。調査資料は art-direction.md に記載し、発想の参考に限定。外部素材を追加するときはファイル名、作者、取得URL、取得日、利用条件、クレジット、加工の可否を確認して追記する。公開前に類似性と利用条件を再確認する。

## サイトアイコンと共有画像
- favicon.svg はスプーンと雪山のロゴを小さな表示向けに描き直した自作のパス。scripts/identity.cjs から favicon.ico（16、32、48px）、icon-32.png、apple-touch-icon.png（180px）、icon-192.png、icon-512.png を書き出す。
- share.jpg は scripts/previews.cjs が本編の雪山と自作の題字から描画した共有用画像（1200×630px）。目次と同様に外部の素材は使用していない。

## 端末内で合成する音
dist/sound.js で全波形を新規作成。24 kHz のフィルターノイズ、減衰する正弦波、短い衝撃の組み合わせから粉糖のふるいと着地、雪の粒、麺の擦れ、エンジンの排気と駆動音、紙や木の摩擦、ジッパーの歯、着水、羽ばたき、星の余韻を生成し、Web Audio で定位と強さを調整する。外部録音・楽曲の使用なし。

## 人物・車体の再構成

新しい外部素材は使っていない。人物は既存の rider、climber、hiker を質感に使い、ツバメとともに scripts/figures.py で立体形状を作成。Blender の Cycles で透過背景に描画し、scripts/figures.cjs で WebP にまとめた。オレンジは既存の mandarin を scripts/press.cjs で半球に投影し、16段階の圧縮を描画。車体は scripts/van.cjs で立体形状・車輪・照明を組み、既存の van.webp と headon.webp を塗装や窓の質感に使う。原画と旧転倒素材は scripts/source に保管。夜空の星間の光と粉糖は Canvas で描画。最後の和音は既存の音源合成処理で生成。目次画像は各景の描画関数で再生成する。

## 紙と水辺の質感

段ボールの巻き面と山頂の三角旗に plain.webp の紙目を使い、めくり終わる部分は carton.webp の折り目を支点に起こす。削り片には chocolate.webp、船の屋根には canal.webp 左岸の屋根から質感を採った。魚群、ツバメの羽、手すりと甲板は Canvas で描画。新しい外部素材や通信はない。

人物の頭部は元のミニチュアの横顔、フード、ゴーグル、帽子を断面ごとに採寸し、Blender 上で立体化した。前面に原画の色を投影し、首の向きに合わせて頭部を回転する。人物の611コマと既存のツバメ125コマを使用。
