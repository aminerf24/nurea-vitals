<template>
  <div class="app">
    <div class="header">
      <button class="button" @click="$router.back()">⬅ Retour</button>
      <h3>Éditer patient</h3>
    </div>

    <div v-if="loading" class="card">Chargement...</div>

    <div v-else-if="!patient" class="card">Patient introuvable.</div>

    <div v-else class="card">
      <div class="form-row">
        <input v-model="form.firstName" placeholder="Prénom" aria-label="Prénom" />
      </div>
      <div class="form-row">
        <input v-model="form.lastName" placeholder="Nom" aria-label="Nom" />
      </div>
      <div class="form-row">
        <input v-model.number="form.age" type="number" placeholder="Âge" aria-label="Âge" />
      </div>
      <div class="form-row">
        <input v-model="form.medicalRecordNumber" placeholder="MRN" aria-label="MRN" />
      </div>

      <div style="display:flex; gap:8px; margin-top:8px">
        <button class="button" @click="save">Enregistrer</button>
        <button class="button" style="background:#6b7280" @click="$router.back()">Annuler</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, computed, watch, ref, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { usePatientStore } from '../stores/patientStore';

const route = useRoute();
const router = useRouter();
const store = usePatientStore();

const patientId = route.params.id;
const loading = ref(true);

const form = reactive({
  firstName: '',
  lastName: '',
  age: null,
  medicalRecordNumber: ''
});

// Récupère le patient depuis le store en fonction de son ID
const patient = computed(() => store.getById(patientId));

// Remplit le formulaire dès que le patient est disponible
watch(patient, (p) => {
  if (p) {
    form.firstName = p.firstName || '';
    form.lastName = p.lastName || '';
    form.age = p.age ?? null;
    form.medicalRecordNumber = p.medicalRecordNumber || '';
  }
}, { immediate: true });

// Charge les patients si le store est vide
onMounted(async () => {
  try {
    if (!store.patients.length) {
      await store.init();
    }
  } catch (err) {
    console.error('Erreur store :', err);
  } finally {
    loading.value = false;
  }
});

function save() {
  if (!patient.value) return;

  // Validation simple (prénom et nom obligatoires)
  if (!form.firstName || !form.lastName) {
    alert('Prénom et nom requis');
    return;
  }

  const updatedPatient = {
    id: patient.value.id,
    firstName: form.firstName.trim(),
    lastName: form.lastName.trim(),
    age: Number(form.age) || 0,
    medicalRecordNumber: form.medicalRecordNumber.trim()
  };

  store.updatePatient(updatedPatient);
  router.push({ name: 'detail', params: { id: patient.value.id } });
}
</script>
