<template>
  <div class="app">
    <div class="header">
      <div>
        <button class="button" @click="$router.push({ name: 'home' })">⬅ Retour</button>
      </div>
      <div>
        <h2>Patient: {{ patientName }}</h2>
      </div>
    </div>

    <div v-if="!patient" class="card">Patient introuvable.</div>

    <div v-else>
      <div class="card">
        <div class="row" style="justify-content:space-between">
          <div>
            <div style="font-weight:700">
              {{ patient.firstName }} {{ patient.lastName }}
              <span class="small">• {{ patient.age }} ans</span>
            </div>
            <div class="small">MRN: {{ patient.medicalRecordNumber }}</div>
          </div>
          <div class="row">
            <div :class="['badge', statusClass(patient.status)]">{{ patient.status }}</div>
            <button class="button" style="margin-left:8px" @click="edit">Éditer</button>
          </div>
        </div>
      </div>

      <div class="card canvas-wrap">
        <h3>Fréquence cardiaque (24h)</h3>
        <canvas id="hrChart"></canvas>
      </div>

      <div class="card canvas-wrap">
        <h3>Température corporelle (24h)</h3>
        <canvas id="tempChart"></canvas>
      </div>

      <div class="card canvas-wrap">
        <h3>Tension artérielle (24h) — Systolic / Diastolic</h3>
        <canvas id="bpChart"></canvas>
      </div>

    </div>
  </div>
</template>

<script setup>
import { onMounted, computed, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { usePatientStore } from '../stores/patientStore';
import { Chart, LineController, LineElement, PointElement, CategoryScale, LinearScale, Title, Tooltip, Legend } from 'chart.js';

Chart.register(LineController, LineElement, PointElement, CategoryScale, LinearScale, Title, Tooltip, Legend);

const route = useRoute();
const router = useRouter();
const store = usePatientStore();

const id = route.params.id;

const patient = computed(() => store.getById(id));
const patientName = computed(() =>
  patient.value ? `${patient.value.firstName} ${patient.value.lastName}` : ''
);

function statusClass(status) {
  switch (status) {
    case 'CRITICAL': return 'badge-red';
    case 'WATCH': return 'badge-yellow';
    default: return 'badge-green';
  }
}

// Générer les labels des heures (0h à 23h)
function getHourLabels() {
  return Array.from({ length: 24 }, (_, i) => `${i}h`);
}

let hrChart, tempChart, bpChart;

function renderCharts() {
  if (!patient.value) return;

  const labels = getHourLabels();

  hrChart?.destroy();
  tempChart?.destroy();
  bpChart?.destroy();

  const hrCtx = document.getElementById('hrChart').getContext('2d');
  hrChart = new Chart(hrCtx, {
    type: 'line',
    data: {
      labels,
      datasets: [
        { label: 'HR (bpm)', data: patient.value.vitals.heartRate, tension: 0.3, fill: false }
      ]
    },
    options: { responsive: true, plugins: { legend: { display: true } } }
  });

  const tempCtx = document.getElementById('tempChart').getContext('2d');
  tempChart = new Chart(tempCtx, {
    type: 'line',
    data: {
      labels,
      datasets: [
        { label: 'Temp (°C)', data: patient.value.vitals.temperature, tension: 0.3, fill: false }
      ]
    },
    options: { responsive: true }
  });

  const systolic = patient.value.vitals.bloodPressure.map(b => b.systolic);
  const diastolic = patient.value.vitals.bloodPressure.map(b => b.diastolic);

  const bpCtx = document.getElementById('bpChart').getContext('2d');
  bpChart = new Chart(bpCtx, {
    type: 'line',
    data: {
      labels,
      datasets: [
        { label: 'Systolic', data: systolic, tension: 0.3, fill: false },
        { label: 'Diastolic', data: diastolic, tension: 0.3, fill: false }
      ]
    },
    options: { responsive: true }
  });
}

onMounted(() => {
  if (!store.patients.length) {
    store.init(); // Charger les patients si le store est vide
  }
  // Petit délai pour que le DOM et le store soient prets
  setTimeout(() => renderCharts(), 150);
});

// Mettre à jour les graphiques si les données du patient changent
watch(
  () => store.patients,
  () => {
    setTimeout(() => renderCharts(), 150);
  },
  { deep: true }
);

function edit() {
  router.push({ name: 'edit', params: { id } });
}
</script>
