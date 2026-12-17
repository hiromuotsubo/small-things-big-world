// Cut for this piece at 100 units per cap. Curves overshoot the baseline.
// Each advance is the ink width, before tracking and optical pair corrections.
const cuts={
  A:[93,'M0 100 30 0H64L93 100H64L60 82H32L28 100ZM36 61 46 24 55 61Z'],
  B:[81,'M2 0H42Q77 0 77 25Q77 41 63 47Q80 52 80 71Q80 100 43 100H2ZM29 20V39H40C54 39 54 20 40 20ZM29 58V80H41C57 80 57 58 41 58Z'],
  C:[86,'M85 34 59 39C55 11 29 18 29 50C29 84 56 88 59 61L86 67C82 90 66 102 44 102C15 102 0 81 0 50C0 21 15-2 45-2Q79-2 85 34Z'],
  D:[87,'M2 0H37Q86 0 86 49Q86 100 38 100H2ZM30 22V78H36Q57 78 57 49Q57 22 36 22Z'],
  E:[71,'M2 0H70V23H30V38H63V60H30V77H71V100H2Z'],
  F:[70,'M2 0H70V24H30V42H63V65H30V100H2Z'],
  G:[90,'M87 29 61 36C54 12 29 18 29 50Q29 80 48 80Q62 80 63 64H45V45H89V55C89 85 75 102 46 102C16 102 0 81 0 51C0 21 17-2 47-2Q78-2 87 29Z'],
  H:[86,'M2 0H30V36H56V0H84V100H56V61H30V100H2Z'],
  I:[32,'M2 0H30V100H2Z'],
  K:[88,'M2 0H30V39L55 0H86L54 46 88 100H55L30 57V100H2Z'],
  L:[69,'M2 0H30V76H69V100H2Z'],
  M:[110,'M0 100 5 0H38L55 56 72 0H105L110 100H83L81 43 64 100H45L28 43 26 100Z'],
  N:[88,'M2 0H29L61 53 59 0H86V100H60L27 46 29 100H2Z'],
  O:[92,'M46-2C107-2 107 102 46 102C-15 102-15-2 46-2ZM46 22C23 22 23 78 46 78C69 78 69 22 46 22Z'],
  P:[79,'M2 0H41C93 0 92 71 41 71H30V100H2ZM30 22V49H39C56 49 56 22 39 22Z'],
  R:[85,'M2 0H43C84 0 94 46 64 63L85 100H53L37 69H30V100H2ZM30 22V48H40C57 48 57 22 40 22Z'],
  S:[80,'M0 79 21 64Q30 80 45 80C56 80 57 70 46 66L25 58C-10 45-3-2 39-2Q65-2 78 18L58 33Q48 20 36 20C26 20 25 30 35 34L55 41C93 54 85 102 41 102Q12 102 0 79Z'],
  T:[80,'M0 0H80V25H54V100H26V25H0Z'],
  U:[87,'M2 0H30V59C30 85 57 85 57 59V0H85V61C85 116 2 116 2 61Z'],
  W:[121,'M0 0H28L37 59 50 0H72L85 59 94 0H121L101 100H73L60 46 48 100H20Z'],
  X:[88,'M0 0H31L45 28 59 0H88L61 49 88 100H57L43 70 28 100H0L27 49Z'],
  Z:[78,'M2 0H76V20L37 76H77V100H0V80L39 24H2Z'],
  ',':[30,'M2 85C2 64 32 64 30 86Q29 107 7 119L1 109Q10 103 12 98Q2 96 2 85Z'],
  '.':[32,'M0 85A16 16 0 1 0 32 85A16 16 0 1 0 0 85Z'],
  ' ':[34,'']
};
// The large counters hide a snowy summit and a breaking wave.
// Keep them open and plain at caption size.
const landscapes={
  A:'M0 100 32 0H62L93 100H64L59 82H33L28 100ZM28 64 46 21 65 64 53 56 46 63 39 56Z',
  O:'M46-2C107-2 107 102 46 102C-15 102-15-2 46-2ZM27 57C34 47 46 42 56 51C47 49 44 58 52 63C72 70 72 21 46 21C31 21 24 39 27 57Z'
};
const kern={LA:-3,TA:-8,AT:-8,PA:-7,RA:-3,OT:-2,WO:-4,OR:-1,RO:-2,'S,':-1,'D.':-4};
function lettering(text,display=false){
  let x=3;
  const paths=[...text.toUpperCase()].map((letter,i,letters)=>{
    const [width,outline]=cuts[letter];
    const path=display&&landscapes[letter]||outline;
    x+=kern[letters[i-1]+letter]||0;
    const left=x;
    x+=width+(display?5:8);
    if(!path)return '';
    const style=letter==='.'?' class="seed"':'';
    return '<path'+style+' transform="translate('+left+' 0)" d="'+path+'"/>';
  });
  return '<svg aria-hidden="true" viewBox="0 -5 '+(x-(display?2:5))+' 110" fill-rule="evenodd">'+paths.join('')+'</svg>';
}
function wordmark(){
  return '<span class="sr">Small Things, Big World.</span>'+
    lettering('Small Things,',true)+lettering('Big World.',true);
}
function caption(text){
  if([...text.toUpperCase()].some(c=>!cuts[c]))return text;
  return '<span class="sr">'+text+'</span>'+lettering(text);
}
