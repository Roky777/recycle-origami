export const litter = {
  sheet: ['harbor-litter-paper.png', 'Used paper', 'paper'],
  snip: ['harbor-litter-offcut.png', 'Cardboard offcut', 'paper'],
  news: ['harbor-litter-newspaper.png', 'Folded newspaper', 'paper'],
  carton: ['harbor-litter-egg-carton.png', 'Paper egg carton', 'paper'],
  tube: ['harbor-litter-tube.png', 'Cardboard tube', 'paper'],
  envelope: ['harbor-litter-envelope.png', 'Paper envelope', 'paper'],
  peel: ['harbor-litter-peel.png', 'Banana peel', 'food'],
  core: ['harbor-litter-core.png', 'Apple core', 'food'],
  orange: ['harbor-litter-orange.png', 'Orange peel', 'food'],
  melon: ['harbor-litter-melon.png', 'Watermelon rind', 'food'],
  carrot: ['harbor-litter-carrot.png', 'Carrot ends', 'food'],
  corn: ['harbor-litter-corn.png', 'Corn cob', 'food'],
  pot: ['harbor-litter-pot.png', 'Intact flowerpot', 'reuse'],
  flask: ['harbor-litter-flask.png', 'Refillable water bottle', 'reuse'],
  pouch: ['harbor-litter-pouch.png', 'Cloth drawstring pouch', 'reuse'],
  pin: ['harbor-litter-clothespin.png', 'Wooden clothespin', 'reuse'],
  bucket: ['harbor-litter-bucket.png', 'Sand bucket', 'reuse'],
};

export const practiceLitter = [
  'sheet', 'peel', 'pot', 'snip', 'core', 'flask', 'news', 'orange', 'pouch',
  'carton', 'melon', 'pin', 'tube', 'carrot', 'bucket', 'envelope', 'corn',
].map(key => litter[key]);
