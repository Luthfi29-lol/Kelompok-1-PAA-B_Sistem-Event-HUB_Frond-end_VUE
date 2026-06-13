<template>
  <div class="detail-container">
    <div v-if="isLoading" class="loading">Memuat detail event... 🚀</div>

    <div v-else-if="event" class="detail-wrapper">
      
      <div class="poster-section">
        <img :src="event.poster_url" :alt="event.name" class="event-poster" />
      </div>

      <div class="info-section">
        <div class="event-header">
          <span class="category-badge">{{ event.category }}</span>
          <h1>{{ event.name }}</h1>
        </div>

        <div class="event-meta">
          <p>📅 <strong>Tanggal:</strong> {{ event.event_date }}</p>
          <p>📍 <strong>Lokasi:</strong> {{ event.location }}</p>
          <p>🎟️ <strong>Sisa Kuota:</strong> {{ event.quota }} tiket</p>
        </div>

        <div class="event-description">
          <h3>Tentang Acara</h3>
          <p>{{ event.description }}</p>
        </div>

        <div class="price-section">
          <p class="price-label">Harga Tiket</p>
          <p class="price-value">Rp {{ event.ticket_price }}</p>
        </div>

        <div class="booking-box">
          <label>Jumlah Tiket</label>
          <div class="booking-controls">
            <input type="number" v-model="quantity" min="1" :max="event.quota" class="qty-input" />
            <button @click="pesanTiket" class="btn-pesan" :disabled="isBooking">
              {{ isBooking ? 'Memproses...' : 'Pesan Sekarang 🚀' }}
            </button>
          </div>
          <p v-if="errorMessage" class="error-msg">{{ errorMessage }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import axios from 'axios';

const route = useRoute();
const router = useRouter();
const event = ref(null);
const isLoading = ref(true);
const isBooking = ref(false);
const quantity = ref(1);
const errorMessage = ref('');

onMounted(async () => {
  try {
    const response = await axios.get(`http://127.0.0.1:8000/api/events/${route.params.id}`);
    event.value = response.data.data;
  } catch (error) {
    errorMessage.value = 'Gagal memuat detail event.';
  } finally {
    isLoading.value = false;
  }
});

const pesanTiket = async () => {
  const token = localStorage.getItem('auth_token');
  if (!token) {
    alert('Oops! Kamu harus login dulu ya untuk pesan tiket.');
    router.push('/login');
    return;
  }

  isBooking.value = true;
  errorMessage.value = '';

  try {
    const response = await axios.post('http://127.0.0.1:8000/api/bookings',
      { event_id: event.value.id, ticket_quantity: quantity.value },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    alert('Yeay! ' + response.data.message);
    router.push('/my-tickets'); 
  } catch (error) {
    if (error.response && error.response.data.message) {
      errorMessage.value = error.response.data.message;
    } else {
      errorMessage.value = 'Gagal memesan tiket.';
    }
  } finally {
    isBooking.value = false;
  }
};
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;700;900&display=swap');

.detail-container {
  max-width: 1100px;
  margin: 0 auto;
  padding: 40px 20px;
  font-family: 'Nunito', sans-serif;
  min-height: 100vh;
}

/* Layout 2 Kolom untuk Poster dan Info */
.detail-wrapper {
  display: grid;
  grid-template-columns: 1fr 1.5fr;
  gap: 40px;
  background: white;
  border-radius: 30px;
  overflow: hidden;
  box-shadow: 0 15px 40px rgba(0,0,0,0.05);
}

@media (max-width: 800px) {
  .detail-wrapper {
    grid-template-columns: 1fr; /* Jadi 1 kolom di layar HP */
  }
}

/* Styling Bagian Poster (Kiri) */
.poster-section {
  display: flex;
  align-items: center;
  justify-content: center;
  /* Kita ubah background jadi agak gelap agar poster makin menonjol */
  background-color: #2d3436; 
  padding: 20px;
}

.event-poster {
  width: 100%;
  height: 100%;
  max-height: 500px; /* Batasi tinggi maksimal agar tidak terlalu panjang ke bawah */
  
  /* INI KUNCINYA: contain akan memastikan seluruh gambar terlihat utuh */
  object-fit: contain; 
  
  border-radius: 15px; /* Tambahkan lengkungan di ujung gambar biar manis */
}

@media (max-width: 800px) {
  .event-poster {
    height: 300px; 
  }
}

/* Styling Bagian Info (Kanan) */
.info-section {
  padding: 40px;
}

@media (max-width: 600px) {
  .info-section {
    padding: 20px;
  }
}

.category-badge {
  background: #ff6b6b;
  color: white;
  padding: 5px 15px;
  border-radius: 20px;
  font-weight: bold;
  font-size: 0.9rem;
}

.event-header h1 {
  color: #2d3436;
  font-size: 2.5rem;
  margin-top: 15px;
  margin-bottom: 10px;
}

@media (max-width: 600px) {
  .event-header h1 { font-size: 1.8rem; }
}

.event-meta {
  background: #f8f9fa;
  padding: 15px 20px;
  border-radius: 15px;
  margin: 20px 0;
  display: flex;
  flex-wrap: wrap;
  gap: 15px 30px;
}
.event-meta p { margin: 0; color: #2d3436; }

.event-description h3 { color: #2d3436; margin-bottom: 10px; }
.event-description p { color: #636e72; line-height: 1.7; margin: 0; }

.price-section {
  margin-top: 30px;
  padding-top: 20px;
  border-top: 2px dashed #dfe6e9;
}
.price-label { color: #636e72; margin: 0; }
.price-value {
  font-size: 2rem;
  font-weight: 900;
  color: #00b894;
  margin: 5px 0 0 0;
}

/* Kotak Pemesanan (Paling Bawah) */
.booking-box {
  background: #fff8f8;
  border: 2px solid #fecfef;
  padding: 20px;
  border-radius: 20px;
  margin-top: 30px;
}
.booking-box label { display: block; font-weight: bold; color: #ff6b6b; margin-bottom: 10px; }
.booking-controls { display: flex; gap: 15px; }

.qty-input {
  width: 70px;
  padding: 12px;
  border: 2px solid #fecfef;
  border-radius: 12px;
  font-size: 1.1rem;
  text-align: center;
}
.qty-input:focus { outline: none; border-color: #ff6b6b; }

.btn-pesan {
  flex: 1;
  background: #ff6b6b;
  color: white;
  border: none;
  padding: 12px;
  border-radius: 12px;
  font-size: 1.1rem;
  font-weight: bold;
  cursor: pointer;
  transition: background 0.3s;
}
.btn-pesan:hover { background: #ee5253; }
.btn-pesan:disabled { background: #b2bec3; cursor: not-allowed; }

.error-msg { color: #e74c3c; margin-top: 10px; text-align: center; font-size: 0.9rem; }
.loading { font-size: 1.5rem; font-weight: bold; color: #ff9f43; text-align: center; margin-top: 100px; }
</style>