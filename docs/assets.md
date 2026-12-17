# 素材台帳

dist/art 内の46点のうち44点は本件用に画像生成ツールで新規に作成し WebP 化。冬の山、空の瓶、瓶を除いた斜面、粉が積もった斜面、波になる前のペースト、無地の段ボール、草地、削る前の鉛筆削り、落ち葉の絨毯、岬の昼と夕方は本件用の原画をもとに作った差分。参考画像や外部配布の写真、音源、フォントファイルは収録していない。

|ファイル|内容・用途|
|---|---|
|ridge.webp|赤い小屋、登山者を含む岩山の遠景|
|winter.webp|同画角の雪化粧。生成差分のため輪郭に微差あり|
|spoon.webp|粉砂糖を盛った網付きの粉ふりスプーン。透過、横幅1400px|
|slider.webp|真鍮のスライダーと引き手を真上から見た透過素材。横幅420px|
|canal.webp|運河と両岸を真上から見た原板。中央の水面と岸を分けて描画|
|drift.webp、empty.webp|粉の入った瓶と空瓶。口と胴を共通の座標で傾け、流れには粉の部分を抽出して使う|
|slope.webp、bank.webp|瓶のない雪面と積もった粉の山。旗や木が重ならないように着地点だけを抽出|
|rider.webp、tumble.webp|スノーボーダーの滑走と転倒|
|noodle.webp|垂れた麺の表面と丸い先端|
|coils.webp|自作の立体形状から scripts/coils.cjs で描画した一回転分の麺。12列8行、1コマ288×243。画像の書き出しにのみ @napi-rs/canvas 0.1.100（MIT）を使用。ライブラリ本体は配布物に含めない|
|ledge.webp、climber.webp、hiker.webp|岩棚、救助される人、赤い旅人。階段でも旅人を使用|
|carton.webp、plain.webp|階段になった段ボールと破れる前の紙面|
|ribbon.webp、bare.webp|布テープが道になる丘、草地の差分|
|van.webp、headon.webp|赤いバンの横と前|
|brass.webp、leaf.webp、carpet.webp|鉛筆削りと木立、落ち葉、赤い絨毯|
|port.webp、grater.webp、chocolate.webp|港、おろし器、チョコレート|
|flat.webp、paste.webp、tube.webp、surfer.webp|波先まで続く平らなペーストの断面、波の内側の水面、チューブ、サーファー|
|blue.webp、dusk.webp、mandarin.webp、juice.webp|昼と夕暮れの海、みかん、果汁と滴の透過素材|
|night.webp、punch.webp|灯台のある海と穴あけ器|
|downhill.webp、board.webp|滑走者の目線から見た雪の谷と赤い板先|
|drive.webp、dash.webp、maple.webp|曲がり道、車内の計器盤、フロントガラスに舞い込む葉|
|barrel.webp、nose.webp|波の内側と赤い線の入ったサーフボード|
|previews.webp|本作のCanvas描画から作った目次用の11コマ|

ファスナーの歯と織り布・船・粉・積雪マスク・フォークの軸回転・星座・アイコンはこのサイト用にコードで制作。題字・左下の11景の作品名・目次見出しは dist/lettering.js に新規に描いた英字の SVG パスを使用。雪山と小旗を載せたスプーンのロゴは dist/index.html 内の自作 SVG。目次の各景にも同じ字形を使う。説明文、章名、操作部には端末標準フォントを使用。調査資料は art-direction.md に記載し、発想の参考に限定。外部素材を追加するときはファイル名、作者、取得URL、取得日、利用条件、クレジット、加工の可否を確認して追記する。公開前に類似性と利用条件を再確認する。
