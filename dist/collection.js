const collection=[
  ['Sugar Peaks',mountain,['ridge','winter','spoon']],
  ['A Grain of Snow',ski,['drift','empty','slope','bank','carve']],
  ['Pasta Patrol',rescue,['noodle','coils','grip','cheese','toast']],
  ['Paper Steps',stairs,['carton','plain','stride']],
  ['Roll Out the Road',road,['ribbon','bare','turn','maple']],
  ['A Twist of Autumn',autumn,['brass','leaf','carpet']],
  ['Taking Flight',flight,['port','grater','chocolate','swallow']],
  ['Unzip the Canal',canal,['canal','slider']],
  ['Citrus Dusk',sunset,['blue','dusk','squeeze','juice']],
  ['Paper Orion',stars,['night','punch']],
];
const label=n=>String(n).padStart(2,'0');
function assetUrl(name){return window.embeddedArt?.[name]??('art/'+name+'.webp')}
const postcards=[.42,.362,.596,.398,.638,.51,.698,.265,.454,.974];
const descriptions=[
  'A silver sieve dusts the mountain and a tiny red cabin with sugar.',
  'A glass jar tips. A tiny snowboarder tumbles in the falling powder.',
  'A fork reels in a strand of spaghetti to lift the traveller from a stack of garlic toast onto a block of Swiss cheese.',
  'Three hikers climb the flutes inside a torn sheet of cardboard. The leader catches his breath by the red flag.',
  'Tape unrolls into a road. A red van follows the bends as maple leaves drift over the hill.',
  'A sharpener turns a red pencil into a carpet of maple leaves.',
  'Chocolate shavings spread their wings and fly out over the harbour.',
  'A brass zipper parts the town. A tiny boat sails down the canal.',
  'Three squeezes of an orange stain the sea and sky at dusk.',
  'A hole punch lights Orion above the lighthouse. The central belt star expands to reveal the mountain.'
];
