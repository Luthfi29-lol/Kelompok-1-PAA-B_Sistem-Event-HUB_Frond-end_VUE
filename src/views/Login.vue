<template>
  <div class="login-container">
    <div class="login-card">
      <div class="login-header">
        <h2>👋 Selamat Datang!</h2>
        <p>Yuk, masuk untuk mulai pesan tiket event seru.</p>
      </div>

      <form @submit.prevent="handleLogin" class="login-form">
        <div class="input-group">
          <label>Email</label>
          <input type="email" v-model="email" placeholder="contoh@email.com" required />
        </div>

        <div class="input-group">
          <label>Password</label>
          <input type="password" v-model="password" placeholder="Masukkan passwordmu" required />
        </div>

        <p v-if="errorMessage" class="error-msg">Oops! {{ errorMessage }}</p>

        <button type="submit" class="btn-login" :disabled="isLoading">
          {{ isLoading ? 'Memeriksa...' : 'Masuk Sekarang 🚀' }}
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';

const email = ref('');
const password = ref('');
const errorMessage = ref('');
const isLoading = ref(false);
const router = useRouter();

const handleLogin = async () => {
  isLoading.value = true;
  errorMessage.value = '';

  try {
    const response = await axios.post('http://127.0.0.1:8000/api/login', {
      email: email.value,
      password: password.value
    });
    console.log("Role yang tersimpan di database adalah:", response.data.data.role);

    // 1. Simpan token ke Local Storage
    localStorage.setItem('auth_token', response.data.access_token);
    localStorage.setItem('user_email', email.value);
    
    // 2. Simpan juga 'role' dari data user ke Local Storage
    // (Misal respons API Laravel kamu menyimpan data user di response.data.data)
    localStorage.setItem('user_role', response.data.data.role);

    alert('Asyik, login berhasil!');
    // Redirect menggunakan window.location agar App.vue me-refresh seluruh status
    window.location.href = '/';
    
  } catch (error) {
    if (error.response && error.response.status === 401) {
      errorMessage.value = 'Email atau password salah nih. Coba lagi ya!';
    } else {
      errorMessage.value = 'Terjadi kesalahan pada server.';
    }
  } finally {
    isLoading.value = false;
  }
};

</script>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background-color: #f8f9fa;
  font-family: 'Nunito', sans-serif;
}

.login-card {
  background: white;
  width: 100%;
  max-width: 400px;
  padding: 40px;
  border-radius: 24px;
  box-shadow: 0 15px 35px rgba(0,0,0,0.05);
}

.login-header {
  text-align: center;
  margin-bottom: 30px;
}

.login-header h2 {
  color: #ff6b6b;
  font-size: 2rem;
  margin-bottom: 10px;
}

.login-header p {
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
  box-sizing: border-box; /* Agar padding tidak melebihi lebar form */
}

.input-group input:focus {
  outline: none;
  border-color: #ff6b6b;
}

.error-msg {
  color: #e74c3c;
  font-size: 0.9rem;
  text-align: center;
  margin-bottom: 15px;
}

.btn-login {
  width: 100%;
  background: #00b894;
  color: white;
  border: none;
  padding: 14px;
  border-radius: 12px;
  font-size: 1.1rem;
  font-weight: bold;
  cursor: pointer;
  transition: background 0.3s, transform 0.1s;
}

.btn-login:hover {
  background: #00a885;
}

.btn-login:active {
  transform: scale(0.98);
}

.btn-login:disabled {
  background: #b2bec3;
  cursor: not-allowed;
}
</style>