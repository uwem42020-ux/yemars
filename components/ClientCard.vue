<template>
  <article class="client-card">
    <div class="client-card-header">
      <div class="client-card-logo">
        <img :src="`/clients/${client.file}`" :alt="client.alt" loading="lazy" />
      </div>
      <div class="client-card-meta">
        <h3>{{ client.name }}</h3>
        <span class="industry">{{ client.industry }}</span>
      </div>
    </div>

    <p class="summary">{{ client.summary }}</p>

    <dl class="client-card-facts">
      <div>
        <dt>Service</dt>
        <dd>{{ client.service }}</dd>
      </div>
      <div>
        <dt>Stack</dt>
        <dd>{{ client.stack }}</dd>
      </div>
      <div>
        <dt>Year</dt>
        <dd>{{ client.year }}</dd>
      </div>
    </dl>

    <a :href="client.url" target="_blank" rel="noopener nofollow" class="visit-link">
      Visit site <i class="fa-solid fa-arrow-up-right-from-square"></i>
    </a>
  </article>
</template>

<script setup lang="ts">
defineProps<{
  client: {
    name: string
    slug: string
    file: string
    url: string
    alt: string
    industry: string
    service: string
    stack: string
    summary: string
    year: number
    outcome?: string
  }
}>()
</script>

<style scoped>
.client-card {
  background: #fff;
  border-radius: 16px;
  padding: 28px;
  border: 1px solid #e5e7eb;
  display: flex;
  flex-direction: column;
  height: 100%;
  transition: transform 200ms ease, box-shadow 200ms ease, border-color 200ms ease;
}
.client-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 32px rgba(10, 31, 68, 0.08);
  border-color: #0055ff;
}

.client-card-header {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 20px;
}

.client-card-logo {
  width: 88px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  background: #f8f9ff;
  border-radius: 8px;
  padding: 6px;
}
.client-card-logo img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}

.client-card-meta h3 {
  font-size: 18px;
  font-weight: 700;
  color: #0a1f44;
  margin: 0 0 4px;
  line-height: 1.3;
}

.industry {
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #0055ff;
}

.summary {
  color: #4a5568;
  font-size: 15px;
  line-height: 1.6;
  margin: 0 0 20px;
  flex-grow: 1;
}

.client-card-facts {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  padding: 16px 0;
  border-top: 1px solid #e5e7eb;
  border-bottom: 1px solid #e5e7eb;
  margin: 0 0 20px;
}
.client-card-facts div {
  margin: 0;
}
.client-card-facts dt {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #9ca3af;
  margin-bottom: 2px;
}
.client-card-facts dd {
  font-size: 13px;
  color: #0a1f44;
  font-weight: 500;
  margin: 0;
}

.visit-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: #0055ff;
  font-weight: 600;
  font-size: 14px;
  text-decoration: none;
  transition: gap 200ms ease;
}
.visit-link:hover {
  gap: 10px;
}
.visit-link i {
  font-size: 12px;
}
</style>
