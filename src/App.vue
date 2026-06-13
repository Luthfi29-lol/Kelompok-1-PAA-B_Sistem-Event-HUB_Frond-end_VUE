<template>
  <div id="app-wrapper">
    <nav class="navbar">
      <div class="logo">🎟️ EventHub</div>
      
      <div class="menu">
        <router-link to="/" class="nav-link">Home</router-link>
        
        <span v-if="userName" class="user-greeting">
          Halo, {{ userName }}!! 👋
        </span>
        
        <template v-if="!isLoggedIn">
          <router-link to="/register" class="nav-link register-text">Daftar</router-link>
          <router-link to="/login" class="nav-link login-btn">Login</router-link>
        </template>
        
        <template v-else>
          <router-link v-if="userRole === 'admin'" to="/admin" class="nav-link">Dashboard</router-link>
          
          <router-link to="/my-tickets" class="nav-link">Tiketku</router-link>
          <button @click="handleLogout" class="nav-link logout-btn">Logout</button>
        </template>
      </div> </nav>
    <router-view></router-view>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue';
import { useRouter, useRoute } from 'vue-router';

const isLoggedIn = ref(false);
const userRole = ref(''); 
const userName = ref(''); // Variabel ini sebelumnya kelupaan!
const router = useRouter();
const route = useRoute();

// Saya gabungkan fungsi pengecekannya agar lebih rapi dan cepat
const checkAuthStatus = () => {
  const token = localStorage.getItem('auth_token');
  const role = localStorage.getItem('user_role');
  const email = localStorage.getItem('user_email');
  
  if (token) {
    isLoggedIn.value = true;
    userRole.value = role; 
    
    // Potong email untuk sapaan
    if (email) {
      userName.value = email.split('@')[0];
    }
  } else {
    // Kosongkan semua jika belum login
    isLoggedIn.value = false;
    userRole.value = '';
    userName.value = '';
  }
};

onMounted(() => {
  checkAuthStatus();
});

watch(route, () => {
  checkAuthStatus();
});

const handleLogout = () => {
  localStorage.removeItem('auth_token');
  localStorage.removeItem('user_role');
  localStorage.removeItem('user_email'); // Hapus juga memori emailnya
  
  isLoggedIn.value = false;
  userRole.value = '';
  userName.value = '';
  
  alert('Kamu berhasil keluar!');
  router.push('/login');
};
</script>

<style>
/* Reset dasar */
body {
  margin: 0;
  padding: 0;
  font-family: 'Nunito', sans-serif;
  background-color: #f8f9fa;
}

.register-text {
  color: #ff9f43;
  margin-right: 5px;
}
.register-text:hover {
  color: #e67e22;
}

/* Styling Navbar */
.navbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 40px;
  background: white;
  box-shadow: 0 2px 10px rgba(0,0,0,0.05);
}

.logo {
  font-size: 1.5rem;
  font-weight: 900;
  color: #2d3436;
}

.menu {
  display: flex;
  align-items: center;
  gap: 15px; /* Tambahan sedikit jarak antar elemen */
}

/* Styling Khusus Sapaan */
.user-greeting {
  font-size: 1rem;
  font-weight: bold;
  color: #00b894;
  background-color: #e8f8f5;
  padding: 6px 15px;
  border-radius: 20px;
  margin-left: 10px;
}

.nav-link {
  text-decoration: none;
  color: #636e72;
  font-weight: bold;
  transition: color 0.3s;
}

.nav-link:hover {
  color: #ff6b6b;
}

.login-btn {
  background: #ff6b6b;
  color: white;
  padding: 8px 20px;
  border-radius: 20px;
}

.login-btn:hover {
  color: white;
  background: #ee5253;
}

.logout-btn {
  background: #dfe6e9;
  color: #2d3436;
  border: none;
  padding: 8px 20px;
  border-radius: 20px;
  font-weight: bold;
  cursor: pointer;
  font-family: inherit;
  font-size: 1rem;
}

.logout-btn:hover {
  background: #b2bec3;
}
</style>