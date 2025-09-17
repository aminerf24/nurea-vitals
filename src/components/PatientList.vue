<template>
  <div class="app">
    <div class="header">
      <h1>Nurea | Patients</h1>
      <div class="small">Dernière MAJ: {{ updatedText }}</div>
    </div>

    <div class="card">
      <div class="row" style="justify-content:space-between">
        <input class="input" placeholder="Recherche par nom ou MRN" v-model="q" />
        <div>
          <button class="button" @click="refresh" :disabled="store.loading">
            {{ store.loading ? 'Chargement...' : 'Rafraîchir' }}
          </button>
        </div>
      </div>
    </div>

    <div v-if="criticalCount" class="card alert">
      🔴 {{ criticalCount }} patient(s) en état critique
    </div>

    <div v-for="p in filtered" :key="p.id" class="card">
      <div class="row" style="justify-content:space-between">
        <div>
          <div style="font-weight:700">{{ p.firstName }} {{ p.lastName }} <span class="small">• {{ p.age }} ans</span></div>
          <div class="small">MRN: {{ p.medicalRecordNumber }}</div>
        </div>
        <div class="row">
          <div :class="['badge', statusClass(p.status)]">{{ p.status }}</div>
          <div style="width:12px"></div>
          <button class="button" @click="open(p.id)">Détails</button>
        </div>
      </div>
      <div style="margin-top:10px" class="small">
        HR: {{ last(p.vitals.heartRate) }} bpm | T: {{ last(p.vitals.temperature) }}°C | BP: {{ lastBP(p) }}
      </div>
    </div>

    <div v-if="!filtered.length" class="card small">Aucun patient trouvé.</div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { usePatientStore } from '../stores/patientStore'

const router = useRouter()
const store = usePatientStore()

const q = ref('')

const filtered = computed(() => {
  return store.search(q.value)
})

// nombre de patients en état "CRITICAL"
const criticalCount = computed(() => {
  return store.patients.filter(p => p.status === 'CRITICAL').length
})

// ouvrir la page détails d’un patient
function open(id) {
  router.push({ name: 'detail', params: { id } })
}

// récupérer la dernière valeur d’un tableau
function last(arr) {
  if (!arr || arr.length === 0) return '-'
  return arr[arr.length - 1]
}

// récupérer la dernière mesure de tension artérielle
function lastBP(patient) {
  const bp = patient.vitals.bloodPressure.at(-1)
  return bp ? `${bp.systolic}/${bp.diastolic}` : '-'
}

function statusClass(status) {
  if (status === 'CRITICAL') return 'badge-red'
  if (status === 'WATCH') return 'badge-yellow'
  return 'badge-green'
}

function refresh() {
  store.init(true)
}

// afficher l’heure de la dernière mise à jour au format lisible
const updatedText = computed(() => {
  if (!store.lastUpdated) return ''
  const date = new Date(store.lastUpdated)
  return date.toLocaleTimeString()
})
</script>
