import { createRouter, createWebHistory } from 'vue-router';
import PatientList from './components/PatientList.vue';
import PatientDetail from './components/PatientDetail.vue';
import EditPatientForm from './components/EditPatientForm.vue';

const routes = [
  { path: '/', name: 'home', component: PatientList },
  { path: '/patient/:id', name: 'detail', component: PatientDetail, props: true },
  { path: '/edit/:id', name: 'edit', component: EditPatientForm, props: true }
];

export default createRouter({
  history: createWebHistory(),
  routes
});