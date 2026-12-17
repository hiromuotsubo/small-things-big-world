const chapters=['The Mountains','On the Road','Wild Waters','Into the Sky'];
const collection=[
  ['Sugar Peaks',mountain,['ridge','winter','spoon']],
  ['A Grain of Snow',ski,['drift','empty','slope','bank','rider','tumble','board','downhill']],
  ['Pasta Patrol',rescue,['noodle','coils','climber','hiker','ledge']],
  ['Paper Steps',stairs,['carton','plain','hiker']],
  ['Roll Out the Road',road,['ribbon','bare','van','headon','drive','dash','maple']],
  ['A Twist of Autumn',autumn,['brass','leaf','carpet']],
  ['Taking Flight',flight,['port','grater','chocolate']],
  ['Unzip the Canal',canal,['canal','slider']],
  ['Mint Break',surf,['paste','flat','tube','surfer','barrel','nose']],
  ['Citrus Dusk',sunset,['blue','dusk','mandarin','juice']],
  ['Paper Orion',stars,['night','punch']],
];
const label=n=>String(n).padStart(2,'0');
function assetUrl(name){return window.embeddedArt?.[name]??('art/'+name+'.webp')}
const postcards=[.42,.362,.596,.782,.638,.51,.49,.435,.76,.66,.94];
const descriptions=[
  'A silver sieve dusts the mountain and a tiny red cabin with sugar.',
  'A glass jar tips. Ride down the snowy slope and tumble into the powder.',
  'A fork reels in a strand of spaghetti to lift the traveller to the cliff.',
  'Three hikers climb the flutes inside a torn sheet of cardboard.',
  'Tape unrolls into a road. A red maple leaf lands on the windscreen.',
  'A sharpener turns a red pencil into a carpet of maple leaves.',
  'Chocolate shavings spread their wings and fly out over the harbour.',
  'A brass zipper parts the town. A tiny boat sails down the canal.',
  'A stripe of mint toothpaste curls into a wave. Ride inside the curl.',
  'Three squeezes of an orange stain the sea and sky at dusk.',
  'A hole punch lights Orion above the lighthouse. One star opens onto the mountain.'
];
