window.Odyssey = window.Odyssey || {};

window.Odyssey.LEVELS = [
  {
    id: 1,
    name: 'NIVEL 1: CUEVA DE POLIFEMO',
    subtitle: 'Isla de los Cíclopes',
    introText: 'Odiseo desembarca en la caverna del gigante hijo de Poseidón. Solo el acero y el ingenio abrirán la salida.',
    victoryText: '¡Polifemo ha sido cegado y derrotado! Odiseo y sus hombres escapan hacia el Mar Egeo.',
    width: 2880,
    height: 540,
    bossArenaX: 2040,
    theme: {
      skyTop: '#160b0e',
      skyBottom: '#2d1316',
      moonColor: '#d96b38',
      pillarColor: '#3a2626',
      brickColor: '#563532',
      brickTrim: '#8b5748',
      hazardColor: '#b83214',
      hazardLabel: 'lava'
    },
    platforms: [
      { x: 0, y: 460, w: 720, h: 80, solid: true },
      { x: 240, y: 360, w: 140, h: 20 },
      { x: 470, y: 300, w: 130, h: 20 },
      { x: 780, y: 460, w: 540, h: 80, solid: true },
      { x: 860, y: 350, w: 130, h: 20 },
      { x: 1090, y: 280, w: 150, h: 20 },
      { x: 1390, y: 460, w: 620, h: 80, solid: true },
      { x: 1490, y: 360, w: 140, h: 20 },
      { x: 1710, y: 295, w: 140, h: 20 },
      { x: 2010, y: 460, w: 870, h: 80, solid: true },
      { x: 2150, y: 345, w: 130, h: 20 },
      { x: 2600, y: 345, w: 130, h: 20 }
    ],
    braziers: [
      { x: 180, y: 424, drop: 'heart' },
      { x: 310, y: 324, drop: 'dagger' },
      { x: 530, y: 264, drop: 'heart' },
      { x: 920, y: 314, drop: 'meat' },
      { x: 1160, y: 244, drop: 'axe' },
      { x: 1560, y: 324, drop: 'heart' },
      { x: 1780, y: 259, drop: 'heart' },
      { x: 1960, y: 424, drop: 'meat' }
    ],
    enemySpawns: [
      { type: 'skeleton', x: 430, y: 400 },
      { type: 'bat', x: 640, y: 220 },
      { type: 'skeleton', x: 980, y: 400 },
      { type: 'bat', x: 1220, y: 190 },
      { type: 'skeleton', x: 1540, y: 400 },
      { type: 'skeleton', x: 1820, y: 400 },
      { type: 'bat', x: 1880, y: 200 }
    ],
    boss: {
      type: 'polyphemus',
      name: 'POLIFEMO',
      title: 'El Cíclope Devorador',
      maxHp: 24,
      x: 2680,
      y: 332
    }
  },
  {
    id: 2,
    name: 'NIVEL 2: ACANTILADOS DE LAS SIRENAS',
    subtitle: 'Mar Egeo Nocturno',
    introText: 'Atado al mástil de su voluntad, Odiseo cruza los acantilados malditos donde el canto mortal atrae a los navegantes.',
    victoryText: '¡El canto de Parténope se apaga en la espuma! La nave continúa hacia el estrecho.',
    width: 3000,
    height: 540,
    bossArenaX: 2140,
    theme: {
      skyTop: '#081124',
      skyBottom: '#13294b',
      moonColor: '#e8effa',
      pillarColor: '#1f324d',
      brickColor: '#2c425e',
      brickTrim: '#5e83a8',
      hazardColor: '#0e3c6b',
      hazardLabel: 'sea'
    },
    platforms: [
      { x: 0, y: 460, w: 500, h: 80, solid: true },
      { x: 560, y: 400, w: 160, h: 22 },
      { x: 790, y: 340, w: 150, h: 22 },
      { x: 1010, y: 460, w: 480, h: 80, solid: true },
      { x: 1140, y: 335, w: 160, h: 22 },
      { x: 1560, y: 380, w: 150, h: 22 },
      { x: 1780, y: 460, w: 330, h: 80, solid: true },
      { x: 2110, y: 460, w: 890, h: 80, solid: true },
      { x: 2240, y: 350, w: 140, h: 20 },
      { x: 2510, y: 290, w: 150, h: 20 },
      { x: 2770, y: 350, w: 130, h: 20 }
    ],
    braziers: [
      { x: 170, y: 424, drop: 'heart' },
      { x: 420, y: 424, drop: 'axe' },
      { x: 640, y: 364, drop: 'heart' },
      { x: 1210, y: 299, drop: 'meat' },
      { x: 1420, y: 424, drop: 'fire' },
      { x: 1630, y: 344, drop: 'heart' },
      { x: 1960, y: 424, drop: 'meat' }
    ],
    enemySpawns: [
      { type: 'drowned', x: 340, y: 400 },
      { type: 'siren_harpy', x: 640, y: 200 },
      { type: 'drowned', x: 1120, y: 400 },
      { type: 'siren_harpy', x: 1300, y: 180 },
      { type: 'siren_harpy', x: 1650, y: 200 },
      { type: 'drowned', x: 1920, y: 400 }
    ],
    boss: {
      type: 'siren_queen',
      name: 'PARTÉNOPE',
      title: 'Reina de las Sirenas',
      maxHp: 28,
      x: 2720,
      y: 220
    }
  },
  {
    id: 3,
    name: 'NIVEL 3: ESTRECHO DE ESCILA',
    subtitle: 'Las Fauces del Abismo',
    introText: 'Entre remolinos negros y restos de trirremes, las cabezas de Escila acechan desde la bruma.',
    victoryText: '¡Escila retrocede herida a las profundidades! Solo queda la isla de la hechicera Circe.',
    width: 3100,
    height: 540,
    bossArenaX: 2240,
    theme: {
      skyTop: '#0b1414',
      skyBottom: '#132b26',
      moonColor: '#7be0b8',
      pillarColor: '#1f3631',
      brickColor: '#2c4740',
      brickTrim: '#4c8273',
      hazardColor: '#092e28',
      hazardLabel: 'abyss'
    },
    platforms: [
      { x: 0, y: 460, w: 460, h: 80, solid: true },
      { x: 520, y: 390, w: 130, h: 20 },
      { x: 710, y: 320, w: 140, h: 20 },
      { x: 920, y: 460, w: 460, h: 80, solid: true },
      { x: 1050, y: 340, w: 140, h: 20 },
      { x: 1450, y: 380, w: 150, h: 20 },
      { x: 1670, y: 310, w: 150, h: 20 },
      { x: 1890, y: 460, w: 320, h: 80, solid: true },
      { x: 2210, y: 460, w: 890, h: 80, solid: true },
      { x: 2350, y: 350, w: 130, h: 20 },
      { x: 2610, y: 300, w: 140, h: 20 }
    ],
    braziers: [
      { x: 150, y: 424, drop: 'heart' },
      { x: 380, y: 424, drop: 'fire' },
      { x: 775, y: 284, drop: 'heart' },
      { x: 1120, y: 304, drop: 'meat' },
      { x: 1525, y: 344, drop: 'axe' },
      { x: 1745, y: 274, drop: 'heart' },
      { x: 2090, y: 424, drop: 'meat' }
    ],
    enemySpawns: [
      { type: 'medusa', x: 560, y: 220 },
      { type: 'drowned', x: 1040, y: 400 },
      { type: 'medusa', x: 1280, y: 190 },
      { type: 'medusa', x: 1620, y: 210 },
      { type: 'skeleton', x: 1980, y: 400 },
      { type: 'medusa', x: 2080, y: 180 }
    ],
    boss: {
      type: 'scylla',
      name: 'ESCILA',
      title: 'Terror de Seis Cabezas',
      maxHp: 32,
      x: 2880,
      y: 260
    }
  },
  {
    id: 4,
    name: 'NIVEL 4: PALACIO DE CIRCE',
    subtitle: 'Isla de Eea — Cámara Final',
    introText: 'En los salones púrpuras de Eea, los guerreros transformados custodian el trono de la hechicera Circe.',
    victoryText: '¡Circe ha sido vencida! Con la bendición del viaje libre, Odiseo pone rumbo definitivo a Ítaca.',
    width: 3160,
    height: 540,
    bossArenaX: 2300,
    theme: {
      skyTop: '#16091f',
      skyBottom: '#2d113d',
      moonColor: '#d99bff',
      pillarColor: '#361c47',
      brickColor: '#4c285e',
      brickTrim: '#9e69bd',
      hazardColor: '#1f0629',
      hazardLabel: 'void'
    },
    platforms: [
      { x: 0, y: 460, w: 620, h: 80, solid: true },
      { x: 250, y: 350, w: 150, h: 20 },
      { x: 470, y: 275, w: 130, h: 20 },
      { x: 690, y: 460, w: 600, h: 80, solid: true },
      { x: 820, y: 350, w: 140, h: 20 },
      { x: 1060, y: 275, w: 150, h: 20 },
      { x: 1360, y: 460, w: 910, h: 80, solid: true },
      { x: 1480, y: 355, w: 150, h: 20 },
      { x: 1730, y: 285, w: 150, h: 20 },
      { x: 1980, y: 355, w: 140, h: 20 },
      { x: 2270, y: 460, w: 890, h: 80, solid: true },
      { x: 2410, y: 345, w: 140, h: 20 },
      { x: 2680, y: 285, w: 140, h: 20 },
      { x: 2940, y: 345, w: 140, h: 20 }
    ],
    braziers: [
      { x: 160, y: 424, drop: 'heart' },
      { x: 320, y: 314, drop: 'fire' },
      { x: 530, y: 239, drop: 'heart' },
      { x: 890, y: 314, drop: 'meat' },
      { x: 1130, y: 239, drop: 'dagger' },
      { x: 1550, y: 319, drop: 'heart' },
      { x: 1800, y: 249, drop: 'axe' },
      { x: 2170, y: 424, drop: 'meat' }
    ],
    enemySpawns: [
      { type: 'beast_guard', x: 400, y: 400 },
      { type: 'sorcerer_ghost', x: 760, y: 210 },
      { type: 'beast_guard', x: 1020, y: 400 },
      { type: 'sorcerer_ghost', x: 1460, y: 210 },
      { type: 'beast_guard', x: 1660, y: 400 },
      { type: 'beast_guard', x: 1960, y: 400 },
      { type: 'sorcerer_ghost', x: 2080, y: 200 }
    ],
    boss: {
      type: 'circe',
      name: 'CIRCE',
      title: 'Hechicera de Eea',
      maxHp: 36,
      x: 2940,
      y: 368
    }
  }
];
