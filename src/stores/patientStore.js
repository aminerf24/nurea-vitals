// src/stores/patientStore.js
import { defineStore } from 'pinia';
import { fetchInitialPatients, simulatePatientsUpdate } from '../services/mockApi';
import { evaluateStatus } from '../utils/thresholds';

export const usePatientStore = defineStore('patient', {
  state: () => ({
    patients: [],
    lastUpdated: null,
    intervalId: null,
    loading: false,
    error: null
  }),
  actions: {
    async init(force = false) {
      // si déjà initialisé et pas de force -> on ne re init pas
      if (this.loading || (!force && (this.patients && this.patients.length))) return;
      this.loading = true;
      this.error = null;
      try {
        const data = await fetchInitialPatients();
        this.patients = data.map(p => ({ ...p, status: evaluateStatus(p) }));
        this.lastUpdated = Date.now();

        // clear previous interval si présent
        if (this.intervalId) {
          clearInterval(this.intervalId);
          this.intervalId = null;
        }

        // démarre les updates périodiques (60s)
        this.intervalId = setInterval(() => {
          this.patients = simulatePatientsUpdate(this.patients).map(p => ({ ...p, status: evaluateStatus(p) }));
          this.lastUpdated = Date.now();
        }, 60_000);
      } catch (err) {
        this.error = err;
        console.error('Error initializing patients:', err);
      } finally {
        this.loading = false;
      }
    },


    stopUpdates() {
      if (this.intervalId) {
        clearInterval(this.intervalId);
        this.intervalId = null;
      }
    },

    updatePatient(updated) {
      const idx = this.patients.findIndex(p => p.id === updated.id);
      if (idx !== -1) {
        // on fusionne uniquement les champs éditables
        this.patients[idx] = { ...this.patients[idx], ...updated };
        this.patients[idx].status = evaluateStatus(this.patients[idx]);
      }
    },

    search(query) {
      const q = (query || '').trim().toLowerCase();
      if (!q) return this.patients;
      return this.patients.filter(p => (`${p.firstName} ${p.lastName}`.toLowerCase().includes(q) || p.medicalRecordNumber.toLowerCase().includes(q)));
    },

    getById(id) {
      return this.patients.find(p => String(p.id) === String(id));
    }
  }
});
