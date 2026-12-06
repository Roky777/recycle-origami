// The cuts are traced in the original PNG coordinate space. The small overlaps
// along adjacent cuts prevent a light seam when the registered layers are stacked.
const foodSeam = 'M165 455 Q175 501 293 519 C550 566 845 551 1032 479';
const reuseSeam = 'M90 289 Q198 319 388 326 Q674 345 827 332 Q995 319 1218 228';

export const paintedBins = {
  food: {
    source: [1218, 1292], trim: [141, 63, 905, 1171], bounds: [37, 37, 239, 302],
    seam: [[54, 147], [154, 174], [266, 147]], pivot: [72, 144], swing: -24,
    eyes: [[124, 115, 18], [196, 111, 19]], eyesOnLid: true,
    cuts: {
      side: foodSeam + ' L390 850 461 1140 78 1075Z',
      front: 'M286 513 C540 557 843 549 1032 479 L1124 1084 Q759 1197 222 1085 Q407 827 286 513Z',
      base: 'M70 1024 Q290 1139 614 1124 Q922 1123 1104 1043 L1137 1285H56Z',
      lid: foodSeam + ' L1152 18 100 0Z',
    },
  },
  paper: {
    source: [1086, 1448], trim: [143, 46, 784, 1364], bounds: [32, 25, 250, 317],
    slot: { left: 95, right: 246, top: 126.5, bottom: 148 }, eyes: [[129, 99, 18], [211, 100, 18]],
    cuts: {
      side: 'M100 88 271 91 279 1346 112 1300Z',
      front: 'M250 89 956 83 939 1320 252 1325Z',
      base: 'M118 1250 257 1308Q540 1317 926 1274L988 1440 112 1434Z',
      crown: 'M136 189 255 129 274 108Q435 90 881 109L916 155 952 0 111 0Z',
      lid: 'M345 490Q547 485 800 489L812 566Q606 576 348 573Z',
    },
  },
  reuse: {
    source: [1312, 1199], trim: [104, 62, 1103, 1093], bounds: [24, 55, 272, 285],
    seam: [[44, 120], [126, 132], [207, 125]], pivot: [253, 116], swing: 25,
    eyes: [[93, 106, 17], [158, 107, 18]], eyesOnLid: true,
    wheelPivots: [[94, 304], [250, 299]],
    cuts: {
      side: reuseSeam + ' L1050 943 896 1024 781 1075 778 700 842 386Z',
      front: 'M155 308Q552 347 902 329L855 605 801 1067 660 1112 412 1071 436 965 422 910 394 882 351 874 311 876 263 911Z',
      base: 'M416 1019Q692 1127 900 1010L913 1107 420 1142Z',
      lid: reuseSeam + ' L1257 11H77Z',
      'front-wheel': 'M269 943Q280 895 322 880Q368 866 401 893Q426 924 427 990Q425 1073 395 1121Q363 1173 309 1158Q261 1139 256 1063Q254 997 269 943Z',
      'rear-wheel': 'M900 971Q914 900 953 872Q999 844 1036 871Q1065 898 1072 952Q1078 1018 1053 1084Q1030 1137 981 1143Q930 1142 908 1093Q889 1042 900 971Z',
    },
  },
};

export const paintedPanel = (kind, panel) => `painted-bin-${kind}-${panel}.png`;
export const paintedBrow = kind => `painted-brow-${kind}.png`;
