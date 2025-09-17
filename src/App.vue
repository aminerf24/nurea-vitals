<template>
  <div>
    <router-view />
  </div>
</template>

<script setup>
import { onMounted, onUnmounted } from 'vue';
import { usePatientStore } from './stores/patientStore';

const store = usePatientStore();

onMounted(() => {
  store.init();
});

onUnmounted(() => {
  store.stopUpdates();
});
</script>

<style>
</style>