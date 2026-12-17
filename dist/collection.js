const chapters=['The Mountains','On the Road','Wild Waters','Into the Sky'];
const collection=[
  ['Sugar Peaks',mountain,['ridge','winter','spoon']],
  ['A Grain of Snow',ski,['drift','empty','slope','bank','rider','tumble']],
  ['Pasta Patrol',rescue,['noodle','coils','climber','hiker','ledge']],
  ['Paper Steps',stairs,['carton','plain','hiker']],
  ['Roll Out the Road',road,['ribbon','bare','van','headon']],
  ['A Twist of Autumn',autumn,['brass','leaf','carpet']],
  ['Taking Flight',flight,['port','grater','chocolate']],
  ['Unzip the Canal',canal,['canal','slider']],
  ['Mint Break',surf,['paste','flat','tube','surfer']],
  ['Citrus Dusk',sunset,['blue','dusk','mandarin','juice']],
  ['Paper Orion',stars,['night','punch']],
];
const label=n=>String(n).padStart(2,'0');
function assetUrl(name){return window.embeddedArt?.[name]??('art/'+name+'.webp')}
