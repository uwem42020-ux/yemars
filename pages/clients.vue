<template>
  <div class="clients-page">
    <section class="clients-hero">
      <div class="container">
        <span class="eyebrow">Our Work</span>
        <h1>Websites and platforms we've built for Nigerian businesses</h1>
        <p class="lead">
          A selection of clients we've engineered for — from e-commerce storefronts
          to corporate platforms. Every project below was designed, built and shipped
          by Yemars Technology.
        </p>
        <div class="hero-stats" v-if="clients.length">
          <div><strong>{{ clients.length }}</strong><span>Clients shipped</span></div>
          <div><strong>{{ industries.length }}</strong><span>Industries</span></div>
          <div><strong>2024</strong><span>Latest launch</span></div>
        </div>
      </div>
    </section>

    <section class="clients-grid-section">
      <div class="container">
        <div v-if="loading" class="loading-state">Loading clients…</div>
        <div v-else-if="clients.length" class="clients-grid">
          <ClientCard
            v-for="client in clients"
            :key="client.slug"
            :client="client"
          />
        </div>
        <div v-else class="empty-state">No clients listed yet.</div>

        <div class="clients-cta">
          <h2>Want to be on this page?</h2>
          <p>Tell us about your project and we'll get back to you within 24 hours.</p>
          <NuxtLink to="/#domain-section" class="cta-btn">
            Start Your Project <i class="fa-solid fa-arrow-right"></i>
          </NuxtLink>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
const clients = ref<any[]>([])
const loading = ref(true)

const industries = computed(() => {
  const set = new Set(clients.value.map(c => c.industry).filter(Boolean))
  return Array.from(set)
})

useSeoMeta({
  title: 'Our Clients — Websites Built by Yemars Technology Nigeria',
  description: 'Selected clients we have built websites and platforms for across Nigeria — e-commerce, real estate, logistics, media and entertainment.',
  ogTitle: 'Our Clients — Yemars Technology',
  ogDescription: 'Nigerian businesses we have engineered for. E-commerce, real estate, logistics, media and more.',
  ogImage: 'https://yemars.ng/og-image.png',
  ogUrl: 'https://yemars.ng/clients',
  twitterCard: 'summary_large_image',
  keywords: 'Yemars Technology clients, websites built by Yemars, Nigerian web development portfolio, web design clients Nigeria'
})

onMounted(async () => {
  try {
    const res = await fetch('/clients/clients.json')
    clients.value = await res.json()
  } catch (e) {
    console.error('Failed to load clients', e)
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.clients-page {
  background: #ffffff;
}

.clients-hero {
  padding: 160px 0 80px;
  background: linear-gradient(135deg, #0a1f44 0%, #0055ff 60%, #6a0dad 100%);
  color: #fff;
  text-align: center;
}
.clients-hero .eyebrow {
  display: inline-block;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.15em;
  text-transform: uppercase;
  color: #ffd700;
  margin-bottom: 18px;
}
.clients-hero h1 {
  font-size: 44px;
  font-weight: 800;
  line-height: 1.2;
  max-width: 880px;
  margin: 0 auto 20px;
}
.clients-hero .lead {
  font-size: 17px;
  line-height: 1.7;
  color: rgba(255, 255, 255, 0.85);
  max-width: 720px;
  margin: 0 auto 40px;
}
.hero-stats {
  display: flex;
  justify-content: center;
  gap: 60px;
  flex-wrap: wrap;
}
.hero-stats div {
  text-align: center;
}
.hero-stats strong {
  display: block;
  font-size: 36px;
  font-weight: 800;
  color: #fff;
  line-height: 1;
  margin-bottom: 6px;
}
.hero-stats span {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.7);
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

.clients-grid-section {
  padding: 80px 0;
  background: #f8f9ff;
}

.clients-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
  gap: 24px;
  margin-bottom: 80px;
}

.loading-state,
.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: #6b7280;
  font-size: 16px;
}

.clients-cta {
  background: #fff;
  border-radius: 20px;
  padding: 60px 40px;
  text-align: center;
  box-shadow: 0 20px 50px rgba(10, 31, 68, 0.06);
}
.clients-cta h2 {
  font-size: 28px;
  font-weight: 700;
  color: #0a1f44;
  margin: 0 0 12px;
}
.clients-cta p {
  color: #4a5568;
  margin: 0 0 28px;
}
.cta-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: linear-gradient(45deg, #0055ff, #6a0dad);
  color: #fff;
  padding: 15px 35px;
  border-radius: 8px;
  text-decoration: none;
  font-weight: 600;
  transition: transform 200ms ease, box-shadow 200ms ease;
}
.cta-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 25px rgba(0, 85, 255, 0.3);
}

@media (max-width: 767px) {
  .clients-hero {
    padding: 130px 0 60px;
  }
  .clients-hero h1 {
    font-size: 30px;
  }
  .clients-hero .lead {
    font-size: 15px;
  }
  .hero-stats {
    gap: 36px;
  }
  .hero-stats strong {
    font-size: 28px;
  }
  .clients-grid-section {
    padding: 50px 0;
  }
  .clients-grid {
    grid-template-columns: 1fr;
    gap: 20px;
    margin-bottom: 50px;
  }
  .clients-cta {
    padding: 40px 24px;
  }
  .clients-cta h2 {
    font-size: 22px;
  }
}
</style>
