const diamond = ['50,10 90,50 50,90 10,50'];
const triangle = ['50,10 90,50 10,50'];
const downTriangle = ['10,50 90,50 50,90'];
const leftEar = ['10,50 39,50 22.5,62.5', '31,78 39,50 22.5,62.5'];
const rightEar = ['90,50 61,50 77.5,62.5', '69,78 61,50 77.5,62.5'];
const dogHead = ['39,50 61,50 77.5,62.5 61,79 39,79 22.5,62.5', leftEar[1], rightEar[1], '39,79 61,79 50,68'];
const leftPetal = ['10,50 25,35 50,50', '30,15 25,35 50,50'];
const rightPetal = ['90,50 75,35 50,50', '70,15 75,35 50,50'];
const cupLeft = ['10,50 26.6,33.4 43.9,50', '73.4,33.4 26.6,33.4 43.9,50'];
const cupRight = ['90,50 73.4,33.4 56.1,50', '26.6,33.4 73.4,33.4 56.1,50'];
const cupClosed = ['26.6,33.4 50,10 73.4,33.4 56.1,50 43.9,50', cupLeft[1], cupRight[1]];
const cupTop = ['26.6,33.4 50,10 73.4,33.4', '26.6,33.4 50,56.8 73.4,33.4'];
const cupFront = ['26.6,33.4 73.4,33.4 56.1,50 43.9,50', '26.6,33.4 73.4,33.4 56.1,50 50,49'];
const pocket = ['50,10 90,50 10,50', '30,30 70,30 50,50'];
const bookmarkLeft = ['10,50 30,30 50,50', '50,10 30,30 50,50'];
const bookmarkRight = ['90,50 70,30 50,50', '50,10 70,30 50,50'];

const foldUp = {
  say: 'Turn the square like a diamond. Fold the bottom tip to the top.',
  faces: diamond, from: [50,90], to: [50,10], crease: [10,50,90,50],
  flap: [downTriangle[0], triangle[0]],
};

export const squareCrafts = {
  tulip: {
    name: 'Paper tulip', tip: 'Draw a stem and leaves, then add your tulip to a card.',
    paper: 'square', hue: 339, art: ['50,10 75,35 50,50 25,35', leftPetal[1], rightPetal[1]],
    folds: [
      foldUp,
      { say: 'Lift the left tip up and out, a little to the left of the middle tip.', faces: triangle,
        from: [10,50], to: [30,15], crease: [25,35,50,50], flap: leftPetal },
      { say: 'Fold the right tip up and out to make the other petal.', faces: ['50,10 90,50 50,50 25,35', leftPetal[1]],
        from: [90,50], to: [70,15], crease: [75,35,50,50], flap: rightPetal },
    ],
  },
  dog: {
    name: 'Paper puppy', tip: 'Use a pencil to give your puppy eyes, a nose, and a smile.',
    paper: 'square', hue: 27, art: dogHead, detail: '<g fill="#634233" stroke="none"><ellipse cx="42" cy="61" rx="1.35" ry="2"/><ellipse cx="58" cy="61" rx="1.35" ry="2"/><path d="M47 69 Q50 67 53 69 Q52 72 50 73 Q48 72 47 69"/></g><path d="M46 75q2 2 4 0q2 2 4 0" fill="none" stroke="#634233" stroke-width=".65"/>',
    folds: [
      { say: 'Turn the square like a diamond. Fold the top tip down to the bottom.', faces: diamond,
        from: [50,10], to: [50,90], crease: [10,50,90,50], flap: [triangle[0], downTriangle[0]] },
      { say: 'Fold the left corner down to make a floppy ear.', faces: downTriangle,
        from: [10,50], to: [31,78], crease: [39,50,22.5,62.5], flap: leftEar },
      { say: 'Fold the right corner down to match the first ear.', faces: ['39,50 90,50 50,90 22.5,62.5', leftEar[1]],
        from: [90,50], to: [69,78], crease: [61,50,77.5,62.5], flap: rightEar },
      { say: 'Fold the bottom point up to make the puppy’s muzzle.',
        faces: ['39,50 61,50 77.5,62.5 50,90 22.5,62.5', leftEar[1], rightEar[1]],
        from: [50,90], to: [50,68], crease: [39,79,61,79], flap: ['39,79 61,79 50,90', dogHead[3]] },
    ],
  },
  cup: {
    name: 'Paper cup', tip: 'Open the cup and use it to hold little paper scraps or pencil shavings.',
    paper: 'square', hue: 178,
    art: ['24,32 48,24 76,32 63,65 40,65', '24,32 48,24 76,32 50,43', '24,32 50,43 76,32 63,65 40,65'],
    detail: '<path d="M29 32L48 26 71 32 50 40Z" fill="#507f78" stroke="#42716c"/><path d="M29 32L50 40 71 32" fill="none" stroke="#d2f1eb" stroke-width=".7"/>',
    folds: [
      foldUp,
      { say: 'Fold the left tip across to the mark on the right slanted edge.', faces: triangle,
        from: [10,50], to: [73.4,33.4], crease: [26.6,33.4,43.9,50], flap: cupLeft },
      { say: 'Fold the right tip across to the same height on the left.',
        faces: ['26.6,33.4 50,10 90,50 43.9,50', cupLeft[1]],
        from: [90,50], to: [26.6,33.4], crease: [73.4,33.4,56.1,50], flap: cupRight },
      { say: 'Fold the front top point down over the rim.', faces: cupClosed,
        from: [50,10], to: [50,56.8], crease: [26.6,33.4,73.4,33.4], flap: cupTop },
      { say: 'Turn it over. Fold the other top point down on the back.', faces: cupClosed,
        from: [50,10], to: [50,56.8], crease: [26.6,33.4,73.4,33.4], flap: cupTop },
      { say: 'Pull the two layers apart at the rim, then flatten the bottom.', faces: cupFront,
        from: [50,33.4], to: [50,21], morph: ['26.6,33.4 73.4,33.4 56.1,50 43.9,50', '26.6,26 73.4,26 60,57 40,57'] },
    ],
  },
  bookmark: {
    name: 'Corner bookmark', tip: 'Slip the pocket over a page corner and mark where you stopped reading.',
    paper: 'square', hue: 215, art: ['50,12 85,48 50,84 15,48', '15,48 50,52 85,48 50,84', '15,48 50,84 50,53'],
    folds: [
      foldUp,
      { say: 'Fold just the front top tip down to the middle of the bottom edge.', faces: triangle,
        from: [50,10], to: [50,50], crease: [30,30,70,30],
        flap: ['30,30 50,10 70,30', pocket[1]] },
      { say: 'Fold the left tip up to the top point.', faces: pocket,
        from: [10,50], to: [50,10], crease: [30,30,50,50], flap: bookmarkLeft },
      { say: 'Fold the right tip up to meet it.', faces: ['50,10 90,50 50,50 30,30',pocket[1],bookmarkLeft[1]],
        from: [90,50], to: [50,10], crease: [70,30,50,50], flap: bookmarkRight },
      { say: 'Lift the pocket and tuck the left flap’s top point inside it.',
        faces: ['50,10 70,30 50,50 30,30', bookmarkLeft[1], bookmarkRight[1]],
        from: [46,13], to: [44,45], crease: [30,30,50,30],
        flap: ['30,30 50,10 50,30','30,30 50,50 50,30'] },
      { say: 'Tuck the right flap into the same pocket. Press the bookmark flat.',
        faces: ['50,10 70,30 50,50 30,30', '30,30 50,50 50,30', bookmarkRight[1]],
        from: [54,13], to: [56,45], crease: [50,30,70,30],
        flap: ['50,30 50,10 70,30','50,30 50,50 70,30'] },
    ],
  },
};
