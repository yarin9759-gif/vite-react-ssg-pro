// Material quantity calculator. Rates are typical rough figures - adjust them to the products you actually sell.
// Every result is rounded up to whole packages and includes a waste margin.

export type CalculatorId = 'interior-paint' | 'exterior-paint' | 'roof-sealing' | 'tile-adhesive' | 'block-wall';

export interface CalculatorField {
  key: 'area' | 'coats';
  label: string;
  unit: string;
  defaultValue: number;
  min: number;
  max: number;
}

export interface Calculator {
  id: CalculatorId;
  name: string;
  description: string;
  fields: CalculatorField[];
  // Shown under the result so customers know what the numbers assume
  assumptions: string;
}

export interface CalculatorLine {
  productId: string;
  quantity: number;
  // e.g. "כ-24 ליטר"
  detail: string;
}

type Inputs = Partial<Record<CalculatorField['key'], number>>;

// Extra material for spills, cuts, uneven surfaces
const WASTE = 0.1;

const RATES = {
  interiorPaintM2PerLiter: 10, // per coat
  exteriorPaintM2PerLiter: 8, // per coat
  primerM2PerLiter: 10, // one coat
  roofSealingLitersPerM2: 1.2, // total for all coats
  tileAdhesiveKgPerM2: 5,
  blocksPerM2: 12.5, // 20x40 cm block face incl. joints
  mortarM2PerBag: 2, // 40 kg bag
};

const PACKAGES = {
  paintBucketLiters: 18,
  primerGallonLiters: 4,
  sealingBucketLiters: 18,
  adhesiveBagKg: 25,
};

const areaField: CalculatorField = { key: 'area', label: 'שטח', unit: 'מ״ר', defaultValue: 40, min: 1, max: 10000 };
const coatsField: CalculatorField = { key: 'coats', label: 'מספר שכבות', unit: 'שכבות', defaultValue: 2, min: 1, max: 4 };

export const calculators: Calculator[] = [
  {
    id: 'interior-paint',
    name: 'צבע לקירות פנים',
    description: 'כמה דליי צבע ופריימר צריך לחדר או לדירה',
    fields: [{ ...areaField, label: 'שטח הקירות (בלי חלונות ודלתות)' }, coatsField],
    assumptions: `כיסוי של כ-${RATES.interiorPaintM2PerLiter} מ״ר לליטר לשכבה, שכבת פריימר אחת`,
  },
  {
    id: 'exterior-paint',
    name: 'צבע לקירות חוץ',
    description: 'צבע עמיד לחזיתות, גדרות וקירות חיצוניים',
    fields: [{ ...areaField, label: 'שטח הקירות', defaultValue: 80 }, coatsField],
    assumptions: `כיסוי של כ-${RATES.exteriorPaintM2PerLiter} מ״ר לליטר לשכבה, שכבת פריימר אחת`,
  },
  {
    id: 'roof-sealing',
    name: 'איטום גג',
    description: 'איטום אקרילי לבן לגג בטון',
    fields: [{ ...areaField, label: 'שטח הגג', defaultValue: 100 }],
    assumptions: `כ-${RATES.roofSealingLitersPerM2} ליטר למ״ר בסך כל השכבות`,
  },
  {
    id: 'tile-adhesive',
    name: 'דבק לריצוף וחיפוי',
    description: 'כמה שקי דבק קרמיקה צריך',
    fields: [{ ...areaField, label: 'שטח הריצוף / החיפוי', defaultValue: 30 }],
    assumptions: `כ-${RATES.tileAdhesiveKgPerM2} ק״ג דבק למ״ר (אריחים בינוניים-גדולים)`,
  },
  {
    id: 'block-wall',
    name: 'קיר בלוקים',
    description: 'בלוקים וטיט לבניית קיר',
    fields: [{ ...areaField, label: 'שטח הקיר', defaultValue: 20 }],
    assumptions: `כ-${RATES.blocksPerM2} בלוקים למ״ר, שק טיט לכל ${RATES.mortarM2PerBag} מ״ר`,
  },
];

const calculatorsById = new Map(calculators.map((c) => [c.id, c]));

const withWaste = (amount: number) => amount * (1 + WASTE);
const packs = (amount: number, size: number) => Math.max(1, Math.ceil(withWaste(amount) / size));
const roundUp = (n: number) => Math.ceil(withWaste(n));

function clampInput(field: CalculatorField, value: number | undefined) {
  if (value === undefined || !Number.isFinite(value)) return field.defaultValue;
  return Math.min(field.max, Math.max(field.min, value));
}

export function calculate(id: CalculatorId, inputs: Inputs): CalculatorLine[] {
  const calculator = calculatorsById.get(id);
  if (!calculator) return [];
  const value = (key: CalculatorField['key']) => {
    const field = calculator.fields.find((f) => f.key === key);
    return field ? clampInput(field, inputs[key]) : 1;
  };
  const area = value('area');

  switch (id) {
    case 'interior-paint':
    case 'exterior-paint': {
      const coverage = id === 'interior-paint' ? RATES.interiorPaintM2PerLiter : RATES.exteriorPaintM2PerLiter;
      const paintLiters = (area * value('coats')) / coverage;
      const primerLiters = area / RATES.primerM2PerLiter;
      return [
        { productId: id === 'interior-paint' ? 'paint-interior-white' : 'paint-exterior', quantity: packs(paintLiters, PACKAGES.paintBucketLiters), detail: `כ-${roundUp(paintLiters)} ליטר` },
        { productId: 'primer', quantity: packs(primerLiters, PACKAGES.primerGallonLiters), detail: `כ-${roundUp(primerLiters)} ליטר` },
        { productId: 'roller-25', quantity: 1, detail: 'רולר אחד לעבודה' },
      ];
    }
    case 'roof-sealing': {
      const liters = area * RATES.roofSealingLitersPerM2;
      return [{ productId: 'roof-acrylic', quantity: packs(liters, PACKAGES.sealingBucketLiters), detail: `כ-${roundUp(liters)} ליטר` }];
    }
    case 'tile-adhesive': {
      const kg = area * RATES.tileAdhesiveKgPerM2;
      return [{ productId: 'tile-adhesive-c2te', quantity: packs(kg, PACKAGES.adhesiveBagKg), detail: `כ-${roundUp(kg)} ק״ג` }];
    }
    case 'block-wall': {
      const blocks = roundUp(area * RATES.blocksPerM2);
      return [
        { productId: 'block-20', quantity: blocks, detail: `${RATES.blocksPerM2} למ״ר + ${WASTE * 100}% פחת` },
        { productId: 'mortar-ready', quantity: packs(area, RATES.mortarM2PerBag), detail: `שק לכל ${RATES.mortarM2PerBag} מ״ר` },
      ];
    }
  }
}
