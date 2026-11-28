<template>
  <div class="admin-dashboard">
    <div class="container">
      <div class="dashboard-header">
        <div>
          <h1>Admin Dashboard</h1>
          <p class="admin-info">Logged in as: {{ userEmail }}</p>
        </div>
        <button @click="logout" class="logout-btn">
          <i class="fa-solid fa-sign-out-alt"></i> Logout
        </button>
      </div>

      <div class="dashboard-grid">
        <!-- Tickets -->
        <NuxtLink to="/admin/tickets" class="dashboard-card">
          <div class="card-icon tickets-icon">
            <i class="fa-solid fa-ticket"></i>
          </div>
          <div class="card-body">
            <h2>Support Tickets</h2>
            <p>View and reply to customer tickets</p>
          </div>
          <i class="fa-solid fa-arrow-right card-arrow"></i>
        </NuxtLink>

        <!-- Send Proposal (kept for now, will remove later) -->
        <NuxtLink to="/admin/send-proposal" class="dashboard-card">
          <div class="card-icon proposal-icon">
            <i class="fa-solid fa-file-pdf"></i>
          </div>
          <div class="card-body">
            <h2>Send Proposal</h2>
            <p>Send a PDF proposal to a client</p>
          </div>
          <i class="fa-solid fa-arrow-right card-arrow"></i>
        </NuxtLink>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const supabase = useSupabaseClient()
const userEmail = ref('')

onMounted(async () => {
  const { data: { session } } = await supabase.auth.getSession()
  userEmail.value = session?.user?.email || ''
})

const logout = async () => {
  await supabase.auth.signOut()
  router.push('/admin/login')
}
</script>

<style scoped>
.admin-dashboard {
  min-height: 100vh;
  padding: 150px 20px 60px;
  background: linear-gradient(135deg, #f8f9ff, #f8f0ff);
}

.container {
  max-width: 900px;
  margin: 0 auto;
}

.dashboard-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 40px;
  flex-wrap: wrap;
  gap: 20px;
}

.dashboard-header h1 {
  color: #0A1F44;
  font-size: 32px;
  margin: 0 0 5px;
}

.admin-info {
  color: #888;
  font-size: 14px;
  margin: 0;
}

.logout-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 12px 24px;
  background: #dc3545;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.logout-btn:hover {
  background: #c82333;
  transform: translateY(-2px);
}

.dashboard-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
}

.dashboard-card {
  display: flex;
  align-items: center;
  gap: 20px;
  background: white;
  padding: 30px;
  border-radius: 16px;
  text-decoration: none;
  box-shadow: 0 10px 30px rgba(0,0,0,0.05);
  border: 2px solid transparent;
  transition: all 0.3s ease;
}

.dashboard-card:hover {
  transform: translateY(-4px);
  border-color: #0055FF;
  box-shadow: 0 20px 40px rgba(0,85,255,0.1);
}

.card-icon {
  width: 60px;
  height: 60px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 26px;
  color: white;
  flex-shrink: 0;
}

.tickets-icon {
  background: linear-gradient(135deg, #0055FF, #6A0DAD);
}

.proposal-icon {
  background: linear-gradient(135deg, #10b981, #059669);
}

.card-body {
  flex: 1;
  min-width: 0;
}

.card-body h2 {
  color: #0A1F44;
  font-size: 18px;
  margin: 0 0 6px;
}

.card-body p {
  color: #666;
  font-size: 14px;
  margin: 0;
}

.card-arrow {
  color: #0055FF;
  font-size: 18px;
  transition: transform 0.3s ease;
}

.dashboard-card:hover .card-arrow {
  transform: translateX(5px);
}

@media (max-width: 767px) {
  .admin-dashboard {
    padding: 120px 15px 40px;
  }

  .dashboard-header h1 {
    font-size: 24px;
  }

  .dashboard-grid {
    grid-template-columns: 1fr;
  }

  .dashboard-card {
    padding: 20px;
  }

  .card-icon {
    width: 50px;
    height: 50px;
    font-size: 22px;
  }
}
</style>