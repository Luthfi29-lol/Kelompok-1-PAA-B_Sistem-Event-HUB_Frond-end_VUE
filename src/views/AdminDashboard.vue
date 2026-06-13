<template>
  <div class="admin-container">
    <header class="admin-header">
      <h1>📊 Panel Dashboard Admin</h1>
      <p>Kelola statistik, tambah event baru, dan konfirmasi pembayaran.</p>
    </header>

    <div v-if="stats" class="stats-grid">
      
      <div class="stat-card blue clickable" @click="showChartModal = true">
        <h3>Total Event</h3>
        <p class="number">{{ stats.total_events }}</p>
        <span class="click-hint">👉 Klik lihat grafik penjualan</span>
      </div>
      
      <div class="stat-card orange clickable" @click="openUserModal">
        <h3>Total User</h3>
        <p class="number">{{ stats.total_users }}</p>
        <span class="click-hint">👉 Klik kelola akun user</span>
      </div>

      <div class="stat-card purple clickable" @click="openChatModal">
        <h3>Pusat Pesan</h3>
        <p class="number">💬</p>
        <span class="click-hint">👉 Buka Live Chat User</span>
      </div>

      <div class="stat-card green">
        <h3>Tiket Terjual</h3>
        <p class="number">{{ stats.tickets_sold }}</p>
      </div>
    </div>

    <div v-if="showAdminChatModal" class="modal-overlay" @click.self="closeChatModal">
      <div class="modal-content chat-modal-content">
        <div class="modal-header">
          <h2>💬 Live Chat Center</h2>
          <button class="btn-close" @click="closeChatModal">❌</button>
        </div>

        <div class="admin-chat-layout">
          <div class="chat-sidebar">
            <h4 style="padding: 15px; margin: 0; background: #dfe6e9;">Daftar User</h4>
            <div 
              v-for="usr in users.filter(u => u.role === 'user')" 
              :key="usr.id"
              class="user-contact"
              :class="{ 'active': activeChatUser && activeChatUser.id === usr.id }"
              @click="selectUserToChat(usr)"
            >
              <strong>{{ usr.name }}</strong>
            </div>
          </div>

          <div class="chat-main">
            <div v-if="!activeChatUser" class="empty-chat-main">
              <p>👈 Pilih user di samping untuk mulai membalas pesan.</p>
            </div>
            
            <div v-else class="chat-active-area">
              <div class="chat-header-user">
                Mengobrol dengan: <strong>{{ activeChatUser.name }}</strong>
              </div>
              
              <div class="chat-messages" id="adminChatBox">
                <div 
                  v-for="msg in adminChatHistory" 
                  :key="msg.id" 
                  class="message"
                  :class="msg.sender_role === 'admin' ? 'from-admin' : 'from-user'"
                >
                  <p>{{ msg.message }}</p>
                </div>
                <div v-if="adminChatHistory.length === 0" class="message from-admin text-center">
                  <p>Belum ada obrolan dengan user ini.</p>
                </div>
              </div>

              <form class="chat-input-area" @submit.prevent="sendAdminMessage">
                <input type="text" v-model="adminChatMessage" placeholder="Balas pesan user..." required />
                <button type="submit" class="btn-send">Kirim Balasan</button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-if="showChartModal" class="modal-overlay" @click.self="showChartModal = false">
      <div class="modal-content">
        <div class="modal-header">
          <h2>📈 Statistik Penjualan Tiket (Tahun Ini)</h2>
          <button class="btn-close" @click="showChartModal = false">❌</button>
        </div>
        
        <div class="chart-container">
          <div class="chart-bar-wrapper" v-for="(total, index) in monthlyData" :key="index">
            <div class="chart-bar" :style="{ height: getBarHeight(total) }">
              <span class="tooltip">{{ total }} Tiket</span>
            </div>
            <span class="month-label">{{ months[index] }}</span>
          </div>
        </div>
      </div>
    </div>

    <div v-if="showUserModal" class="modal-overlay" @click.self="closeUserModal">
      <div class="modal-content user-modal">
        <div class="modal-header">
          <h2>👥 Kelola Akun User</h2>
          <button class="btn-close" @click="closeUserModal">❌</button>
        </div>

        <div class="user-action-bar">
          <button @click="toggleUserForm" class="btn-confirm">
            {{ showUserForm ? 'Batal Tambah' : '+ Tambah User Baru' }}
          </button>
        </div>

        <div v-if="showUserForm" class="user-form-box">
          <h3>{{ isUserEditing ? '✏️ Edit User' : '✨ Tambah User Baru' }}</h3>
          <form @submit.prevent="submitUser" class="form-grid">
            <div class="input-group">
              <label>Nama Lengkap</label>
              <input type="text" v-model="userForm.name" required />
            </div>
            <div class="input-group">
              <label>Email</label>
              <input type="email" v-model="userForm.email" required />
            </div>
            <div class="input-group">
              <label>Password {{ isUserEditing ? '(Kosongkan jika tidak diubah)' : '' }}</label>
              <input type="password" v-model="userForm.password" :required="!isUserEditing" />
            </div>
            <div class="input-group">
              <label>Role</label>
              <select v-model="userForm.role" required>
                <option value="user">User Biasa</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div class="input-group full-width">
              <button type="submit" class="btn-submit-event">
                {{ isUserEditing ? 'Update User' : 'Simpan User' }}
              </button>
            </div>
          </form>
        </div>

        <div class="table-responsive">
          <table class="data-table">
            <thead>
              <tr><th>Nama</th><th>Email</th><th>Role</th><th>Aksi</th></tr>
            </thead>
            <tbody>
              <tr v-for="usr in users" :key="usr.id">
                <td>{{ usr.name }}</td>
                <td>{{ usr.email }}</td>
                <td><span :class="['badge', usr.role]">{{ usr.role.toUpperCase() }}</span></td>
                <td>
                  <div class="action-btns">
                    <button @click="editUser(usr)" class="btn-edit">Edit</button>
                    <button @click="deleteUser(usr.id)" class="btn-reject">Hapus</button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

      </div>
    </div>

    <div class="action-bar">
      <button @click="toggleForm" class="btn-toggle-form">
        {{ showForm ? '❌ Batal / Tutup Form' : '➕ Tambah Event Baru' }}
      </button>
    </div>

    <div v-if="showForm" class="form-section">
      <h2>{{ isEditing ? '✏️ Edit Event' : '✨ Buat Event Seru Baru' }}</h2>
      <form @submit.prevent="handleSubmitEvent" class="event-form">
        <div class="form-body-with-image">
          <div class="image-upload-section">
            <label>Poster Event</label>
            <div class="image-preview" @click="$refs.fileInput.click()">
              <img v-if="previewUrl" :src="previewUrl" class="img-fluid" />
              <div v-else class="placeholder-text">
                <span>📷 Klik untuk upload poster</span>
                <span class="info-text">(JPG/PNG, Max 2MB)</span>
              </div>
            </div>
            <input type="file" ref="fileInput" @change="onFileChange" accept="image/jpeg,image/png" style="display: none;" />
          </div>

          <div class="form-grid">
            <div class="input-group full-width"><label>Nama Event</label><input type="text" v-model="newEvent.name" required /></div>
            <div class="input-group"><label>Kategori</label><input type="text" list="kategoriPilihan" v-model="newEvent.category" required />
              <datalist id="kategoriPilihan">
                <option value="Pendidikan & Seminar"></option><option value="Seni & Pameran"></option><option value="Musik & Konser"></option>
                <option value="Olahraga & E-Sports"></option><option value="Anime & Pop Culture"></option><option value="Teknologi & IT"></option>
              </datalist>
            </div>
            <div class="input-group"><label>Lokasi</label><input type="text" v-model="newEvent.location" required /></div>
            <div class="input-group"><label>Tanggal</label><input type="date" v-model="newEvent.event_date" required /></div>
            <div class="input-group"><label>Harga (Rp)</label><input type="number" v-model="newEvent.ticket_price" required min="0" /></div>
            <div class="input-group full-width"><label>Kuota</label><input type="number" v-model="newEvent.quota" required min="1" /></div>
          </div>
        </div>
        <div class="input-group full-width" style="margin-top: 15px;"><label>Deskripsi Acara</label><textarea v-model="newEvent.description" rows="4" required></textarea></div>
        <button type="submit" class="btn-submit-event" :disabled="isSubmitting">{{ isSubmitting ? 'Menyimpan...' : (isEditing ? 'Update Event Sekarang 🚀' : 'Simpan & Publikasikan Acara 🚀') }}</button>
      </form>
    </div>

    <div class="table-section">
      <h2>🔔 Konfirmasi Pembayaran Masuk</h2>
      <div v-if="isLoading" class="loading">Memuat data...</div>
      <table v-else class="data-table">
        <thead><tr><th>User</th><th>Event</th><th>Total</th><th>Bukti</th><th>Status</th><th>Aksi</th></tr></thead>
        <tbody>
          <tr v-for="pay in payments" :key="pay.id">
            <td>{{ pay.booking.user.name }}</td><td>{{ pay.booking.event.name }}</td><td>Rp {{ pay.booking.total_price }}</td>
            <td><a :href="pay.payment_proof_path" target="_blank" class="link-proof">Lihat Bukti</a></td>
            <td><span :class="['badge', pay.status]">{{ pay.status.toUpperCase() }}</span></td>
            <td>
              <div v-if="pay.status === 'pending'" class="action-btns">
                <button @click="updateStatus(pay.id, 'paid')" class="btn-confirm">Terima</button>
                <button @click="updateStatus(pay.id, 'rejected')" class="btn-reject">Tolak</button>
              </div><span v-else class="text-done">Selesai</span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="table-section" style="margin-top: 50px;">
      <h2>📅 Kelola Daftar Event</h2>
      <table class="data-table">
        <thead><tr><th>Poster</th><th>Nama Event</th><th>Kategori</th><th>Tanggal</th><th>Harga</th><th>Aksi</th></tr></thead>
        <tbody>
          <tr v-for="ev in events" :key="ev.id">
            <td><img :src="ev.poster_url" class="tiny-poster" alt="poster" /></td><td><strong>{{ ev.name }}</strong></td>
            <td>{{ ev.category }}</td><td>{{ ev.event_date }}</td><td>Rp {{ ev.ticket_price }}</td>
            <td><div class="action-btns"><button @click="editEvent(ev)" class="btn-edit">Edit</button><button @click="deleteEvent(ev.id)" class="btn-reject">Hapus</button></div></td>
          </tr>
        </tbody>
      </table>
    </div>

  </div>
</template>

<script setup>
// Tambahkan onUnmounted untuk keperluan Chat Polling
import { ref, onMounted, onUnmounted } from 'vue';
import axios from 'axios';

const stats = ref(null);
const payments = ref([]);
const events = ref([]);
const isLoading = ref(true);

// State Grafik
const showChartModal = ref(false);
const monthlyData = ref([]);
const maxTickets = ref(0);
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Ags', 'Sep', 'Okt', 'Nov', 'Des'];

// ==============================
// FITUR BARU: INBOX CHAT ADMIN
// ==============================
const showAdminChatModal = ref(false);
const activeChatUser = ref(null);
const adminChatHistory = ref([]);
const adminChatMessage = ref('');
let adminPollingInterval = null;

const openChatModal = () => {
  showAdminChatModal.value = true;
  fetchUsers(); // Refresh daftar user agar muncul di sidebar
};

const closeChatModal = () => {
  showAdminChatModal.value = false;
  activeChatUser.value = null;
  adminChatHistory.value = [];
  if (adminPollingInterval) clearInterval(adminPollingInterval);
};

const selectUserToChat = (user) => {
  activeChatUser.value = user;
  fetchAdminMessages();
  
  if (adminPollingInterval) clearInterval(adminPollingInterval);
  adminPollingInterval = setInterval(fetchAdminMessages, 3000);
};

const fetchAdminMessages = async () => {
  if (!activeChatUser.value) return;
  const token = localStorage.getItem('auth_token');
  try {
    const res = await axios.get(`http://127.0.0.1:8000/api/messages/${activeChatUser.value.id}`, { 
        headers: { Authorization: `Bearer ${token}` } 
    });
    adminChatHistory.value = res.data.data;
    
    // Auto-scroll ke bawah saat chat dirender
    setTimeout(() => {
      const chatBox = document.getElementById('adminChatBox');
      if (chatBox) chatBox.scrollTop = chatBox.scrollHeight;
    }, 100);
  } catch (error) { console.error('Gagal ambil chat', error); }
};

const sendAdminMessage = async () => {
  if (!adminChatMessage.value || !activeChatUser.value) return;
  const token = localStorage.getItem('auth_token');
  const tempMsg = adminChatMessage.value;
  adminChatMessage.value = '';

  try {
    await axios.post('http://127.0.0.1:8000/api/messages', {
      receiver_id: activeChatUser.value.id,
      message: tempMsg
    }, { headers: { Authorization: `Bearer ${token}` } });
    
    fetchAdminMessages(); // Langsung tarik pesan terbaru
  } catch (error) {
    adminChatMessage.value = tempMsg;
    alert('Gagal mengirim pesan.');
  }
};
// ==============================

// ==============================
// MANAJEMEN USER
// ==============================
const showUserModal = ref(false);
const users = ref([]);
const showUserForm = ref(false);
const isUserEditing = ref(false);
const editingUserId = ref(null);
const userForm = ref({ name: '', email: '', password: '', role: 'user' });

const fetchUsers = async () => {
  const token = localStorage.getItem('auth_token');
  try {
    const res = await axios.get('http://127.0.0.1:8000/api/users', { headers: { Authorization: `Bearer ${token}` } });
    users.value = res.data.data;
  } catch (error) { console.error('Gagal mengambil data user', error); }
};

const openUserModal = () => {
  showUserModal.value = true;
  fetchUsers();
};

const closeUserModal = () => {
  showUserModal.value = false;
  showUserForm.value = false;
  resetUserForm();
};

const toggleUserForm = () => {
  showUserForm.value = !showUserForm.value;
  if (!showUserForm.value) resetUserForm();
};

const resetUserForm = () => {
  userForm.value = { name: '', email: '', password: '', role: 'user' };
  isUserEditing.value = false;
  editingUserId.value = null;
};

const submitUser = async () => {
  const token = localStorage.getItem('auth_token');
  try {
    if (isUserEditing.value) {
      await axios.put(`http://127.0.0.1:8000/api/users/${editingUserId.value}`, userForm.value, { headers: { Authorization: `Bearer ${token}` } });
      alert('User berhasil diupdate!');
    } else {
      await axios.post('http://127.0.0.1:8000/api/users', userForm.value, { headers: { Authorization: `Bearer ${token}` } });
      alert('User baru berhasil ditambahkan!');
    }
    resetUserForm();
    showUserForm.value = false;
    fetchUsers();
    fetchData(); 
  } catch (error) { alert('Gagal menyimpan user. Pastikan email belum terpakai.'); }
};

const editUser = (usr) => {
  isUserEditing.value = true;
  editingUserId.value = usr.id;
  userForm.value = { name: usr.name, email: usr.email, password: '', role: usr.role };
  showUserForm.value = true;
};

const deleteUser = async (id) => {
  if (!confirm('Yakin ingin menghapus user ini?')) return;
  const token = localStorage.getItem('auth_token');
  try {
    await axios.delete(`http://127.0.0.1:8000/api/users/${id}`, { headers: { Authorization: `Bearer ${token}` } });
    alert('User dihapus!');
    fetchUsers();
    fetchData(); 
  } catch (error) { alert('Gagal menghapus user.'); }
};

// ==============================
// CRUD EVENT & STATISTIK
// ==============================
const showForm = ref(false);
const isSubmitting = ref(false);
const isEditing = ref(false); 
const editingId = ref(null); 
const previewUrl = ref(null);
const selectedFile = ref(null);

const newEvent = ref({ name: '', category: '', location: '', event_date: '', ticket_price: 0, quota: 100, description: '' });

const onFileChange = (e) => {
  const file = e.target.files[0];
  if (!file) return;
  if (file.size > 2 * 1024 * 1024) { alert("Maksimal 2MB ya."); return; }
  selectedFile.value = file;
  previewUrl.value = URL.createObjectURL(file);
};

const toggleForm = () => { showForm.value = !showForm.value; if (!showForm.value) resetForm(); };
const resetForm = () => { newEvent.value = { name: '', category: '', location: '', event_date: '', ticket_price: 0, quota: 100, description: '' }; selectedFile.value = null; previewUrl.value = null; isEditing.value = false; editingId.value = null; showForm.value = false; };

const getBarHeight = (total) => { if (total === 0) return '5px'; return `${(total / maxTickets.value) * 100}%`; };

const fetchData = async () => {
  const token = localStorage.getItem('auth_token');
  try {
    const resStats = await axios.get('http://127.0.0.1:8000/api/admin/statistics', {headers: { Authorization: `Bearer ${token}` }});
    stats.value = resStats.data.data;
    monthlyData.value = stats.value.monthly_tickets || [0,0,0,0,0,0,0,0,0,0,0,0];
    maxTickets.value = Math.max(...monthlyData.value, 5); 
    
    const resPayments = await axios.get('http://127.0.0.1:8000/api/payments', {headers: { Authorization: `Bearer ${token}` }});
    payments.value = resPayments.data.data;

    const resEvents = await axios.get('http://127.0.0.1:8000/api/events');
    events.value = resEvents.data.data;

    // Tarik juga data user di awal agar modal chat langsung siap
    fetchUsers();
  } catch (error) { console.error(error); } finally { isLoading.value = false; }
};

const editEvent = (ev) => { isEditing.value = true; editingId.value = ev.id; newEvent.value = { ...ev }; previewUrl.value = ev.poster_url; selectedFile.value = null; showForm.value = true; window.scrollTo({ top: 0, behavior: 'smooth' }); };

const deleteEvent = async (id) => {
  if (!confirm('Yakin ingin menghapus event ini?')) return;
  const token = localStorage.getItem('auth_token');
  try { await axios.delete(`http://127.0.0.1:8000/api/events/${id}`, { headers: { Authorization: `Bearer ${token}` } }); alert('Event dihapus!'); fetchData(); } catch (error) { alert('Gagal.'); }
};

const handleSubmitEvent = async () => {
  if (isSubmitting.value) return;
  isSubmitting.value = true;
  const token = localStorage.getItem('auth_token');
  const formData = new FormData();
  
  formData.append('name', newEvent.value.name); formData.append('category', newEvent.value.category); formData.append('location', newEvent.value.location); formData.append('event_date', newEvent.value.event_date); formData.append('ticket_price', newEvent.value.ticket_price); formData.append('quota', newEvent.value.quota); formData.append('description', newEvent.value.description);
  if (selectedFile.value) { formData.append('poster', selectedFile.value); }

  try {
    let response;
    if (isEditing.value) {
      formData.append('_method', 'PUT');
      response = await axios.post(`http://127.0.0.1:8000/api/events/${editingId.value}`, formData, { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' } });
    } else {
      response = await axios.post('http://127.0.0.1:8000/api/events', formData, { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'multipart/form-data' } });
    }
    alert('Yeay! ' + response.data.message); resetForm(); fetchData(); 
  } catch (error) { alert('Oops, terjadi kesalahan.'); } finally { setTimeout(() => { isSubmitting.value = false; }, 1000); }
};

const updateStatus = async (id, status) => {
  if (!confirm(`Yakin ${status}?`)) return;
  const token = localStorage.getItem('auth_token');
  try { await axios.put(`http://127.0.0.1:8000/api/payments/${id}`, { status: status }, { headers: { Authorization: `Bearer ${token}` } }); alert('Diperbarui!'); fetchData(); } catch (error) { alert('Gagal.'); }
};

onMounted(() => { fetchData(); });

// Matikan interval saat admin keluar dari dashboard
onUnmounted(() => { if (adminPollingInterval) clearInterval(adminPollingInterval); });
</script>

<style scoped>
.admin-container { max-width: 1100px; margin: 0 auto; padding: 40px 20px; font-family: 'Nunito', sans-serif; }
.admin-header { text-align: center; margin-bottom: 40px; }
.admin-header h1 { color: #2d3436; font-size: 2.2rem; }

.stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 20px; margin-bottom: 30px; }
.stat-card { padding: 30px; border-radius: 20px; color: white; text-align: center; box-shadow: 0 10px 20px rgba(0,0,0,0.1); }
.stat-card.blue { background: linear-gradient(135deg, #0984e3, #74b9ff); }
.stat-card.orange { background: linear-gradient(135deg, #ff9f43, #ffcc8f); }
.stat-card.green { background: linear-gradient(135deg, #00b894, #55efc4); }
/* KOTAK BARU */
.stat-card.purple { background: linear-gradient(135deg, #6c5ce7, #a29bfe); } 
.stat-card .number { font-size: 3rem; font-weight: 900; margin: 0; }

.stat-card.clickable { cursor: pointer; transition: transform 0.3s, box-shadow 0.3s; }
.stat-card.clickable:hover { transform: translateY(-5px) scale(1.02); box-shadow: 0 15px 30px rgba(9, 132, 227, 0.4); }
.click-hint { font-size: 0.8rem; opacity: 0.8; margin-top: 10px; display: block; }

/* Modal CSS */
.modal-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0, 0, 0, 0.6); display: flex; align-items: center; justify-content: center; z-index: 1000; backdrop-filter: blur(5px); }
.modal-content { background: white; width: 90%; max-width: 800px; border-radius: 20px; padding: 30px; box-shadow: 0 20px 50px rgba(0,0,0,0.2); animation: slideUp 0.3s ease-out; max-height: 90vh; overflow-y: auto; }
.user-modal { max-width: 900px; }
@keyframes slideUp { from { transform: translateY(50px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
.modal-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; border-bottom: 2px dashed #dfe6e9; padding-bottom: 15px; }
.modal-header h2 { color: #0984e3; margin: 0; font-size: 1.5rem; }
.btn-close { background: none; border: none; font-size: 1.5rem; cursor: pointer; }

/* Modal User CSS */
.user-action-bar { margin-bottom: 20px; text-align: right; }
.user-form-box { background: #f8f9fa; padding: 20px; border-radius: 12px; margin-bottom: 20px; border: 1px solid #dfe6e9; }
.table-responsive { overflow-x: auto; }

/* Chart CSS */
.chart-container { display: flex; justify-content: space-between; align-items: flex-end; height: 300px; padding-top: 20px; border-left: 2px solid #dfe6e9; border-bottom: 2px solid #dfe6e9; }
.chart-bar-wrapper { display: flex; flex-direction: column; align-items: center; width: 100%; height: 100%; justify-content: flex-end; position: relative; }
.chart-bar { width: 60%; background: linear-gradient(180deg, #00b894 0%, #55efc4 100%); border-radius: 8px 8px 0 0; position: relative; transition: height 0.8s cubic-bezier(0.175, 0.885, 0.32, 1.275); cursor: pointer; }
.chart-bar:hover { background: linear-gradient(180deg, #0984e3 0%, #74b9ff 100%); }
.tooltip { position: absolute; top: -35px; left: 50%; transform: translateX(-50%); background: #2d3436; color: white; padding: 5px 10px; border-radius: 5px; font-size: 0.8rem; font-weight: bold; opacity: 0; pointer-events: none; transition: opacity 0.3s; white-space: nowrap; }
.chart-bar:hover .tooltip { opacity: 1; }
.month-label { margin-top: 10px; font-size: 0.85rem; font-weight: bold; color: #636e72; }

/* ============================== */
/* STYLING KHUSUS INBOX CHAT      */
/* ============================== */
.chat-modal-content { max-width: 1000px; padding: 20px; }
.admin-chat-layout { display: flex; height: 500px; border: 1px solid #dfe6e9; border-radius: 12px; overflow: hidden; background: #f8f9fa; }
.chat-sidebar { width: 30%; border-right: 1px solid #dfe6e9; overflow-y: auto; background: white; }
.user-contact { padding: 15px; border-bottom: 1px solid #f1f1f1; cursor: pointer; transition: background 0.2s; }
.user-contact:hover { background: #f8f9fa; }
.user-contact.active { background: #e8f8f5; border-left: 4px solid #00b894; }

.chat-main { width: 70%; display: flex; flex-direction: column; background: #fcfcfc; }
.empty-chat-main { display: flex; align-items: center; justify-content: center; height: 100%; color: #b2bec3; font-style: italic; }
.chat-active-area { display: flex; flex-direction: column; height: 100%; }
.chat-header-user { background: white; padding: 15px; border-bottom: 1px solid #dfe6e9; box-shadow: 0 2px 5px rgba(0,0,0,0.02); }

.chat-messages { flex: 1; padding: 20px; overflow-y: auto; display: flex; flex-direction: column; gap: 10px; }
.message { max-width: 75%; padding: 10px 15px; border-radius: 15px; font-size: 0.95rem; }
.message p { margin: 0; }
.message.from-admin { background: #00b894; color: white; align-self: flex-end; border-bottom-right-radius: 2px; }
.message.from-user { background: white; color: #2d3436; align-self: flex-start; border: 1px solid #dfe6e9; border-bottom-left-radius: 2px; }

.chat-input-area { display: flex; padding: 15px; background: white; border-top: 1px solid #dfe6e9; }
.chat-input-area input { flex: 1; padding: 12px; border: 1px solid #dfe6e9; border-radius: 25px; outline: none; }
.chat-input-area input:focus { border-color: #00b894; }
.btn-send { background: #00b894; color: white; border: none; padding: 0 20px; border-radius: 25px; margin-left: 10px; font-weight: bold; cursor: pointer; transition: background 0.3s; }
.btn-send:hover { background: #00a885; }
/* ============================== */

/* Standard Forms & Tables */
.action-bar { display: flex; justify-content: flex-end; margin-bottom: 25px; }
.btn-toggle-form { background: #ff6b6b; color: white; border: none; padding: 12px 25px; border-radius: 12px; font-weight: bold; cursor: pointer; }
.btn-toggle-form:hover { background: #ee5253; }
.form-section { background: white; padding: 30px; border-radius: 20px; box-shadow: 0 10px 30px rgba(0,0,0,0.05); margin-bottom: 40px; }
.form-section h2 { color: #0984e3; margin-top: 0; margin-bottom: 20px; }
.form-body-with-image { display: grid; grid-template-columns: 250px 1fr; gap: 30px; }
@media (max-width: 768px) { .form-body-with-image { grid-template-columns: 1fr; } }
.image-upload-section label { font-weight: bold; margin-bottom: 8px; display: block; color: #2d3436; }
.image-preview { width: 100%; height: 250px; border: 3px dashed #dfe6e9; border-radius: 15px; display: flex; align-items: center; justify-content: center; cursor: pointer; overflow: hidden; transition: border-color 0.3s; background: #f8f9fa; }
.image-preview:hover { border-color: #0984e3; }
.img-fluid { max-width: 100%; max-height: 100%; object-fit: cover; }
.placeholder-text { text-align: center; color: #b2bec3; font-weight: bold; display: flex; flex-direction: column; }
.info-text { font-weight: normal; font-size: 0.8rem; margin-top: 5px; }
.form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; }
.input-group { display: flex; flex-direction: column; }
.input-group.full-width { grid-column: 1 / -1; }
.input-group label { font-weight: bold; margin-bottom: 8px; color: #2d3436; font-size: 0.9rem; }
.input-group input, .input-group select, .input-group textarea { padding: 10px; border: 2px solid #dfe6e9; border-radius: 10px; font-family: inherit; }
.input-group input:focus, .input-group textarea:focus { border-color: #0984e3; outline: none; }
.btn-submit-event { width: 100%; background: #0984e3; color: white; border: none; padding: 14px; border-radius: 12px; font-size: 1.1rem; font-weight: bold; cursor: pointer; transition: background 0.3s; margin-top: 15px; }
.btn-submit-event:hover { background: #74b9ff; }
.btn-submit-event:disabled { background: #b2bec3; cursor: not-allowed; }
.table-section h2 { margin-bottom: 20px; color: #2d3436; }
.data-table { width: 100%; background: white; border-collapse: collapse; border-radius: 15px; overflow: hidden; box-shadow: 0 10px 20px rgba(0,0,0,0.05); }
.data-table th, .data-table td { padding: 15px; text-align: left; border-bottom: 1px solid #f1f1f1; vertical-align: middle; }
.data-table th { background: #f8f9fa; color: #636e72; }
.tiny-poster { width: 50px; height: 50px; object-fit: cover; border-radius: 8px; }
.badge { padding: 5px 12px; border-radius: 15px; font-size: 0.8rem; font-weight: bold; }
.badge.pending { background: #ffeaa7; color: #d63031; }
.badge.paid { background: #55efc4; color: #00b894; }
.badge.rejected { background: #fab1a0; color: #d63031; }
.badge.admin { background: #a29bfe; color: #6c5ce7; }
.badge.user { background: #ffeaa7; color: #fdcb6e; }
.link-proof { color: #0984e3; text-decoration: none; font-weight: bold; }
.action-btns { display: flex; gap: 8px; }
.btn-confirm { background: #00b894; color: white; border: none; padding: 6px 12px; border-radius: 6px; cursor: pointer; font-weight: bold; }
.btn-reject { background: #d63031; color: white; border: none; padding: 6px 12px; border-radius: 6px; cursor: pointer; font-weight: bold; }
.btn-edit { background: #f39c12; color: white; border: none; padding: 6px 12px; border-radius: 6px; cursor: pointer; font-weight: bold; }
.btn-edit:hover { background: #e67e22; }
.text-done { color: #b2bec3; font-style: italic; }
.loading { text-align: center; font-weight: bold; color: #0984e3; margin-top: 20px; }
</style>