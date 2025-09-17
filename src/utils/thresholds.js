export function heartRateNormalRange(age){
    // Retourne la plage normale de fréquence cardiaque selon l'âge
    if (age < 18) return {min:80, max:120};
    if (age >= 65) return {min:70, max:90};
    return {min:60, max:80}; 
  }
  
  
  export function bpNormalRange(age){
    // Retourne les plages normales de tension artérielle selon l'âge
    if (age >= 65) return {systolic: {min:150, max:170}, diastolic: {min:70, max:90}};
    return {systolic: {min:120, max:140}, diastolic: {min:60, max:80}};
  }
  
  
  // Plage de température normale et seuils critiques
  export const tempRange = {min:36.3, max:37.5};
  export const tempCritical = {min:29, max:42.6};
  
  
  /**
  * Évalue l'état global d'un patient : 'STABLE' 'WATCH' 'CRITICAL'.
  */
  export function evaluateStatus(patient){
    const age = patient.age;
    const hr = patient.vitals.heartRate.slice(-1)[0];
    const temp = patient.vitals.temperature.slice(-1)[0];
    const bp = patient.vitals.bloodPressure.slice(-1)[0];
    
    
    // Vérifications de zone critique
    if (temp < tempCritical.min || temp > tempCritical.max) return 'CRITICAL';
    if (hr < 30 || hr > 200) return 'CRITICAL';
    if (bp && (bp.systolic > 200 || bp.diastolic > 130)) return 'CRITICAL';
    
    
    const hrRange = heartRateNormalRange(age);
    const bpRange = bpNormalRange(age);
    
    
    // Compte le nombre de paramètres hors plage normale
    let issues = 0;
    if (hr < hrRange.min || hr > hrRange.max) issues++;
    if (temp < tempRange.min || temp > tempRange.max) issues++;
    if (bp && (bp.systolic < bpRange.systolic.min || bp.systolic > bpRange.systolic.max)) issues++;
    if (bp && (bp.diastolic < bpRange.diastolic.min || bp.diastolic > bpRange.diastolic.max)) issues++;
    
    
    // Règles simples : >=2 anomalies = CRITICAL, 1 anomalie = WATCH, sinon STABLE
    if (issues >= 2) return 'CRITICAL';
    if (issues === 1) return 'WATCH';
    return 'STABLE';
  }