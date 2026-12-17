const chapters=['The Mountains','On the Road','Wild Waters','Into the Sky'];
const collection=[
  ['Sugar Peaks',mountain,['ridge','winter','spoon'],550],
  ['A Grain of Snow',ski,['slope','bottle','skier'],730],
  ['Pasta Patrol',rescue,['canyon','fork','climber','hiker','ledge'],420],
  ['Paper Steps',stairs,['paper','hiker'],370],
  ['Roll Out the Road',road,['valley','tape','van','ledge'],650],
  ['A Twist of Autumn',autumn,['forest','pencil','leaf'],810],
  ['Taking Flight',flight,['port','grater','chocolate'],1320],
  ['Unzip the Canal',canal,['canal','slider'],1150],
  ['Mint Break',surf,['swell','tube','surfer'],920],
  ['Citrus Dusk',sunset,['sea','mandarin'],540],
  ['Pinholes of Light',stars,['night','punch'],310],
  ['Cosmic Coffee',coffee,['coffee','galaxy'],245],
];
const label=n=>String(n).padStart(2,'0');
function assetUrl(name){return window.embeddedArt?.[name]??('art/'+name+'.webp')}
