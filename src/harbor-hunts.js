// Coordinates are registered to the painted plates. Size changes with depth,
// and the pose describes how each item rests against the scenery.
export const harborHunts = [
  { route: 'food', pieces: [
    ['sheet',22,62,3.5,-22,'shade'], ['peel',49,76,4.1,23,'flat'], ['pot',85,67,3.7,-14,'hidden'],
    ['snip',34,84,4.4,32,'flat'], ['carrot',15,80,4.4,9,'shade'], ['envelope',39,54,3.4,-10,'hidden'],
    ['pin',69,93,4.6,-20,'hidden'], ['orange',76,70,4.5,14,'shade'], ['core',11,67,4.2,-22,'shade'],
    ['melon',56,88,4.8,15,'flat'], ['corn',59,62,3.3,-12,'hidden'], ['news',16,63,3.9,12,'hidden'],
    ['carton',47,56,3.5,4,'shade'], ['pouch',92,76,4.8,21,'hidden'], ['tube',31,69,3.9,-39,'flat'],
  ], bonus: [['flask',67,55,4.4,28,'shade'], ['bucket',20,91,4.8,-18,'hidden'], ['sheet',63,82,4.4,19,'flat'], ['core',79,55,3.7,-17,'shade']] },
  { route: 'paper', pieces: [
    ['core',24,71,3.6,32,'shade'], ['snip',44,55,3.3,-17,'hidden'], ['pot',71,84,4.9,-25,'shade'],
    ['sheet',73,56,3.9,13,'flat'], ['melon',13,92,5.1,-18,'hidden'], ['flask',94,67,4.8,31,'hidden'],
    ['corn',36,63,3.6,24,'flat'], ['tube',64,94,5.3,-16,'flat'], ['envelope',14,61,3.8,13,'shade'],
    ['news',56,70,4.4,-23,'flat'], ['carton',84,57,4.2,22,'shade'], ['pin',40,86,4.6,-41,'flat'],
    ['orange',57,53,3.7,33,'flat'], ['pouch',15,77,3.8,28,'hidden'], ['snip',90,91,4.5,-23,'hidden'],
  ], bonus: [['peel',30,92,4.6,29,'flat'], ['bucket',81,72,4.6,22,'shade'], ['news',35,77,4.2,-11,'flat'], ['carrot',51,91,4.5,18,'flat']] },
  { route: 'reuse', pieces: [
    ['pot',28,82,4.5,-26,'shade'], ['peel',48,87,4.3,-21,'flat'], ['sheet',61,84,4.1,27,'flat'],
    ['news',17,68,3.8,-26,'flat'], ['carton',34,59,3.7,19,'shade'], ['pouch',43,68,4.4,-19,'shade'],
    ['bucket',34,94,5.3,-31,'shade'], ['melon',55,94,4.8,-23,'flat'], ['flask',13,83,4.8,58,'flat'],
    ['pin',43,55,3.8,12,'flat'], ['envelope',5,67,4.3,25,'shade'], ['tube',25,57,3.2,27,'hidden'],
    ['orange',42,76,3.6,15,'shade'], ['snip',72,91,4.4,24,'hidden'], ['corn',24,92,4.6,-22,'flat'],
  ], bonus: [['core',38,83,4.2,22,'flat'], ['pot',64,94,4.7,22,'shade'], ['peel',8,94,4.6,-21,'flat'], ['news',22,75,4.1,-6,'shade']] },
];

// Pickups near each path teach the search before the tucked-away bonus pieces.
export const fairHunts = [
  { core: [1,8,4,11,12,2,9], extra: [5,10,13] },
  { core: [3,9,0,10,2,8], extra: [4,5,11] },
  { core: [0,8,4,3,1,5,14,2], extra: [9,11,13] },
];
