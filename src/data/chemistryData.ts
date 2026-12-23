export type ChangeType = 'physical' | 'chemical';

export type PhaseState = 'solid' | 'liquid' | 'gas' | 'aqueous' | 'solid-powder';

export type ElementSymbol =
  | 'H'
  | 'O'
  | 'C'
  | 'N'
  | 'Na'
  | 'Cl'
  | 'Fe'
  | 'S'
  | 'Mg'
  | 'Ag'
  | 'Ca'
  | 'I';

export interface ElementStyle {
  symbol: ElementSymbol;
  name: string;
  color: string;
  stroke: string;
  radius: number;
  textColor: string;
}

export const ELEMENTS: Record<ElementSymbol, ElementStyle> = {
  H: { symbol: 'H', name: 'Hydrogen', color: '#F8FAFC', stroke: '#475569', radius: 7, textColor: '#0F172A' },
  O: { symbol: 'O', name: 'Oxygen', color: '#DC2626', stroke: '#7F1D1D', radius: 10.5, textColor: '#FFFFFF' },
  C: { symbol: 'C', name: 'Carbon', color: '#334155', stroke: '#0F172A', radius: 11, textColor: '#FFFFFF' },
  N: { symbol: 'N', name: 'Nitrogen', color: '#2563EB', stroke: '#1E3A8A', radius: 10.5, textColor: '#FFFFFF' },
  Na: { symbol: 'Na', name: 'Sodium', color: '#6366F1', stroke: '#312E81', radius: 11.5, textColor: '#FFFFFF' },
  Cl: { symbol: 'Cl', name: 'Chlorine', color: '#16A34A', stroke: '#14532D', radius: 12, textColor: '#FFFFFF' },
  Fe: { symbol: 'Fe', name: 'Iron', color: '#B45309', stroke: '#451A03', radius: 11.5, textColor: '#FFFFFF' },
  S: { symbol: 'S', name: 'Sulfur', color: '#EAB308', stroke: '#713F12', radius: 11, textColor: '#0F172A' },
  Mg: { symbol: 'Mg', name: 'Magnesium', color: '#0D9488', stroke: '#134E4A', radius: 11.5, textColor: '#FFFFFF' },
  Ag: { symbol: 'Ag', name: 'Silver', color: '#94A3B8', stroke: '#334155', radius: 11.5, textColor: '#0F172A' },
  Ca: { symbol: 'Ca', name: 'Calcium', color: '#65A30D', stroke: '#365314', radius: 12, textColor: '#FFFFFF' },
  I: { symbol: 'I', name: 'Iodine', color: '#7E22CE', stroke: '#3B0764', radius: 12.5, textColor: '#FFFFFF' },
};

export interface AtomOffset {
  el: ElementSymbol;
  dx: number;
  dy: number;
  charge?: '+' | '-';
}

export interface BondDef {
  a: number;
  b: number;
  order?: 1 | 2 | 3;
}

export interface MoleculeTemplate {
  id: string;
  label: string;
  atoms: AtomOffset[];
  bonds: BondDef[];
  /** Approximate visual radius for collisions */
  radius: number;
}

export const MOLECULES: Record<string, MoleculeTemplate> = {
  H2O: {
    id: 'H2O',
    label: 'H₂O',
    atoms: [
      { el: 'O', dx: 0, dy: -2 },
      { el: 'H', dx: -11, dy: 8 },
      { el: 'H', dx: 11, dy: 8 },
    ],
    bonds: [
      { a: 0, b: 1, order: 1 },
      { a: 0, b: 2, order: 1 },
    ],
    radius: 17,
  },
  H2: {
    id: 'H2',
    label: 'H₂',
    atoms: [
      { el: 'H', dx: -6.5, dy: 0 },
      { el: 'H', dx: 6.5, dy: 0 },
    ],
    bonds: [{ a: 0, b: 1, order: 1 }],
    radius: 14,
  },
  O2: {
    id: 'O2',
    label: 'O₂',
    atoms: [
      { el: 'O', dx: -10, dy: 0 },
      { el: 'O', dx: 10, dy: 0 },
    ],
    bonds: [{ a: 0, b: 1, order: 2 }],
    radius: 19,
  },
  N2: {
    id: 'N2',
    label: 'N₂',
    atoms: [
      { el: 'N', dx: -10, dy: 0 },
      { el: 'N', dx: 10, dy: 0 },
    ],
    bonds: [{ a: 0, b: 1, order: 3 }],
    radius: 19,
  },
  NH3: {
    id: 'NH3',
    label: 'NH₃',
    atoms: [
      { el: 'N', dx: 0, dy: -4 },
      { el: 'H', dx: -12, dy: 7 },
      { el: 'H', dx: 0, dy: 11 },
      { el: 'H', dx: 12, dy: 7 },
    ],
    bonds: [
      { a: 0, b: 1 },
      { a: 0, b: 2 },
      { a: 0, b: 3 },
    ],
    radius: 19,
  },
  CO2: {
    id: 'CO2',
    label: 'CO₂',
    atoms: [
      { el: 'C', dx: 0, dy: 0 },
      { el: 'O', dx: -18, dy: 0 },
      { el: 'O', dx: 18, dy: 0 },
    ],
    bonds: [
      { a: 0, b: 1, order: 2 },
      { a: 0, b: 2, order: 2 },
    ],
    radius: 24,
  },
  CH4: {
    id: 'CH4',
    label: 'CH₄',
    atoms: [
      { el: 'C', dx: 0, dy: 0 },
      { el: 'H', dx: -12, dy: -10 },
      { el: 'H', dx: 12, dy: -10 },
      { el: 'H', dx: -12, dy: 10 },
      { el: 'H', dx: 12, dy: 10 },
    ],
    bonds: [
      { a: 0, b: 1 },
      { a: 0, b: 2 },
      { a: 0, b: 3 },
      { a: 0, b: 4 },
    ],
    radius: 20,
  },
  NaCl: {
    id: 'NaCl',
    label: 'NaCl',
    atoms: [
      { el: 'Na', dx: -10, dy: 0, charge: '+' },
      { el: 'Cl', dx: 11, dy: 0, charge: '-' },
    ],
    bonds: [],
    radius: 21,
  },
  Na_ion: {
    id: 'Na_ion',
    label: 'Na⁺',
    atoms: [{ el: 'Na', dx: 0, dy: 0, charge: '+' }],
    bonds: [],
    radius: 13,
  },
  Cl_ion: {
    id: 'Cl_ion',
    label: 'Cl⁻',
    atoms: [{ el: 'Cl', dx: 0, dy: 0, charge: '-' }],
    bonds: [],
    radius: 13.5,
  },
  CaCO3: {
    id: 'CaCO3',
    label: 'CaCO₃',
    atoms: [
      { el: 'Ca', dx: -18, dy: 0 },
      { el: 'C', dx: 6, dy: 0 },
      { el: 'O', dx: 6, dy: -13 },
      { el: 'O', dx: 19, dy: 7 },
      { el: 'O', dx: -5, dy: 11 },
    ],
    bonds: [
      { a: 1, b: 2, order: 2 },
      { a: 1, b: 3, order: 1 },
      { a: 1, b: 4, order: 1 },
    ],
    radius: 24,
  },
  C2H5OH: {
    id: 'C2H5OH',
    label: 'C₂H₅OH',
    atoms: [
      { el: 'C', dx: -15, dy: 0 },
      { el: 'C', dx: 2, dy: 0 },
      { el: 'O', dx: 18, dy: -2 },
      { el: 'H', dx: -24, dy: -9 },
      { el: 'H', dx: -24, dy: 9 },
      { el: 'H', dx: -14, dy: 13 },
      { el: 'H', dx: 2, dy: -13 },
      { el: 'H', dx: 2, dy: 13 },
      { el: 'H', dx: 27, dy: 5 },
    ],
    bonds: [
      { a: 0, b: 1 },
      { a: 1, b: 2 },
      { a: 0, b: 3 },
      { a: 0, b: 4 },
      { a: 0, b: 5 },
      { a: 1, b: 6 },
      { a: 1, b: 7 },
      { a: 2, b: 8 },
    ],
    radius: 27,
  },
  I2: {
    id: 'I2',
    label: 'I₂',
    atoms: [
      { el: 'I', dx: -12, dy: 0 },
      { el: 'I', dx: 12, dy: 0 },
    ],
    bonds: [{ a: 0, b: 1, order: 1 }],
    radius: 23,
  },
  Fe: {
    id: 'Fe',
    label: 'Fe',
    atoms: [{ el: 'Fe', dx: 0, dy: 0 }],
    bonds: [],
    radius: 13,
  },
  Fe2O3: {
    id: 'Fe2O3',
    label: 'Fe₂O₃',
    atoms: [
      { el: 'Fe', dx: -14, dy: 5 },
      { el: 'Fe', dx: 14, dy: 5 },
      { el: 'O', dx: 0, dy: -8 },
      { el: 'O', dx: -22, dy: -10 },
      { el: 'O', dx: 22, dy: -10 },
    ],
    bonds: [
      { a: 0, b: 2 },
      { a: 1, b: 2 },
      { a: 0, b: 3 },
      { a: 1, b: 4 },
    ],
    radius: 25,
  },
  Mg: {
    id: 'Mg',
    label: 'Mg',
    atoms: [{ el: 'Mg', dx: 0, dy: 0 }],
    bonds: [],
    radius: 13,
  },
  MgO: {
    id: 'MgO',
    label: 'MgO',
    atoms: [
      { el: 'Mg', dx: -10, dy: 0 },
      { el: 'O', dx: 10, dy: 0 },
    ],
    bonds: [{ a: 0, b: 1 }],
    radius: 20,
  },
  S: {
    id: 'S',
    label: 'S',
    atoms: [{ el: 'S', dx: 0, dy: 0 }],
    bonds: [],
    radius: 12.5,
  },
  FeS: {
    id: 'FeS',
    label: 'FeS',
    atoms: [
      { el: 'Fe', dx: -10, dy: 0 },
      { el: 'S', dx: 10, dy: 0 },
    ],
    bonds: [{ a: 0, b: 1 }],
    radius: 20,
  },
  Ag: {
    id: 'Ag',
    label: 'Ag',
    atoms: [{ el: 'Ag', dx: 0, dy: 0 }],
    bonds: [],
    radius: 13,
  },
  H2S: {
    id: 'H2S',
    label: 'H₂S',
    atoms: [
      { el: 'S', dx: 0, dy: -2 },
      { el: 'H', dx: -12, dy: 8 },
      { el: 'H', dx: 12, dy: 8 },
    ],
    bonds: [
      { a: 0, b: 1 },
      { a: 0, b: 2 },
    ],
    radius: 18,
  },
  Ag2S: {
    id: 'Ag2S',
    label: 'Ag₂S',
    atoms: [
      { el: 'S', dx: 0, dy: -4 },
      { el: 'Ag', dx: -14, dy: 8 },
      { el: 'Ag', dx: 14, dy: 8 },
    ],
    bonds: [
      { a: 0, b: 1 },
      { a: 0, b: 2 },
    ],
    radius: 22,
  },
  H2O2: {
    id: 'H2O2',
    label: 'H₂O₂',
    atoms: [
      { el: 'O', dx: -9, dy: 0 },
      { el: 'O', dx: 9, dy: 0 },
      { el: 'H', dx: -18, dy: 9 },
      { el: 'H', dx: 18, dy: -9 },
    ],
    bonds: [
      { a: 0, b: 1 },
      { a: 0, b: 2 },
      { a: 1, b: 3 },
    ],
    radius: 22,
  },
  O_atom: {
    id: 'O_atom',
    label: 'O',
    atoms: [{ el: 'O', dx: 0, dy: 0 }],
    bonds: [],
    radius: 12,
  },
  H_atom: {
    id: 'H_atom',
    label: 'H',
    atoms: [{ el: 'H', dx: 0, dy: 0 }],
    bonds: [],
    radius: 9,
  },
  C_atom: {
    id: 'C_atom',
    label: 'C',
    atoms: [{ el: 'C', dx: 0, dy: 0 }],
    bonds: [],
    radius: 12,
  },
  I_atom: {
    id: 'I_atom',
    label: 'I',
    atoms: [{ el: 'I', dx: 0, dy: 0 }],
    bonds: [],
    radius: 12.5,
  },
};

export interface SpeciesCount {
  moleculeId: string;
  count: number;
  phase?: PhaseState;
}

export interface NanoConfig {
  species: SpeciesCount[];
  phase: PhaseState;
  caption?: string;
}

export type EquationToken =
  | { kind: 'text'; value: string }
  | { kind: 'formula'; coef?: string; parts: Array<{ sym: string; sub?: string; sup?: string }>; state?: string };

export interface FlawCase {
  /** What kind of symbolic-vs-nano mismatch the displayed pair contains */
  flawType: 'bonds-broken' | 'wrong-identity' | 'wrong-formula';
  flawLabel: string;
  explanation: string;
  wrongBefore?: NanoConfig;
  wrongAfter?: NanoConfig;
  wrongEquation?: string;
}

export interface ChemistryScenario {
  id: string;
  title: string;
  type: ChangeType;
  difficulty: 'novice' | 'standard' | 'honors';
  tricky?: boolean;
  macroDescription: string;
  macroObservationTags: string[];
  /** Plain text chemical equation rendered with smart sub/superscript parser */
  equation: string;
  before: NanoConfig;
  after: NanoConfig;
  elementsUsed: ElementSymbol[];
  evidenceSummary: string;
  whyExplanation: string;
  misconceptionNote?: string;
  /** IDs of other scenarios that make great distractors in Triad Match */
  distractorIds: string[];
  /** Optional flawed representation for Spot the Trick mode */
  flawCase?: FlawCase;
}

export const SCENARIOS: ChemistryScenario[] = [
  {
    id: 'ice-melting',
    title: 'Melting Ice Cube',
    type: 'physical',
    difficulty: 'novice',
    macroDescription:
      'A solid clear ice cube sits on a warm counter and gradually turns into a puddle of colorless liquid.',
    macroObservationTags: ['Shape changes', 'Temperature increases', 'Same substance'],
    equation: 'H2O(s) → H2O(l)',
    before: {
      species: [{ moleculeId: 'H2O', count: 6 }],
      phase: 'solid',
      caption: 'Rigid vibrating lattice',
    },
    after: {
      species: [{ moleculeId: 'H2O', count: 6 }],
      phase: 'liquid',
      caption: 'Molecules slide freely',
    },
    elementsUsed: ['H', 'O'],
    evidenceSummary: 'Same formula H₂O on both sides; only spacing and motion change.',
    whyExplanation:
      'Every water molecule keeps its two H–O covalent bonds intact. Heat weakens the attractions between molecules so they move past each other as a liquid.',
    misconceptionNote:
      'Melting breaks intermolecular attractions between water molecules — never the covalent bonds inside H₂O.',
    distractorIds: ['water-boiling', 'condensing-vapor', 'electrolysis-water'],
    flawCase: {
      flawType: 'bonds-broken',
      flawLabel: 'Covalent bonds broken wrongly',
      explanation:
        'The "after" diagram splits H₂O into separate H and O atoms, which would be a chemical change — melting keeps every H₂O intact.',
      wrongAfter: {
        species: [
          { moleculeId: 'H_atom', count: 12 },
          { moleculeId: 'O_atom', count: 6 },
        ],
        phase: 'liquid',
        caption: 'Atoms split apart (erroneous)',
      },
    },
  },
  {
    id: 'water-boiling',
    title: 'Boiling Water',
    type: 'physical',
    difficulty: 'novice',
    tricky: true,
    macroDescription:
      'Clear liquid water heated on a hot plate forms vigorous bubbles and disappears as invisible vapor into the air.',
    macroObservationTags: ['Bubbles form', 'Liquid to gas', 'Reversible on cooling'],
    equation: 'H2O(l) → H2O(g)',
    before: {
      species: [{ moleculeId: 'H2O', count: 6 }],
      phase: 'liquid',
      caption: 'Closely packed liquid H₂O',
    },
    after: {
      species: [{ moleculeId: 'H2O', count: 6 }],
      phase: 'gas',
      caption: 'Widely spaced gaseous H₂O',
    },
    elementsUsed: ['H', 'O'],
    evidenceSummary: 'Bubbles are gaseous H₂O, not a new gas like H₂ or O₂.',
    whyExplanation:
      'Boiling gives intact H₂O molecules enough kinetic energy to escape into the gas phase. The chemical formula stays H₂O before and after.',
    misconceptionNote:
      'Students often assume bubbles always mean a chemical reaction — in boiling water, the bubbles are still water vapor!',
    distractorIds: ['electrolysis-water', 'ice-melting', 'soda-fizzing'],
    flawCase: {
      flawType: 'wrong-formula',
      flawLabel: 'Equation does not match the intact H₂O particles',
      explanation:
        'The nano view shows intact H₂O molecules simply moving farther apart, yet the equation writes 2H₂ + O₂ as if bonds broke.',
      wrongEquation: '2H2O(l) → 2H2(g) + O2(g)',
    },
  },
  {
    id: 'dry-ice-sublimating',
    title: 'Dry Ice Sublimation',
    type: 'physical',
    difficulty: 'novice',
    macroDescription:
      'A white frosted block of dry ice shrinks steadily in open air without forming any puddle of liquid, surrounded by cold vapor.',
    macroObservationTags: ['Solid to gas directly', 'No liquid phase', 'White fog forms'],
    equation: 'CO2(s) → CO2(g)',
    before: {
      species: [{ moleculeId: 'CO2', count: 5 }],
      phase: 'solid',
      caption: 'Ordered solid CO₂',
    },
    after: {
      species: [{ moleculeId: 'CO2', count: 5 }],
      phase: 'gas',
      caption: 'Fast-moving CO₂ gas',
    },
    elementsUsed: ['C', 'O'],
    evidenceSummary: 'Formula stays CO₂(s) → CO₂(g); state changes directly to gas.',
    whyExplanation:
      'At normal pressure, carbon dioxide skips the liquid phase and sublimes. Each linear O=C=O molecule remains completely unchanged.',
    distractorIds: ['iodine-sublimating', 'water-boiling', 'methane-combustion'],
    flawCase: {
      flawType: 'bonds-broken',
      flawLabel: 'Covalent bonds broken wrongly',
      explanation:
        'Sublimation separates whole CO₂ molecules from each other; it does not break them into C and O₂.',
      wrongAfter: {
        species: [
          { moleculeId: 'C_atom', count: 5 },
          { moleculeId: 'O2', count: 5 },
        ],
        phase: 'gas',
        caption: 'CO₂ decomposed (erroneous)',
      },
    },
  },
  {
    id: 'salt-dissolving',
    title: 'Dissolving Table Salt',
    type: 'physical',
    difficulty: 'standard',
    tricky: true,
    macroDescription:
      'White crystalline grains disappear when stirred into clear water. Evaporating the water leaves the exact same white crystals behind.',
    macroObservationTags: ['Solid disappears', 'Clear solution', 'Recoverable by evaporation'],
    equation: 'NaCl(s) → Na+(aq) + Cl-(aq)',
    before: {
      species: [{ moleculeId: 'NaCl', count: 4 }],
      phase: 'solid',
      caption: 'Alternating ionic crystal',
    },
    after: {
      species: [
        { moleculeId: 'Na_ion', count: 4 },
        { moleculeId: 'Cl_ion', count: 4 },
      ],
      phase: 'aqueous',
      caption: 'Hydrated separated ions',
    },
    elementsUsed: ['Na', 'Cl'],
    evidenceSummary: 'Na⁺ and Cl⁻ ions disperse in water; evaporating re-forms NaCl.',
    whyExplanation:
      'Because salt ions separate into solution without changing identity or forming new substances, dissolving table salt is widely classified as a physical change in high school chemistry.',
    misconceptionNote:
      'Do not confuse disappearing with reacting! If you boil away the water, the exact same NaCl crystals recrystallize.',
    distractorIds: ['soda-fizzing', 'ice-melting', 'iron-sulfur'],
    flawCase: {
      flawType: 'wrong-identity',
      flawLabel: 'Nano keeps ions bonded instead of separated',
      explanation:
        'The equation shows separated Na⁺ and Cl⁻ ions in water, yet the "after" nano chamber still shows paired NaCl units stuck together.',
      wrongAfter: {
        species: [{ moleculeId: 'NaCl', count: 4 }],
        phase: 'aqueous',
        caption: 'Still paired as NaCl (erroneous)',
      },
    },
  },
  {
    id: 'soda-fizzing',
    title: 'Uncapping a Soda Bottle',
    type: 'physical',
    difficulty: 'standard',
    tricky: true,
    macroDescription:
      'Twisting the cap off a cold bottle releases a sharp hiss, and hundreds of tiny gas bubbles rise rapidly through the liquid.',
    macroObservationTags: ['Hissing sound', 'Bubbles escape', 'Same drink left behind'],
    equation: 'CO2(aq) → CO2(g)',
    before: {
      species: [{ moleculeId: 'CO2', count: 5 }],
      phase: 'aqueous',
      caption: 'Dissolved CO₂ trapped in liquid',
    },
    after: {
      species: [{ moleculeId: 'CO2', count: 5 }],
      phase: 'gas',
      caption: 'CO₂ escaping as gas bubbles',
    },
    elementsUsed: ['C', 'O'],
    evidenceSummary: 'Pre-existing dissolved CO₂ comes out of solution when pressure drops.',
    whyExplanation:
      'Carbonated water already contains intact CO₂ molecules under pressure. Opening the bottle lets those same CO₂ molecules escape as bubbles — no new chemical forms.',
    misconceptionNote:
      'Bubbles only indicate a chemical change when a brand-new gas is generated, not when dissolved gas escapes.',
    distractorIds: ['dry-ice-sublimating', 'peroxide-decomp', 'water-boiling'],
    flawCase: {
      flawType: 'bonds-broken',
      flawLabel: 'Covalent bonds broken wrongly',
      explanation:
        'Opening a soda releases intact dissolved CO₂ molecules — it does not break CO₂ apart into separate C atoms and O₂.',
      wrongAfter: {
        species: [
          { moleculeId: 'C_atom', count: 5 },
          { moleculeId: 'O2', count: 5 },
        ],
        phase: 'gas',
        caption: 'CO₂ split apart (erroneous)',
      },
    },
  },
  {
    id: 'condensing-vapor',
    title: 'Dew Condensing on Glass',
    type: 'physical',
    difficulty: 'novice',
    macroDescription:
      'Beads of clear liquid water appear on the outside of an ice-cold glass sitting in a humid room.',
    macroObservationTags: ['Droplets appear', 'Heat released to glass', 'Liquid forms from air'],
    equation: 'H2O(g) → H2O(l)',
    before: {
      species: [{ moleculeId: 'H2O', count: 6 }],
      phase: 'gas',
      caption: 'Spaced water vapor molecules',
    },
    after: {
      species: [{ moleculeId: 'H2O', count: 6 }],
      phase: 'liquid',
      caption: 'Clustered liquid droplets',
    },
    elementsUsed: ['H', 'O'],
    evidenceSummary: 'Formula stays H₂O; gas slows down and condenses into liquid.',
    whyExplanation:
      'Water vapor in the air cools when touching the cold glass, pulling intact H₂O molecules closer together into droplets.',
    distractorIds: ['ice-melting', 'water-boiling', 'hydrogen-synthesis'],
    flawCase: {
      flawType: 'wrong-formula',
      flawLabel: 'Equation shows new products instead of H₂O',
      explanation:
        'The nano view shows intact H₂O molecules coming closer together, but the equation wrongly writes H₂ and O₂ as products.',
      wrongEquation: '2H2O(g) → 2H2(l) + O2(l)',
    },
  },
  {
    id: 'crushing-chalk',
    title: 'Grinding Chalk into Powder',
    type: 'physical',
    difficulty: 'novice',
    macroDescription:
      'A solid white stick of calcium carbonate is ground with a mortar and pestle until it becomes a pile of fine white dust.',
    macroObservationTags: ['Texture changes', 'Particle size shrinks', 'Color unchanged'],
    equation: 'CaCO3(s) → CaCO3(s)',
    before: {
      species: [{ moleculeId: 'CaCO3', count: 4 }],
      phase: 'solid',
      caption: 'Packed solid crystal block',
    },
    after: {
      species: [{ moleculeId: 'CaCO3', count: 4 }],
      phase: 'solid-powder',
      caption: 'Separated solid powder grains',
    },
    elementsUsed: ['Ca', 'C', 'O'],
    evidenceSummary: 'Both sides are identical CaCO₃(s) — only macroscopic piece size changes.',
    whyExplanation:
      'Grinding breaks a single large solid into smaller solid granules. Every CaCO₃ formula unit retains its exact composition and chemical properties.',
    distractorIds: ['dry-ice-sublimating', 'salt-dissolving', 'iron-sulfur'],
  },
  {
    id: 'freezing-ethanol',
    title: 'Freezing Liquid Ethanol',
    type: 'physical',
    difficulty: 'honors',
    macroDescription:
      'Clear rubbing alcohol chilled below −114 °C in liquid nitrogen hardens into a translucent white solid.',
    macroObservationTags: ['Becomes rigid', 'Extreme cooling', 'Melts back unchanged'],
    equation: 'C2H5OH(l) → C2H5OH(s)',
    before: {
      species: [{ moleculeId: 'C2H5OH', count: 3 }],
      phase: 'liquid',
      caption: 'Flowing C₂H₅OH molecules',
    },
    after: {
      species: [{ moleculeId: 'C2H5OH', count: 3 }],
      phase: 'solid',
      caption: 'Locked solid lattice',
    },
    elementsUsed: ['C', 'H', 'O'],
    evidenceSummary: 'Each multi-atom C₂H₅OH molecule stays intact when frozen.',
    whyExplanation:
      'Cooling removes kinetic energy until ethanol molecules lock into an ordered solid arrangement. No covalent C–C, C–H, or O–H bonds break.',
    distractorIds: ['ice-melting', 'methane-combustion', 'condensing-vapor'],
  },
  {
    id: 'iodine-sublimating',
    title: 'Warming Solid Iodine',
    type: 'physical',
    difficulty: 'honors',
    tricky: true,
    macroDescription:
      'Dark metallic gray crystals gently warmed in a sealed flask fill the glass with a striking deep violet vapor.',
    macroObservationTags: ['Color spreads as gas', 'Violet vapor', 'Recrystallizes on cold lid'],
    equation: 'I2(s) → I2(g)',
    before: {
      species: [{ moleculeId: 'I2', count: 5 }],
      phase: 'solid',
      caption: 'Packed I₂ molecules',
    },
    after: {
      species: [{ moleculeId: 'I2', count: 5 }],
      phase: 'gas',
      caption: 'Spaced violet I₂ vapor',
    },
    elementsUsed: ['I'],
    evidenceSummary: 'A visible color spread does not mean a reaction — it is pure I₂ changing state.',
    whyExplanation:
      'Solid iodine sublimes cleanly into gaseous I₂. Cooling the top of the flask immediately re-deposits the dark metallic crystals.',
    misconceptionNote:
      'Seeing a dramatic purple gas often tricks students into guessing chemical change — check the formula: I₂ before, I₂ after!',
    distractorIds: ['dry-ice-sublimating', 'silver-tarnishing', 'iron-sulfur'],
    flawCase: {
      flawType: 'bonds-broken',
      flawLabel: 'Nano breaks I₂ bonds that the equation keeps intact',
      explanation:
        'The equation stays I₂ before and after, yet the "after" nano view splits I₂ molecules into separate single iodine atoms.',
      wrongAfter: {
        species: [{ moleculeId: 'I_atom', count: 10 }],
        phase: 'gas',
        caption: 'Split into single I atoms (erroneous)',
      },
    },
  },
  {
    id: 'electrolysis-water',
    title: 'Electrolysis of Water',
    type: 'chemical',
    difficulty: 'novice',
    tricky: true,
    macroDescription:
      'Passing an electric current through water produces two different colorless gases collected in separate tubes at a 2:1 volume ratio.',
    macroObservationTags: ['Two gases produced', '2:1 gas ratio', 'Electrical energy required'],
    equation: '2H2O(l) → 2H2(g) + O2(g)',
    before: {
      species: [{ moleculeId: 'H2O', count: 4 }],
      phase: 'liquid',
      caption: '4 intact H₂O molecules',
    },
    after: {
      species: [
        { moleculeId: 'H2', count: 4 },
        { moleculeId: 'O2', count: 2 },
      ],
      phase: 'gas',
      caption: 'New H₂ and O₂ gas molecules',
    },
    elementsUsed: ['H', 'O'],
    evidenceSummary: 'H–O bonds break and new H–H and O=O bonds form: new substances created.',
    whyExplanation:
      'Unlike boiling, electrolysis supplies electrical energy to break covalent bonds inside water, forming flammable hydrogen gas (H₂) and oxygen gas (O₂).',
    misconceptionNote:
      'Compare closely with boiling water! Boiling keeps H₂O intact; electrolysis transforms H₂O into H₂ and O₂.',
    distractorIds: ['water-boiling', 'hydrogen-synthesis', 'peroxide-decomp'],
    flawCase: {
      flawType: 'wrong-identity',
      flawLabel: 'Same molecules mislabeled',
      explanation:
        'The "after" chamber shows intact H₂O gas molecules (which is boiling), instead of new H₂ and O₂ gas molecules produced by electrolysis.',
      wrongAfter: {
        species: [{ moleculeId: 'H2O', count: 4 }],
        phase: 'gas',
        caption: 'Still H₂O (boiling, not electrolysis)',
      },
    },
  },
  {
    id: 'methane-combustion',
    title: 'Burning Natural Gas',
    type: 'chemical',
    difficulty: 'standard',
    macroDescription:
      'A Bunsen burner jet lit with a spark burns steadily with a crisp blue flame, releasing intense heat and light.',
    macroObservationTags: ['Heat & blue flame', 'Gas consumed', 'Irreversible'],
    equation: 'CH4(g) + 2O2(g) → CO2(g) + 2H2O(g)',
    before: {
      species: [
        { moleculeId: 'CH4', count: 2 },
        { moleculeId: 'O2', count: 4 },
      ],
      phase: 'gas',
      caption: 'Methane and oxygen mix',
    },
    after: {
      species: [
        { moleculeId: 'CO2', count: 2 },
        { moleculeId: 'H2O', count: 4 },
      ],
      phase: 'gas',
      caption: 'CO₂ and water vapor formed',
    },
    elementsUsed: ['C', 'H', 'O'],
    evidenceSummary: 'Bonds break and atoms rearrange into completely new CO₂ and H₂O molecules.',
    whyExplanation:
      'C–H and O=O bonds break and atoms rearrange to create carbon dioxide and water vapor while releasing energy as flame and heat.',
    distractorIds: ['hydrogen-synthesis', 'dry-ice-sublimating', 'ammonia-synthesis'],
    flawCase: {
      flawType: 'wrong-identity',
      flawLabel: 'Same molecules mislabeled',
      explanation:
        'The "after" chamber shows unchanged CH₄ and O₂ instead of rearranging atoms into CO₂ and H₂O.',
      wrongAfter: {
        species: [
          { moleculeId: 'CH4', count: 2 },
          { moleculeId: 'O2', count: 4 },
        ],
        phase: 'gas',
        caption: 'No reaction occurred',
      },
    },
  },
  {
    id: 'iron-rusting',
    title: 'Rusting Iron Nail',
    type: 'chemical',
    difficulty: 'novice',
    macroDescription:
      'A shiny silver-gray iron nail exposed to air slowly develops a flaky reddish-orange coating over several days.',
    macroObservationTags: ['Color change', 'Flaky solid forms', 'Slow oxidation'],
    equation: '4Fe(s) + 3O2(g) → 2Fe2O3(s)',
    before: {
      species: [
        { moleculeId: 'Fe', count: 4 },
        { moleculeId: 'O2', count: 3 },
      ],
      phase: 'solid',
      caption: 'Iron atoms + oxygen gas',
    },
    after: {
      species: [{ moleculeId: 'Fe2O3', count: 2 }],
      phase: 'solid',
      caption: 'New iron(III) oxide lattice',
    },
    elementsUsed: ['Fe', 'O'],
    evidenceSummary: 'Iron combines chemically with oxygen gas to make a brittle new compound.',
    whyExplanation:
      'Rust is iron(III) oxide (Fe₂O₃), which has completely different color, hardness, and magnetism than metallic iron.',
    distractorIds: ['iron-sulfur', 'magnesium-burning', 'silver-tarnishing'],
    flawCase: {
      flawType: 'wrong-identity',
      flawLabel: 'Shown as mixture, not compound',
      explanation:
        'Rusting chemically bonds iron and oxygen into new Fe₂O₃ units — the "after" view wrongly shows them still unbonded.',
      wrongAfter: {
        species: [
          { moleculeId: 'Fe', count: 4 },
          { moleculeId: 'O2', count: 3 },
        ],
        phase: 'solid',
        caption: 'Still unbonded Fe and O₂',
      },
    },
  },
  {
    id: 'hydrogen-synthesis',
    title: 'Hydrogen & Oxygen Synthesis',
    type: 'chemical',
    difficulty: 'standard',
    macroDescription:
      'Igniting a balloon filled with two clear gases produces a loud pop, bright flash, and tiny droplets of mist inside a beaker.',
    macroObservationTags: ['Flash & sound', 'Heat released', 'Liquid mist formed'],
    equation: '2H2(g) + O2(g) → 2H2O(g)',
    before: {
      species: [
        { moleculeId: 'H2', count: 4 },
        { moleculeId: 'O2', count: 2 },
      ],
      phase: 'gas',
      caption: 'Separate H₂ and O₂ gases',
    },
    after: {
      species: [{ moleculeId: 'H2O', count: 4 }],
      phase: 'gas',
      caption: 'Newly bonded H₂O molecules',
    },
    elementsUsed: ['H', 'O'],
    evidenceSummary: 'Two reactive elements combine into water with completely new properties.',
    whyExplanation:
      'Existing H–H and O=O bonds break and atoms rearrange into brand-new H₂O molecules with completely different properties.',
    distractorIds: ['electrolysis-water', 'water-boiling', 'ammonia-synthesis'],
  },
  {
    id: 'magnesium-burning',
    title: 'Burning Magnesium Ribbon',
    type: 'chemical',
    difficulty: 'novice',
    macroDescription:
      'A bendable silver metal strip ignited in air glows with a blinding white flame and crumbles into soft white ash.',
    macroObservationTags: ['Bright white light', 'Ash replaces metal', 'Large heat release'],
    equation: '2Mg(s) + O2(g) → 2MgO(s)',
    before: {
      species: [
        { moleculeId: 'Mg', count: 4 },
        { moleculeId: 'O2', count: 2 },
      ],
      phase: 'solid',
      caption: 'Mg atoms + O₂ gas',
    },
    after: {
      species: [{ moleculeId: 'MgO', count: 4 }],
      phase: 'solid',
      caption: 'White MgO powder units',
    },
    elementsUsed: ['Mg', 'O'],
    evidenceSummary: 'New ionic solid MgO forms with totally different properties than silver Mg.',
    whyExplanation:
      'Magnesium atoms transfer electrons to oxygen molecules, yielding magnesium oxide — a brittle white solid that will not burn again.',
    distractorIds: ['iron-rusting', 'crushing-chalk', 'iron-sulfur'],
  },
  {
    id: 'iron-sulfur',
    title: 'Heating Iron & Sulfur',
    type: 'chemical',
    difficulty: 'standard',
    tricky: true,
    macroDescription:
      'A dull yellow and dark gray powder mixture glows orange when heated and cools into a single dark chunk no longer attracted to a magnet.',
    macroObservationTags: ['Magnetism disappears', 'Glows when heated', 'Unified dark solid'],
    equation: 'Fe(s) + S(s) → FeS(s)',
    before: {
      species: [
        { moleculeId: 'Fe', count: 4 },
        { moleculeId: 'S', count: 4 },
      ],
      phase: 'solid',
      caption: 'Unbonded mixture of Fe and S',
    },
    after: {
      species: [{ moleculeId: 'FeS', count: 4 }],
      phase: 'solid',
      caption: 'Bonded iron(II) sulfide',
    },
    elementsUsed: ['Fe', 'S'],
    evidenceSummary: 'Before heating, it is a mixture; heating bonds Fe and S into a new compound.',
    whyExplanation:
      'Simply stirring iron filings and sulfur together is physical (a magnet pulls out the iron). Heating chemically bonds every Fe to S, forming non-magnetic FeS.',
    misconceptionNote:
      'Mixing iron and sulfur is physical, but heating them triggers a chemical synthesis reaction.',
    distractorIds: ['iron-rusting', 'salt-dissolving', 'crushing-chalk'],
    flawCase: {
      flawType: 'wrong-identity',
      flawLabel: 'Shown as mixture, not compound',
      explanation:
        'After heating, Fe and S atoms must be chemically bonded together into FeS units rather than drifting separately.',
      wrongAfter: {
        species: [
          { moleculeId: 'Fe', count: 4 },
          { moleculeId: 'S', count: 4 },
        ],
        phase: 'solid',
        caption: 'Still unbonded mixture',
      },
    },
  },
  {
    id: 'silver-tarnishing',
    title: 'Silver Spoon Tarnishing',
    type: 'chemical',
    difficulty: 'honors',
    macroDescription:
      'A polished silver spoon left near sulfur-containing air gradually develops a dull black surface coating.',
    macroObservationTags: ['Surface blackens', 'New gas released', 'Needs polishing to remove'],
    equation: '2Ag(s) + H2S(g) → Ag2S(s) + H2(g)',
    before: {
      species: [
        { moleculeId: 'Ag', count: 4 },
        { moleculeId: 'H2S', count: 2 },
      ],
      phase: 'solid',
      caption: 'Silver atoms + H₂S gas',
    },
    after: {
      species: [
        { moleculeId: 'Ag2S', count: 2 },
        { moleculeId: 'H2', count: 2 },
      ],
      phase: 'solid',
      caption: 'Black Ag₂S + H₂ gas',
    },
    elementsUsed: ['Ag', 'H', 'S'],
    evidenceSummary: 'Silver reacts with H₂S to form black silver sulfide and hydrogen gas.',
    whyExplanation:
      'A thin layer of brand-new Ag₂S compound forms on the spoon’s surface. Because chemical composition changed, tarnishing is chemical.',
    distractorIds: ['iron-rusting', 'iodine-sublimating', 'iron-sulfur'],
  },
  {
    id: 'peroxide-decomp',
    title: 'Decomposing Hydrogen Peroxide',
    type: 'chemical',
    difficulty: 'standard',
    macroDescription:
      'A clear antiseptic solution pours onto a catalyst and immediately foams with vigorous gas bubbles that relight a glowing wooden splint.',
    macroObservationTags: ['Foam & oxygen gas', 'Warm to the touch', 'New gas formed'],
    equation: '2H2O2(aq) → 2H2O(l) + O2(g)',
    before: {
      species: [{ moleculeId: 'H2O2', count: 4 }],
      phase: 'aqueous',
      caption: 'Dissolved H₂O₂ molecules',
    },
    after: {
      species: [
        { moleculeId: 'H2O', count: 4 },
        { moleculeId: 'O2', count: 2 },
      ],
      phase: 'liquid',
      caption: 'Liquid H₂O + O₂ gas bubbles',
    },
    elementsUsed: ['H', 'O'],
    evidenceSummary: 'Single compound H₂O₂ breaks down into two new substances: H₂O and O₂.',
    whyExplanation:
      'Weak O–O bonds inside hydrogen peroxide break apart, rearranging into stable water molecules and oxygen gas bubbles.',
    distractorIds: ['soda-fizzing', 'electrolysis-water', 'water-boiling'],
    flawCase: {
      flawType: 'wrong-identity',
      flawLabel: 'Nano shows unchanged H₂O₂ instead of new products',
      explanation:
        'The equation shows H₂O and O₂ as new products, yet the "after" nano chamber still displays intact H₂O₂ molecules.',
      wrongAfter: {
        species: [{ moleculeId: 'H2O2', count: 4 }],
        phase: 'aqueous',
        caption: 'Still H₂O₂ (no reaction shown)',
      },
    },
  },
  {
    id: 'ammonia-synthesis',
    title: 'Making Ammonia Gas',
    type: 'chemical',
    difficulty: 'honors',
    macroDescription:
      'Two odorless gases compressed over a heated iron catalyst react to produce a new pungent gas.',
    macroObservationTags: ['Pungent new odor', 'New substance forms', 'Heat & catalyst'],
    equation: 'N2(g) + 3H2(g) → 2NH3(g)',
    before: {
      species: [
        { moleculeId: 'N2', count: 2 },
        { moleculeId: 'H2', count: 6 },
      ],
      phase: 'gas',
      caption: 'Separate N₂ and H₂ gases',
    },
    after: {
      species: [{ moleculeId: 'NH3', count: 4 }],
      phase: 'gas',
      caption: 'New NH₃ gas molecules',
    },
    elementsUsed: ['N', 'H'],
    evidenceSummary: 'N≡N and H–H bonds break and atoms rearrange into new NH₃ molecules.',
    whyExplanation:
      'Nitrogen and hydrogen gases combine chemically into ammonia (NH₃), a brand-new compound with a completely different formula and sharp odor.',
    distractorIds: ['methane-combustion', 'hydrogen-synthesis', 'electrolysis-water'],
    flawCase: {
      flawType: 'wrong-identity',
      flawLabel: 'Nano shows unchanged reactants instead of NH₃',
      explanation:
        'The equation writes 2NH₃ as the new product, yet the "after" nano chamber still shows unbonded N₂ and H₂ molecules.',
      wrongAfter: {
        species: [
          { moleculeId: 'N2', count: 2 },
          { moleculeId: 'H2', count: 6 },
        ],
        phase: 'gas',
        caption: 'Still N₂ and H₂ (no NH₃ formed)',
      },
    },
  },
];

export function getScenarioById(id: string): ChemistryScenario {
  return SCENARIOS.find((s) => s.id === id) || SCENARIOS[0];
}
