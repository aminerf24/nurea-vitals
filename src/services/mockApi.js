// Simulateur de données (basé sur l'exemple du test technique).

const basePatients = [
  {
    id: 1, firstName: "John", lastName: "Doe", age: 14, medicalRecordNumber: "MR123456",
    vitals: {
      heartRate: [190,75,72,78,77],
      temperature: [46.5,37.7,37.0,36.2,34.1],
      bloodPressure: [
        {systolic:120, diastolic:80},
        {systolic:122, diastolic:82},
        {systolic:118, diastolic:78}
      ],
      oxygenSaturation: [98,97,99,96,97]
    }
  },
  {
    id: 2, firstName: "Jane", lastName: "Smith", age: 60, medicalRecordNumber: "MR654321",
    vitals: {
      heartRate: [65,70,68,72,69],
      temperature: [36.8,36.9,37.0,44.9,36.7],
      bloodPressure: [
        {systolic:130, diastolic:85},
        {systolic:160, diastolic:84},
        {systolic:132, diastolic:86}
      ],
      oxygenSaturation: [97,96,95,97,98]
    }
  },
  {
    id: 3, firstName: "Alice", lastName: "Brown", age: 70, medicalRecordNumber: "MR789012",
    vitals: {
      heartRate: [85,88,90,87,86],
      temperature: [37.5,37.6,37.8,37.7,37.6],
      bloodPressure: [
        {systolic:140, diastolic:90},
        {systolic:138, diastolic:88},
        {systolic:142, diastolic:92}
      ],
      oxygenSaturation: [95,94,96,93,94]
    }
  }
];

// ---------------------- Helpers ----------------------

function deepClone(value) {
  return JSON.parse(JSON.stringify(value));
}

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Petite variation aléatoire proportionnelle à la valeur donnée
 * Le paramètre percent est par défaut à 2% pour garder des fluctuations réalistes
 */
function proportionalNoise(value, percent = 0.02) {
  return (Math.random() - 0.5) * (Math.max(1, Math.abs(value)) * percent);
}

/**
 * Génère une série temporelle (par défaut 24 points) 
 */


function generate24HourSeries(seedValues, points = 24, decimals = 1) {
  const series = [];
  if (!Array.isArray(seedValues) || seedValues.length === 0) {
    return Array(points).fill(null);
  }

  for (let i = 0; i < points; i++) {
    const base = seedValues[i % seedValues.length];
    const noise = proportionalNoise(base, 0.02);
    const value = base + noise;
    if (decimals === 0) {
      series.push(Math.round(value));
    } else {
      series.push(Number(value.toFixed(decimals)));
    }
  }
  return series;
}

/**
 * Simule la récupération initiale de la liste des patients avec séries de 24h pour les signes vitaux.
 */
export async function fetchInitialPatients(delayMs = 200) {
  return new Promise((resolve) => {
    const prepared = deepClone(basePatients).map((patient) => ({
      ...patient,
      vitals: {
        heartRate: generate24HourSeries(patient.vitals.heartRate, 24, 0),
        temperature: generate24HourSeries(patient.vitals.temperature, 24, 1),
        bloodPressure: Array.from({ length: 24 }, (_, i) => {
          const base = patient.vitals.bloodPressure[i % patient.vitals.bloodPressure.length];
          return {
            systolic: base.systolic + randInt(-3, 3),
            diastolic: base.diastolic + randInt(-2, 2)
          };
        }),
        oxygenSaturation: generate24HourSeries(patient.vitals.oxygenSaturation, 24, 0)
      }
    }));

    setTimeout(() => resolve(prepared), delayMs);
  });
}

/**
 * Choisir un patient au hasard et avancer ses signes vitaux d'un point
 */
export function simulatePatientsUpdate(patients) {
  const next = deepClone(patients);
  if (!Array.isArray(next) || next.length === 0) return next;

  const index = randInt(0, next.length - 1);
  const patient = next[index];

  // Fréquence cardiaque 
  const lastHR = (patient.vitals.heartRate && patient.vitals.heartRate.slice(-1)[0]) ?? 70;
  const newHR = Math.max(20, Math.round(lastHR + randInt(-5, 5)));
  patient.vitals.heartRate.push(newHR);
  patient.vitals.heartRate.shift();

  // Température : petite variation en float, une décimale
  const lastTemp = (patient.vitals.temperature && patient.vitals.temperature.slice(-1)[0]) ?? 37.0;
  const tempChange = proportionalNoise(lastTemp, 0.015); 
  const newTemp = Number((lastTemp + tempChange).toFixed(1));
  patient.vitals.temperature.push(newTemp);
  patient.vitals.temperature.shift();

  // Pression artérielle : partir du dernier échantillon et ajouter une petite variation entière
  const lastBP = (patient.vitals.bloodPressure && patient.vitals.bloodPressure.slice(-1)[0]) || { systolic: 120, diastolic: 80 };
  const newBP = {
    systolic: lastBP.systolic + randInt(-3, 3),
    diastolic: lastBP.diastolic + randInt(-2, 2)
  };
  patient.vitals.bloodPressure.push(newBP);
  patient.vitals.bloodPressure.shift();

  // Saturation en oxygène : petite variation entière
  const lastO2 = (patient.vitals.oxygenSaturation && patient.vitals.oxygenSaturation.slice(-1)[0]) ?? 97;
  const newO2 = Math.max(60, lastO2 + randInt(-1, 1));
  patient.vitals.oxygenSaturation.push(newO2);
  patient.vitals.oxygenSaturation.shift();

  return next;
}
