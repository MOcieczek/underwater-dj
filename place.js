// who is where, and how big: [x, y, size, up, aside]
// x is a share of the width; y a share of the height, or with a 4th number a distance up from the bottom edge; aside keeps neighbours together on any width
const PLACE={
  jelly:[.17,.355,.42],
  fish:[.215,.135,.64],
  turtle:[.83,.175,.7],
  octopus:[.525,.322,.74],
  tubes:[.125,0,.8,375],
  coral:[.85,0,.74,370],
  star:[.362,0,.64,232,122],
  rock:[.85,0,.7,180,-186],
  scallop:[.11,0,.6,104,204],
  scallop2:[.11,0,.78,128],
  scallop3:[.11,0,.46,78,352],
  crab:[.578,0,.78,134],
  grass:[.362,0,.8,485]
};
// how far around each one a touch still counts: [across, up and down, shift down]
const R={jelly:[250,280,30],turtle:[275,190,0],fish:[270,185,0],star:[225,225,0],coral:[265,290,-40],octopus:[250,265,30],tubes:[225,215,0],scallop:[215,150,-20],scallop2:[215,150,-20],scallop3:[240,180,-20],rock:[235,235,0],grass:[140,235,-70],crab:[185,165,0]};
