<template>
  <div class="tickets-container">
    <div class="header-title">
      <h2>🎟️ Tiket Milikku</h2>
      <p>Daftar event seru yang sudah kamu pesan.</p>
    </div>

    <div v-if="isLoading" class="loading">Mencari tiketmu... 🔍</div>
    
    <div v-else-if="tickets.length === 0" class="empty-state">
      <p>Wah, kamu belum punya tiket nih. Yuk cari event seru!</p>
      <router-link to="/" class="btn-primary">Cari Event</router-link>
    </div>

    <div v-else class="tickets-list">
      <div v-for="ticket in tickets" :key="ticket.id" class="ticket-card">
        <div class="ticket-info">
          <h3>{{ ticket.event.name }}</h3>
          <p>📅 {{ ticket.event.event_date }}</p>
          <p>📍 {{ ticket.event.location }}</p>
          <hr />
          <p><strong>Jumlah:</strong> {{ ticket.ticket_quantity }} Tiket</p>
          <p class="total">Total: Rp {{ ticket.total_price }}</p>
        </div>

        <div class="ticket-status">
          <span :class="['badge', ticket.status]">{{ ticket.status.toUpperCase() }}</span>
          
          <div v-if="ticket.status === 'pending'" class="payment-section">
            <p class="pay-instruction">Silakan bayar dan unggah foto bukti transfer di bawah ini:</p>
            <input type="file" @change="onFileChange($event, ticket.id)" accept="image/jpeg,image/png" class="proof-input-file" />
            <button @click="kirimBukti(ticket.id)" class="btn-pay" :disabled="isPaying || !paymentFiles[ticket.id]">
              {{ isPaying ? 'Mengunggah...' : 'Kirim Bukti Bayar' }}
            </button>
          </div>

          <div v-if="ticket.status === 'confirmed'" class="qr-section">
            <p class="qr-title">Tiket Digital Valid</p>
            <div class="qr-code-box">
              <qrcode-vue :value="generateQRData(ticket)" :size="120" level="M" />
            </div>
            <p class="scan-text">Tunjukkan QR ini saat Check-in</p>
          </div>

        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import axios from 'axios';
import { useRouter } from 'vue-router';
// Import library QR Code yang baru saja di-install
import QrcodeVue from 'qrcode.vue';

const tickets = ref([]);
const paymentFiles = ref({});
const isLoading = ref(true);
const isPaying = ref(false);
const router = useRouter();

const fetchTickets = async () => {
  const token = localStorage.getItem('auth_token');
  if (!token) {
    router.push('/login');
    return;
  }
  try {
    const response = await axios.get('http://127.0.0.1:8000/api/bookings', {
      headers: { Authorization: `Bearer ${token}` }
    });
    tickets.value = response.data.data;
  } catch (error) {
    console.error('Gagal mengambil tiket:', error);
  } finally {
    isLoading.value = false;
  }
};

onMounted(() => {
  fetchTickets();
});

// FUNGSI BARU: Membuat teks data yang akan ditanam di dalam QR Code
const generateQRData = (ticket) => {
  // Kita buat format JSON berisi detail penting tiket
  const qrData = {
    "Booking ID": ticket.id,
    "Event": ticket.event.name,
    "Tanggal": ticket.event.event_date,
    "Jumlah Tiket": ticket.ticket_quantity,
    "Status": "LUNAS (CONFIRMED)"
  };
  
  // Ubah objek menjadi teks string agar bisa dibaca kamera/scanner
  return JSON.stringify(qrData, null, 2);
};

const onFileChange = (event, bookingId) => {
  const file = event.target.files[0];
  if (!file) return;
  if (file.size > 2 * 1024 * 1024) {
    alert("Oops! Ukuran foto maksimal 2MB ya.");
    event.target.value = ""; 
    delete paymentFiles.value[bookingId];
    return;
  }
  paymentFiles.value[bookingId] = file;
};

const kirimBukti = async (bookingId) => {
  const file = paymentFiles.value[bookingId];
  if (!file) {
    alert('Harap pilih foto bukti transfer terlebih dahulu!');
    return;
  }
  isPaying.value = true;
  const token = localStorage.getItem('auth_token');
  const formData = new FormData();
  formData.append('booking_id', bookingId);
  formData.append('payment_proof', file);

  try {
    const response = await axios.post('http://127.0.0.1:8000/api/payments', formData, { 
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' } 
    });
    alert('Yeay! ' + response.data.message);
    delete paymentFiles.value[bookingId]; 
    fetchTickets();
  } catch (error) {
    alert('Gagal mengirim bukti pembayaran.');
  } finally {
    isPaying.value = false;
  }
};
</script>

<style scoped>
/* Tambahan Style untuk QR Code */
.qr-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  background: white;
  padding: 15px;
  border-radius: 12px;
  border: 2px dashed #00b894;
  margin-top: 10px;
  width: 100%;
}
.qr-title {
  color: #00b894;
  font-weight: 900;
  font-size: 0.9rem;
  margin-bottom: 10px;
  text-transform: uppercase;
}
.qr-code-box {
  padding: 10px;
  background: white;
  border-radius: 10px;
  box-shadow: 0 4px 10px rgba(0,0,0,0.1);
}
.scan-text {
  font-size: 0.8rem;
  color: #636e72;
  margin-top: 10px;
  font-style: italic;
}

/* Sisa style (sama seperti sebelumnya) */
.proof-input-file { width: 100%; margin-bottom: 15px; font-size: 0.85rem; padding: 8px; background: white; border: 1px dashed #0984e3; border-radius: 8px; cursor: pointer; }
.proof-input-file::file-selector-button { background: #0984e3; color: white; border: none; padding: 5px 10px; border-radius: 5px; margin-right: 10px; cursor: pointer; font-weight: bold; }
.proof-input-file::file-selector-button:hover { background: #74b9ff; }
.tickets-container { max-width: 800px; margin: 0 auto; padding: 40px 20px; }
.header-title { text-align: center; margin-bottom: 30px; }
.header-title h2 { color: #2d3436; font-size: 2rem; }
.empty-state { text-align: center; background: white; padding: 40px; border-radius: 20px; box-shadow: 0 10px 20px rgba(0,0,0,0.05); }
.btn-primary { display: inline-block; background: #ff6b6b; color: white; padding: 10px 25px; border-radius: 20px; text-decoration: none; font-weight: bold; margin-top: 15px; }
.tickets-list { display: flex; flex-direction: column; gap: 20px; }
.ticket-card { display: flex; background: white; border-radius: 20px; padding: 25px; box-shadow: 0 10px 20px rgba(0,0,0,0.05); gap: 20px; }
@media (max-width: 600px) { .ticket-card { flex-direction: column; } }
.ticket-info { flex: 2; }
.ticket-info h3 { margin-top: 0; color: #ff6b6b; font-size: 1.3rem; }
.ticket-info hr { border: 0; border-top: 1px dashed #dfe6e9; margin: 15px 0; }
.total { font-size: 1.2rem; font-weight: bold; color: #00b894; }
.ticket-status { flex: 1; display: flex; flex-direction: column; align-items: flex-end; justify-content: center; background: #f8f9fa; padding: 20px; border-radius: 15px; }
.badge { padding: 8px 15px; border-radius: 20px; font-weight: bold; font-size: 0.9rem; margin-bottom: 15px; }
.badge.pending { background: #ffeaa7; color: #d63031; }
.badge.confirmed { background: #55efc4; color: #00b894; }
.badge.cancelled { background: #fab1a0; color: #d63031; }
.payment-section { width: 100%; text-align: right; }
.pay-instruction { font-size: 0.85rem; color: #636e72; margin-bottom: 10px; }
.btn-pay { background: #00b894; color: white; border: none; padding: 10px 15px; border-radius: 8px; font-weight: bold; cursor: pointer; width: 100%; transition: background 0.3s; }
.btn-pay:hover { background: #00a885; }
.btn-pay:disabled { background: #b2bec3; cursor: not-allowed; }
</style>