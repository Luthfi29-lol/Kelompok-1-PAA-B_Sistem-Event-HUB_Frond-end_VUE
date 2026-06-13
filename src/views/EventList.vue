<template>
  <div class="container">
    <header class="header">
      <h1>🎉 Temukan Event Seru!</h1>
      <p>Jangan lewatkan momen berharga. Yuk, cari acara favoritmu!</p>
    </header>

    <div class="filter-section">
      <input 
        type="text" 
        v-model="filters.search" 
        placeholder="🔍 Cari nama event..." 
        class="filter-input"
        @keyup.enter="fetchEvents"
      />
      
      <input 
        type="text" 
        list="filterKategori" 
        v-model="filters.category" 
        class="filter-input" 
        placeholder="Semua Kategori / Ketik..."
        @keyup.enter="fetchEvents"
        @change="fetchEvents"
      />
      <datalist id="filterKategori">
        <option value="Pendidikan & Seminar"></option>
        <option value="Seni & Pameran"></option>
        <option value="Musik & Konser"></option>
        <option value="Olahraga & E-Sports"></option>
        <option value="Anime & Pop Culture"></option>
        <option value="Teknologi & IT"></option>
      </datalist>

      <input 
        type="date" 
        v-model="filters.date" 
        class="filter-input"
        @change="fetchEvents"
      />

      <button @click="fetchEvents" class="btn-search">Cari</button>
      <button @click="resetFilters" class="btn-reset">Reset</button>
    </div>

    <div v-if="loading" class="loading">
      Memuat daftar event yang asyik... 🚀
    </div>

    <div v-else-if="events.length === 0" class="empty-state">
      <h3>Wah, event yang kamu cari tidak ditemukan 😢</h3>
      <p>Coba gunakan kata kunci atau tanggal lain.</p>
    </div>

    <div v-else class="event-grid">
      
      <div 
        v-for="event in events" 
        :key="event.id" 
        class="event-card"
        :class="{ 'is-expired': isEventExpired(event.event_date) }"
      >
        
        <div class="card-header">
          <div v-if="isEventExpired(event.event_date)" class="expired-badge">
            EVENT SELESAI
          </div>
          
          <span class="category">{{ event.category }}</span>
        </div>
        
        <div class="card-body">
          <h2>{{ event.name }}</h2>
          <p class="date">📅 {{ event.event_date }}</p>
          <p class="location">📍 {{ event.location }}</p>
          
          <div class="card-footer">
            <span class="price">🎟️ Rp {{ event.ticket_price }}</span>
            
            <button v-if="isEventExpired(event.event_date)" class="btn-pesan disabled" disabled>
              ⛔ Ditutup
            </button>
            <router-link v-else :to="`/event/${event.id}`" class="btn-pesan">
              Detail
            </router-link>
          </div>
        </div>
      </div>
    </div>

    <div class="floating-chat-container" v-if="userRole !== 'admin'">
      <button class="btn-floating-chat" @click="toggleChat">
        <span v-if="!isChatOpen">💬 Chat Admin</span>
        <span v-else>❌ Tutup</span>
      </button>

      <div class="chat-box" v-if="isChatOpen">
        <div class="chat-header">
          <h3>Pusat Bantuan</h3>
          <p>Tanya admin seputar tiketmu</p>
        </div>
        
        <div class="chat-messages" id="chatContainer">
          <div 
            v-for="msg in chatHistory" 
            :key="msg.id" 
            class="message"
            :class="msg.sender_role === 'admin' ? 'from-admin' : 'from-user'"
          >
            <p>{{ msg.message }}</p>
          </div>
          
          <div v-if="chatHistory.length === 0" class="message from-admin">
            <p>Halo! Ada yang bisa kami bantu? Sapa admin sekarang 👋</p>
          </div>
        </div>

        <form class="chat-input-area" @submit.prevent="sendMessage">
          <input type="text" v-model="chatMessage" placeholder="Ketik pesan..." required />
          <button type="submit" class="btn-send">Kirim</button>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import axios from 'axios';

// ==============================
// STATE & LOGIKA EVENT LIST
// ==============================
const events = ref([]);
const loading = ref(true);

const filters = ref({
  search: '',
  category: '',
  date: ''
});

const isEventExpired = (dateString) => {
  const eventDate = new Date(dateString);
  const today = new Date();
  today.setHours(0, 0, 0, 0); 
  return eventDate < today;
};

const fetchEvents = async () => {
  loading.value = true;
  try {
    const response = await axios.get('http://127.0.0.1:8000/api/events', {
      params: filters.value 
    });
    events.value = response.data.data;
  } catch (error) {
    console.error("Gagal mengambil data event:", error);
  } finally {
    loading.value = false;
  }
};

const resetFilters = () => {
  filters.value = { search: '', category: '', date: '' };
  fetchEvents();
};

onMounted(() => {
  fetchEvents();
});

// ==============================
// STATE & LOGIKA CHAT
// ==============================
const isChatOpen = ref(false);
const chatMessage = ref('');
const chatHistory = ref([]);
// KUNCI PERBAIKAN: Baca dari dua kemungkinan key penyimpanan login di frontend-mu
const userRole = ref(localStorage.getItem('role') || localStorage.getItem('user_role'));
let pollingInterval = null;

const fetchMessages = async () => {
  const token = localStorage.getItem('auth_token');
  if (!token) return; 
  
  try {
    const res = await axios.get('http://127.0.0.1:8000/api/messages', { 
        headers: { Authorization: `Bearer ${token}` } 
    });
    chatHistory.value = res.data.data;
    
    setTimeout(() => {
      const chatContainer = document.getElementById('chatContainer');
      if (chatContainer) chatContainer.scrollTop = chatContainer.scrollHeight;
    }, 100);
  } catch (error) { 
    console.error('Gagal menarik data chat:', error); 
  }
};

const toggleChat = () => {
  isChatOpen.value = !isChatOpen.value;
  
  if (isChatOpen.value) {
    fetchMessages(); 
    pollingInterval = setInterval(fetchMessages, 3000); 
  } else {
    clearInterval(pollingInterval); 
  }
};

const sendMessage = async () => {
  if (!chatMessage.value) return;
  
  const token = localStorage.getItem('auth_token');
  if (!token) {
    alert('Ops! Kamu harus login dulu untuk menggunakan fitur chat.');
    return;
  }

  const tempMessage = chatMessage.value;
  chatMessage.value = ''; 

  try {
    await axios.post('http://127.0.0.1:8000/api/messages', {
      message: tempMessage
    }, {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    fetchMessages(); 
  } catch (error) {
    console.error('Pesan gagal terkirim', error);
    chatMessage.value = tempMessage; 
    alert('Gagal mengirim pesan, cek koneksi internetmu.');
  }
};

onUnmounted(() => {
  if (pollingInterval) clearInterval(pollingInterval);
});
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;700;900&display=swap');

.container { 
  font-family: 'Nunito', sans-serif; 
  max-width: 1100px; 
  margin: 0 auto; 
  padding: 20px; 
  background-color: #f8f9fa; 
  min-height: 100vh; 
}

.header { text-align: center; margin-bottom: 30px; }
.header h1 { color: #ff6b6b; font-size: 2.5rem; margin-bottom: 10px; }
.header p { color: #6c757d; font-size: 1.1rem; }

.filter-section { display: flex; flex-wrap: wrap; gap: 15px; margin-bottom: 40px; background: white; padding: 20px; border-radius: 16px; box-shadow: 0 10px 20px rgba(0,0,0,0.05); justify-content: center; }
.filter-input { padding: 10px 15px; border: 2px solid #dfe6e9; border-radius: 10px; font-family: inherit; font-size: 1rem; outline: none; transition: border-color 0.3s; flex: 1; min-width: 150px; }
.filter-input:focus { border-color: #ff6b6b; }
.btn-search, .btn-reset { padding: 10px 20px; border-radius: 10px; font-weight: bold; cursor: pointer; border: none; font-size: 1rem; }
.btn-search { background: #00b894; color: white; transition: background 0.3s; }
.btn-search:hover { background: #00a885; }
.btn-reset { background: #dfe6e9; color: #2d3436; transition: background 0.3s; }
.btn-reset:hover { background: #b2bec3; }
.loading, .empty-state { text-align: center; margin-top: 40px; }
.empty-state h3 { color: #2d3436; }
.empty-state p { color: #636e72; }

/* Grid Event */
.event-grid { 
  display: grid; 
  grid-template-columns: repeat(2, 1fr); 
  gap: 30px; 
}

@media (max-width: 768px) {
  .event-grid {
    grid-template-columns: 1fr; 
    gap: 20px;
  }
}

.event-card {
  background: white;
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 10px 20px rgba(0,0,0,0.05);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
  border: 2px solid transparent;
}

.event-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 15px 30px rgba(255, 107, 107, 0.2);
  border-color: #ff6b6b;
}

.event-card.is-expired {
  border-color: #ff7675;
  background-color: #fff9f9;
  filter: grayscale(40%);
}
.event-card.is-expired:hover {
  transform: none; 
  box-shadow: 0 10px 20px rgba(0,0,0,0.05);
}

.card-header { 
  background: linear-gradient(135deg, #ff9a9e 0%, #fecfef 99%, #fecfef 100%); 
  padding: 15px; 
  display: flex; 
  align-items: center; 
  justify-content: space-between; 
  gap: 15px; 
}

.expired-badge {
  background-color: #d63031;
  color: white;
  padding: 6px 12px;
  border-radius: 8px;
  font-weight: 900;
  font-size: 0.8rem;
  box-shadow: 0 4px 10px rgba(0,0,0,0.2);
  letter-spacing: 1px;
  white-space: nowrap; 
}

.category { 
  background: white; 
  color: #ff6b6b; 
  padding: 5px 12px; 
  border-radius: 20px; 
  font-size: 0.85rem; 
  font-weight: bold; 
  text-transform: uppercase; 
  margin-left: auto; 
  white-space: nowrap; 
  overflow: hidden;
  text-overflow: ellipsis; 
}

.card-body { padding: 20px; }
.card-body h2 { font-size: 1.4rem; color: #2d3436; margin: 0 0 15px 0; }
.date, .location { color: #636e72; margin: 8px 0; font-size: 0.95rem; }
.card-footer { display: flex; justify-content: space-between; align-items: center; margin-top: 20px; padding-top: 15px; border-top: 1px dashed #dfe6e9; }
.price { font-weight: 900; color: #00b894; font-size: 1.1rem; }

.btn-pesan {
  background: #ff6b6b;
  color: white;
  border: none;
  padding: 8px 20px;
  border-radius: 20px;
  font-weight: bold;
  cursor: pointer;
  text-decoration: none;
  transition: background 0.3s;
}
.btn-pesan:hover { background: #ee5253; }

.btn-pesan.disabled {
  background-color: #b2bec3;
  color: white;
  cursor: not-allowed;
}
.btn-pesan.disabled:hover { background-color: #b2bec3; }

/* ============================== */
/* STYLING FLOATING CHAT          */
/* ============================== */
.floating-chat-container {
  position: fixed;
  bottom: 30px;
  right: 30px;
  z-index: 9999;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.btn-floating-chat {
  background: linear-gradient(135deg, #0984e3, #74b9ff);
  color: white;
  border: none;
  padding: 15px 25px;
  border-radius: 30px;
  font-size: 1rem;
  font-weight: 900;
  cursor: pointer;
  box-shadow: 0 10px 20px rgba(9, 132, 227, 0.3);
  transition: transform 0.3s, box-shadow 0.3s;
}

.btn-floating-chat:hover {
  transform: translateY(-5px);
  box-shadow: 0 15px 25px rgba(9, 132, 227, 0.5);
}

.chat-box {
  background: white;
  width: 320px;
  height: 400px;
  border-radius: 20px;
  box-shadow: 0 15px 40px rgba(0,0,0,0.15);
  margin-bottom: 15px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid #dfe6e9;
  animation: popUp 0.3s ease-out;
}

@keyframes popUp {
  from { opacity: 0; transform: translateY(20px) scale(0.95); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}

.chat-header {
  background: #0984e3;
  color: white;
  padding: 15px;
  text-align: center;
}
.chat-header h3 { margin: 0; font-size: 1.2rem; }
.chat-header p { margin: 5px 0 0 0; font-size: 0.8rem; opacity: 0.8; }

.chat-messages {
  flex: 1;
  padding: 15px;
  background: #f8f9fa;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.message {
  max-width: 80%;
  padding: 10px 15px;
  border-radius: 15px;
  font-size: 0.9rem;
  line-height: 1.4;
}
.message p { margin: 0; }

.message.from-admin {
  background: white;
  color: #2d3436;
  align-self: flex-start;
  border: 1px solid #dfe6e9;
  border-bottom-left-radius: 2px;
}

.message.from-user {
  background: #00b894;
  color: white;
  align-self: flex-end;
  border-bottom-right-radius: 2px;
}

.chat-input-area {
  display: flex;
  padding: 10px;
  background: white;
  border-top: 1px solid #dfe6e9;
}

.chat-input-area input {
  flex: 1;
  padding: 10px;
  border: 1px solid #dfe6e9;
  border-radius: 20px;
  outline: none;
  font-family: inherit;
}
.chat-input-area input:focus { border-color: #0984e3; }

.btn-send {
  background: none;
  border: none;
  color: #0984e3;
  font-weight: bold;
  cursor: pointer;
  padding: 0 10px;
}
</style>