import { createRouter, createWebHistory } from 'vue-router'
// Kita akan membuat file EventList.vue di langkah selanjutnya
import EventList from '../views/EventList.vue'
import Login from '../views/Login.vue'
import Register from '../views/Register.vue'
import EventDetail from '../views/EventDetail.vue'
import MyTickets from '../views/MyTickets.vue'
import AdminDashboard from '../views/AdminDashboard.vue'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: EventList
  },

  {
    path: '/login', // 2. Tambahkan rute ini
    name: 'Login',
    component: Login
  },

  { path: '/register', name: 'Register', component: Register },

  {
    path: '/event/:id', // 2. Tambahkan rute dinamis ini
    name: 'EventDetail',
    component: EventDetail
  },

  { path: '/my-tickets', name: 'MyTickets', component: MyTickets },

  { path: '/admin', name: 'AdminDashboard', component: AdminDashboard }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router