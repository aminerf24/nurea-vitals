import { describe, it, expect } from 'vitest';
import { evaluateStatus } from '../../src/utils/thresholds.js';

// helper pour construire un patient minimal
function makePatient({ age = 30, hr = 70, temp = 37.0, bp = { systolic: 120, diastolic: 80 } } = {}) {
  return {
    age,
    vitals: {
      heartRate: Array(24).fill(hr),
      temperature: Array(24).fill(temp),
      bloodPressure: Array(24).fill(bp)
    }
  };
}

describe('evaluateStatus', () => {
  it('retourne STABLE pour un adulte avec signes dans les normes', () => {
    const p = makePatient({ age: 30, hr: 70, temp: 37.0, bp: { systolic: 125, diastolic: 75 } });
    expect(evaluateStatus(p)).toBe('STABLE');
  });

  it('retourne WATCH si un seul paramètre est hors norme (ex: HR élevé pour adulte)', () => {
    const p = makePatient({ age: 30, hr: 95, temp: 37.0, bp: { systolic: 125, diastolic: 75 } });
    expect(evaluateStatus(p)).toBe('WATCH');
  });

  it('retourne CRITICAL si la température est en zone critique', () => {
    const p = makePatient({ age: 30, hr: 70, temp: 43.0, bp: { systolic: 125, diastolic: 75 } });
    expect(evaluateStatus(p)).toBe('CRITICAL');
  });

  it('retourne CRITICAL si la PA dépasse des bornes extrêmes', () => {
    const p = makePatient({ age: 50, hr: 70, temp: 37.0, bp: { systolic: 220, diastolic: 140 } });
    expect(evaluateStatus(p)).toBe('CRITICAL');
  });

  it('prend en compte les personnes âgées pour la PA (elderly)', () => {
    const p = makePatient({ age: 70, hr: 80, temp: 37.0, bp: { systolic: 160, diastolic: 95 } });
    expect(evaluateStatus(p)).toBe('WATCH');
  });

  it('gère des valeurs limites basses (HR très bas) comme CRITICAL', () => {
    const p = makePatient({ age: 30, hr: 25, temp: 37.0, bp: { systolic: 110, diastolic: 70 } });
    expect(evaluateStatus(p)).toBe('CRITICAL');
  });

  it('retourne WATCH si la pression diastolique est légèrement hors plage', () => {
    const p = makePatient({ age: 30, hr: 70, temp: 37.0, bp: { systolic: 125, diastolic: 85 } });
    expect(evaluateStatus(p)).toBe('WATCH');
  });
});
