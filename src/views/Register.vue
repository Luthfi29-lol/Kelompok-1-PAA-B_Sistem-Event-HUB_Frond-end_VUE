<template>
  <div class="register-container">
    <div class="register-card">
      <div class="register-header">
        <h2>✨ Buat Akun Baru</h2>
        <p>Gabung sekarang untuk mulai pesan tiket acara seru!</p>
      </div>

      <form @submit.prevent="handleRegister" class="register-form">
        <div class="input-group">
          <label>Nama Lengkap</label>
          <input type="text" v-model="name" placeholder="Siapa namamu?" required />
        </div>

        <div class="input-group">
          <label>Email</label>
          <input type="email" v-model="email" placeholder="contoh@email.com" required />
        </div>

        <div class="input-group">
          <label>Password</label>
          <input type="password" v-model="password" placeholder="Minimal 8 karakter" required minlength="8" />
        </div>

        <p v-if="errorMessage" class="error-msg">Oops! {{ errorMessage }}</p>

        <button type="submit" class="btn-register" :disabled="isLoading">
          {{ isLoading ? 'Mendaftarkan...' : 'Daftar Sekarang 🎉' }}
        </button>
      </form>
      
      <div class="login-link">
        Sudah punya akun? <router-link to="/login">Masuk di sini</router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';

const name = ref('');
const email = ref('');
const password = ref('');
const errorMessage = ref('');
const isLoading = ref(false);
const router = useRouter();

const handleRegister = async () => {
  isLoading.value = true;
  errorMessage.value = '';

  try {
    const response = await axios.post('http://127.0.0.1:8000/api/register', {
      name: name.value,
      email: email.value,
      password: password.value,
      role: 'user' // Default role sebagai user biasa
    });

    // Karena API kita langsung memberikan token saat register, kita simpan tokennya
    const token = response.data.access_token;
    localStorage.setItem('auth_token', token);

    alert('Yeay! Pendaftaran berhasil, kamu otomatis masuk.');
    // Refresh dan arahkan ke halaman utama agar Navbar menyesuaikan
    window.location.href = '/'; 
    
  } catch (error) {
    if (error.response && error.response.data.message) {
      errorMessage.value = error.response.data.message;
    } else {
      errorMessage.value = 'Terjadi kesalahan pada server saat mendaftar.';
    }
  } finally {
    isLoading.value = false;
  }
};
</script>

<style scoped>
.register-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background-color: #f8f9fa;
  font-family: 'Nunito', sans-serif;
  padding: 20px;
}

.register-card {
  background: white;
  width: 100%;
  max-width: 450px;
  padding: 40px;
  border-radius: 24px;
  box-shadow: 0 15px 35px rgba(0,0,0,0.05);
}

.register-header {
  text-align: center;
  margin-bottom: 30px;
}

.register-header h2 {
  color: #ff9f43; /* Warna kuning/oranye ceria */
  font-size: 2rem;
  margin-bottom: 10px;
}

.register-header p {
  color: #6c757d;
}

.input-group {
  margin-bottom: 20px;
}

.input-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: bold;
  color: #2d3436;
}

.input-group input {
  width: 100%;
  padding: 12px 15px;
  border: 2px solid #dfe6e9;
  border-radius: 12px;
  font-size: 1rem;
  transition: border-color 0.3s;
  box-sizing: border-box;
}

.input-group input:focus {
  outline: none;
  border-color: #ff9f43;
}

.error-msg {
  color: #e74c3c;
  font-size: 0.9rem;
  text-align: center;
  margin-bottom: 15px;
}

.btn-register {
  width: 100%;
  background: #ff9f43;
  color: white;
  border: none;
  padding: 14px;
  border-radius: 12px;
  font-size: 1.1rem;
  font-weight: bold;
  cursor: pointer;
  transition: background 0.3s, transform 0.1s;
}

.btn-register:hover {
  background: #e67e22;
}

.btn-register:active {
  transform: scale(0.98);
}

.btn-register:disabled {
  background: #b2bec3;
  cursor: not-allowed;
}

.login-link {
  text-align: center;
  margin-top: 20px;
  font-size: 0.9rem;
  color: #636e72;
}

.login-link a {
  color: #ff6b6b;
  font-weight: bold;
  text-decoration: none;
}

.login-link a:hover {
  text-decoration: underline;
}
</style>