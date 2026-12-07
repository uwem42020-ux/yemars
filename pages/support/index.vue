<template>
  <div class="support-page">
    <!-- Hero -->
    <section class="support-hero">
      <div class="container">
        <div class="hero-content">
          <span class="hero-badge">
            <i class="fa-solid fa-headset"></i> Support Center
          </span>
          <h1>Open a Support Ticket</h1>
          <p>
            Tell us what you need help with. We'll respond within 24 hours.
            You'll receive a ticket number and can track the conversation from your email.
          </p>
        </div>
      </div>
    </section>

    <!-- Form Section -->
    <section class="support-form-section">
      <div class="container">
        <div class="form-wrapper">
          <!-- Success State -->
          <div v-if="success" class="success-card">
            <div class="success-icon">
              <i class="fa-solid fa-circle-check"></i>
            </div>
            <h2>Ticket Created</h2>
            <p>
              Your ticket number is:
              <strong class="ticket-number">{{ ticketNumber }}</strong>
            </p>
            <p>
              We've sent a confirmation email to <strong>{{ submittedEmail }}</strong>.
              Please check your inbox — you'll need the link in that email to view and reply to your ticket.
            </p>
            <div class="success-actions">
              <NuxtLink to="/" class="btn-secondary">Back to Home</NuxtLink>
              <button @click="resetForm" class="btn-primary">Open Another Ticket</button>
            </div>
          </div>

          <!-- Form -->
          <form v-else @submit.prevent="submitTicket" class="ticket-form">
            <h2>Submit Your Request</h2>
            <p class="form-subtitle">All fields marked <span class="required">*</span> are required</p>

            <div class="form-row">
              <div class="form-group">
                <label for="name">Full Name <span class="required">*</span></label>
                <input
                  id="name"
                  v-model="form.name"
                  type="text"
                  placeholder="John Doe"
                  required
                  :disabled="submitting"
                >
              </div>

              <div class="form-group">
                <label for="email">Email Address <span class="required">*</span></label>
                <input
                  id="email"
                  v-model="form.email"
                  type="email"
                  placeholder="john@example.com"
                  required
                  :disabled="submitting"
                >
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label for="subject">Subject <span class="required">*</span></label>
                <input
                  id="subject"
                  v-model="form.subject"
                  type="text"
                  placeholder="Brief summary of your issue"
                  required
                  :disabled="submitting"
                >
              </div>

              <div class="form-group">
                <label for="priority">Priority</label>
                <select
                  id="priority"
                  v-model="form.priority"
                  :disabled="submitting"
                >
                  <option value="low">Low</option>
                  <option value="normal" selected>Normal</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
            </div>

            <div class="form-group">
              <label for="message">Message <span class="required">*</span></label>
              <textarea
                id="message"
                v-model="form.message"
                rows="6"
                placeholder="Describe your issue or request in detail..."
                required
                :disabled="submitting"
              ></textarea>
            </div>

            <div v-if="error" class="error-box">
              <i class="fa-solid fa-exclamation-circle"></i>
              {{ error }}
            </div>

            <button type="submit" class="submit-btn" :disabled="submitting">
              <span v-if="!submitting">
                <i class="fa-solid fa-paper-plane"></i> Submit Ticket
              </span>
              <span v-else>
                <i class="fa-solid fa-spinner fa-spin"></i> Creating ticket...
              </span>
            </button>
          </form>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'

useSeoMeta({
  title: 'Support Center — Open a Ticket | Yemars Technology',
  description: 'Need help? Open a support ticket with Yemars Technology. We respond within 24 hours.',
  ogTitle: 'Support Center | Yemars Technology',
  ogDescription: 'Open a support ticket and track it from your email.',
  ogUrl: 'https://yemars.ng/support'
})

const form = reactive({
  name: '',
  email: '',
  subject: '',
  message: '',
  priority: 'normal'
})

const submitting = ref(false)
const success = ref(false)
const error = ref('')
const ticketNumber = ref('')
const submittedEmail = ref('')

const submitTicket = async () => {
  if (!form.name || !form.email || !form.subject || !form.message) {
    error.value = 'Please fill in all required fields.'
    return
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(form.email)) {
    error.value = 'Please enter a valid email address.'
    return
  }

  submitting.value = true
  error.value = ''

  try {
    const response = await $fetch('/api/tickets/create', {
      method: 'POST',
      body: {
        name: form.name,
        email: form.email,
        subject: form.subject,
        message: form.message,
        priority: form.priority
      }
    })

    if (response.success) {
      ticketNumber.value = response.ticketNumber
      submittedEmail.value = form.email
      success.value = true
    } else {
      error.value = response.message || 'Failed to create ticket. Please try again.'
    }
  } catch (err) {
    console.error('Ticket creation error:', err)
    error.value = err?.data?.statusMessage || 'Failed to create ticket. Please try again.'
  } finally {
    submitting.value = false
  }
}

const resetForm = () => {
  form.name = ''
  form.email = ''
  form.subject = ''
  form.message = ''
  form.priority = 'normal'
  success.value = false
  error.value = ''
  ticketNumber.value = ''
  submittedEmail.value = ''
}
</script>

<style scoped>
.support-page {
  background: #f8f9ff;
  min-height: 100vh;
}

/* Hero */
.support-hero {
  background: linear-gradient(135deg, #0A1F44 0%, #0055FF 50%, #6A0DAD 100%);
  color: white;
  padding: 140px 0 80px;
  text-align: center;
  position: relative;
  overflow: hidden;
}

.support-hero::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: radial-gradient(circle at 30% 50%, rgba(255,255,255,0.1) 0%, transparent 50%);
}

.hero-content {
  position: relative;
  z-index: 2;
  max-width: 700px;
  margin: 0 auto;
}

.hero-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: rgba(255,255,255,0.15);
  backdrop-filter: blur(10px);
  padding: 8px 20px;
  border-radius: 30px;
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 20px;
  border: 1px solid rgba(255,255,255,0.25);
}

.hero-badge i {
  color: #FFD700;
}

.support-hero h1 {
  font-size: 46px;
  font-weight: 800;
  margin-bottom: 15px;
  line-height: 1.2;
}

.support-hero p {
  font-size: 17px;
  color: rgba(255,255,255,0.9);
  line-height: 1.7;
}

/* Form section */
.support-form-section {
  padding: 60px 0 80px;
}

.form-wrapper {
  max-width: 800px;
  margin: 0 auto;
}

.ticket-form {
  background: white;
  border-radius: 20px;
  padding: 50px;
  box-shadow: 0 20px 40px rgba(0,0,0,0.05);
}

.ticket-form h2 {
  color: #0A1F44;
  font-size: 26px;
  margin-bottom: 8px;
}

.form-subtitle {
  color: #888;
  font-size: 14px;
  margin-bottom: 30px;
}

.required {
  color: #e53e3e;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-bottom: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
  margin-bottom: 20px;
}

.form-row .form-group {
  margin-bottom: 0;
}

.form-group label {
  color: #0A1F44;
  font-weight: 600;
  font-size: 14px;
  margin-bottom: 8px;
}

.form-group input,
.form-group select,
.form-group textarea {
  padding: 14px 16px;
  border: 2px solid #e2e8f0;
  border-radius: 10px;
  font-size: 15px;
  font-family: inherit;
  transition: all 0.2s ease;
  background: white;
}

.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #0055FF;
  box-shadow: 0 0 0 3px rgba(0,85,255,0.1);
}

.form-group textarea {
  resize: vertical;
  min-height: 140px;
}

.form-group input:disabled,
.form-group select:disabled,
.form-group textarea:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.error-box {
  background: #fff5f5;
  border-left: 4px solid #e53e3e;
  padding: 14px 18px;
  border-radius: 8px;
  color: #c53030;
  font-size: 14px;
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  gap: 10px;
}

.error-box i {
  font-size: 18px;
}

.submit-btn {
  width: 100%;
  padding: 16px;
  background: linear-gradient(45deg, #0055FF, #6A0DAD);
  color: white;
  border: none;
  border-radius: 10px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.submit-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 10px 25px rgba(0,85,255,0.3);
}

.submit-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* Success state */
.success-card {
  background: white;
  border-radius: 20px;
  padding: 60px 40px;
  box-shadow: 0 20px 40px rgba(0,0,0,0.05);
  text-align: center;
}

.success-icon {
  font-size: 70px;
  color: #10b981;
  margin-bottom: 20px;
}

.success-card h2 {
  color: #0A1F44;
  font-size: 28px;
  margin-bottom: 15px;
}

.success-card p {
  color: #666;
  font-size: 15px;
  line-height: 1.7;
  margin-bottom: 15px;
  max-width: 500px;
  margin-left: auto;
  margin-right: auto;
}

.ticket-number {
  color: #0055FF;
  font-size: 20px;
  display: inline-block;
  padding: 4px 14px;
  background: rgba(0,85,255,0.1);
  border-radius: 6px;
  margin-top: 6px;
}

.success-actions {
  display: flex;
  gap: 12px;
  justify-content: center;
  margin-top: 30px;
  flex-wrap: wrap;
}

.btn-primary,
.btn-secondary {
  padding: 12px 26px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  text-decoration: none;
  display: inline-block;
  transition: all 0.3s ease;
  border: none;
}

.btn-primary {
  background: linear-gradient(45deg, #0055FF, #6A0DAD);
  color: white;
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(0,85,255,0.3);
}

.btn-secondary {
  background: transparent;
  color: #0055FF;
  border: 2px solid #0055FF;
}

.btn-secondary:hover {
  background: #0055FF;
  color: white;
}

/* Responsive */
@media (max-width: 767px) {
  .support-hero {
    padding: 120px 0 60px;
  }

  .support-hero h1 {
    font-size: 32px;
  }

  .support-hero p {
    font-size: 15px;
  }

  .ticket-form {
    padding: 30px 20px;
  }

  .form-row {
    grid-template-columns: 1fr;
    gap: 0;
  }

  .form-row .form-group {
    margin-bottom: 20px;
  }

  .success-card {
    padding: 40px 25px;
  }

  .success-card h2 {
    font-size: 24px;
  }

  .success-icon {
    font-size: 55px;
  }
}
</style>