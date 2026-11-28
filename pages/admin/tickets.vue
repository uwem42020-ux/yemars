<template>
  <div class="admin-tickets">
    <div class="container">
      <div class="page-header">
        <div>
          <NuxtLink to="/admin" class="back-link">
            <i class="fa-solid fa-arrow-left"></i> Back to Dashboard
          </NuxtLink>
          <h1>Support Tickets</h1>
          <p class="subtitle">{{ tickets.length }} total tickets</p>
        </div>
        <div class="header-actions">
          <select v-model="statusFilter" class="filter-select">
            <option value="all">All Statuses</option>
            <option value="open">Open</option>
            <option value="pending">Pending</option>
            <option value="resolved">Resolved</option>
            <option value="closed">Closed</option>
          </select>
          <button @click="loadTickets" :disabled="loading" class="refresh-btn">
            <i class="fa-solid fa-refresh" :class="{ spinning: loading }"></i> Refresh
          </button>
        </div>
      </div>

      <div v-if="loading" class="loading-state">
        <i class="fa-solid fa-spinner fa-spin"></i> Loading tickets...
      </div>

      <div v-else-if="error" class="error-state">
        <i class="fa-solid fa-exclamation-circle"></i>
        <p>{{ error }}</p>
        <button @click="loadTickets" class="retry-btn">Try Again</button>
      </div>

      <div v-else-if="filteredTickets.length === 0" class="empty-state">
        <i class="fa-solid fa-inbox"></i>
        <h3>No tickets found</h3>
        <p>{{ statusFilter === 'all' ? 'No tickets have been created yet.' : 'No tickets match this filter.' }}</p>
      </div>

      <div v-else class="tickets-table-wrapper">
        <table class="tickets-table">
          <thead>
            <tr>
              <th>Ticket</th>
              <th>Subject</th>
              <th>Customer</th>
              <th>Priority</th>
              <th>Status</th>
              <th>Created</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="ticket in filteredTickets" :key="ticket.id">
              <td class="ticket-number">{{ ticket.ticket_number }}</td>
              <td class="ticket-subject">{{ ticket.subject }}</td>
              <td>
                <div class="customer-cell">
                  <strong>{{ ticket.customer_name }}</strong>
                  <small>{{ ticket.customer_email }}</small>
                </div>
              </td>
              <td>
                <span class="priority-badge" :class="`priority-${ticket.priority}`">
                  {{ ticket.priority }}
                </span>
              </td>
              <td>
                <span class="status-badge" :class="`status-${ticket.status}`">
                  {{ ticket.status }}
                </span>
              </td>
              <td class="date-cell">{{ formatDate(ticket.created_at) }}</td>
              <td>
                <NuxtLink :to="`/admin/tickets/${ticket.ticket_number}`" class="view-btn">
                  View <i class="fa-solid fa-arrow-right"></i>
                </NuxtLink>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'

const supabase = useSupabaseClient()

const tickets = ref([])
const loading = ref(false)
const error = ref('')
const statusFilter = ref('all')

const filteredTickets = computed(() => {
  if (statusFilter.value === 'all') return tickets.value
  return tickets.value.filter(t => t.status === statusFilter.value)
})

const loadTickets = async () => {
  loading.value = true
  error.value = ''

  try {
    const { data, error: fetchError } = await supabase
      .from('tickets')
      .select('*')
      .order('created_at', { ascending: false })

    if (fetchError) {
      error.value = fetchError.message
      return
    }

    tickets.value = data || []
  } catch (err) {
    console.error('Load tickets error:', err)
    error.value = 'Failed to load tickets. Please try again.'
  } finally {
    loading.value = false
  }
}

const formatDate = (dateStr) => {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  return d.toLocaleDateString('en-NG', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

onMounted(() => {
  loadTickets()
})
</script>

<style scoped>
.admin-tickets {
  min-height: 100vh;
  padding: 150px 20px 60px;
  background: #f8f9ff;
}

.container {
  max-width: 1200px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  margin-bottom: 30px;
  flex-wrap: wrap;
  gap: 20px;
}

.back-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: #0055FF;
  text-decoration: none;
  font-size: 14px;
  font-weight: 500;
  margin-bottom: 10px;
}

.back-link:hover {
  text-decoration: underline;
}

.page-header h1 {
  color: #0A1F44;
  font-size: 32px;
  margin: 0 0 5px;
}

.subtitle {
  color: #888;
  font-size: 14px;
  margin: 0;
}

.header-actions {
  display: flex;
  gap: 10px;
  align-items: center;
}

.filter-select {
  padding: 10px 14px;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  font-size: 14px;
  background: white;
  cursor: pointer;
  font-family: inherit;
}

.filter-select:focus {
  outline: none;
  border-color: #0055FF;
}

.refresh-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  background: #0055FF;
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.refresh-btn:hover:not(:disabled) {
  background: #0044cc;
  transform: translateY(-2px);
}

.refresh-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.spinning {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.loading-state,
.error-state,
.empty-state {
  text-align: center;
  padding: 60px 20px;
  background: white;
  border-radius: 16px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.05);
}

.loading-state {
  color: #0055FF;
  font-size: 16px;
}

.loading-state i {
  font-size: 24px;
  margin-right: 8px;
}

.error-state {
  color: #c53030;
}

.error-state i {
  font-size: 40px;
  margin-bottom: 15px;
}

.error-state p {
  margin: 0 0 20px;
  font-size: 15px;
}

.retry-btn {
  padding: 10px 24px;
  background: #0055FF;
  color: white;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
}

.empty-state {
  color: #888;
}

.empty-state i {
  font-size: 50px;
  margin-bottom: 15px;
  opacity: 0.5;
}

.empty-state h3 {
  color: #0A1F44;
  margin: 0 0 8px;
  font-size: 18px;
}

.empty-state p {
  margin: 0;
  font-size: 14px;
}

.tickets-table-wrapper {
  background: white;
  border-radius: 16px;
  box-shadow: 0 10px 30px rgba(0,0,0,0.05);
  overflow: hidden;
}

.tickets-table {
  width: 100%;
  border-collapse: collapse;
}

.tickets-table thead {
  background: #f8f9ff;
}

.tickets-table th {
  text-align: left;
  padding: 16px 20px;
  font-size: 12px;
  font-weight: 700;
  color: #666;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  border-bottom: 2px solid #e0e0e0;
}

.tickets-table td {
  padding: 16px 20px;
  font-size: 14px;
  border-bottom: 1px solid #f0f0f0;
  vertical-align: middle;
}

.tickets-table tbody tr:hover {
  background: #fafbff;
}

.ticket-number {
  font-family: 'Courier New', monospace;
  font-weight: 600;
  color: #0055FF;
  font-size: 13px;
}

.ticket-subject {
  font-weight: 500;
  color: #0A1F44;
  max-width: 250px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.customer-cell {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.customer-cell strong {
  color: #0A1F44;
  font-size: 14px;
}

.customer-cell small {
  color: #888;
  font-size: 12px;
}

.priority-badge,
.status-badge {
  display: inline-block;
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.3px;
}

.priority-low { background: #e2e8f0; color: #4a5568; }
.priority-normal { background: #dbeafe; color: #1e40af; }
.priority-high { background: #fed7aa; color: #9a3412; }
.priority-urgent { background: #fecaca; color: #991b1b; }

.status-open { background: #d1fae5; color: #065f46; }
.status-pending { background: #fef3c7; color: #92400e; }
.status-resolved { background: #dbeafe; color: #1e40af; }
.status-closed { background: #e2e8f0; color: #4a5568; }

.date-cell {
  color: #666;
  font-size: 13px;
  white-space: nowrap;
}

.view-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: #0055FF;
  text-decoration: none;
  font-weight: 600;
  font-size: 13px;
  padding: 6px 14px;
  border-radius: 6px;
  transition: all 0.3s ease;
}

.view-btn:hover {
  background: #0055FF;
  color: white;
}

@media (max-width: 991px) {
  .tickets-table th:nth-child(4),
  .tickets-table td:nth-child(4),
  .tickets-table th:nth-child(6),
  .tickets-table td:nth-child(6) {
    display: none;
  }
}

@media (max-width: 767px) {
  .admin-tickets {
    padding: 120px 15px 40px;
  }

  .page-header h1 {
    font-size: 24px;
  }

  .page-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .header-actions {
    width: 100%;
  }

  .filter-select,
  .refresh-btn {
    flex: 1;
  }

  .tickets-table th:nth-child(3),
  .tickets-table td:nth-child(3) {
    display: none;
  }

  .tickets-table th,
  .tickets-table td {
    padding: 12px 10px;
    font-size: 13px;
  }
}
</style>