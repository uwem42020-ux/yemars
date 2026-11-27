<template>
  <section v-if="clients.length" class="client-marquee" aria-label="Selected clients">
    <div class="marquee-heading">
      <p>Trusted by teams who ship</p>
    </div>

    <div class="marquee-row" data-direction="left">
      <div class="marquee-track">
        <a
          v-for="(client, i) in doubled"
          :key="`top-${i}`"
          :href="client.url"
          :aria-label="`${client.name} — visit ${client.url}`"
          target="_blank"
          rel="noopener nofollow"
          class="marquee-item"
        >
          <img :src="`/clients/${client.file}`" :alt="client.alt" loading="lazy" />
        </a>
      </div>
    </div>

    <div class="marquee-row" data-direction="right">
      <div class="marquee-track">
        <a
          v-for="(client, i) in doubled"
          :key="`bot-${i}`"
          :href="client.url"
          :aria-label="`${client.name} — visit ${client.url}`"
          target="_blank"
          rel="noopener nofollow"
          class="marquee-item"
        >
          <img :src="`/clients/${client.file}`" :alt="client.alt" loading="lazy" />
        </a>
      </div>
    </div>

    <div class="marquee-footer">
      <NuxtLink to="/clients" class="marquee-link">
        See all clients <i class="fa-solid fa-arrow-right"></i>
      </NuxtLink>
    </div>
  </section>
</template>

<script setup lang="ts">
const clients = ref<any[]>([])
const doubled = computed(() => [...clients.value, ...clients.value])

onMounted(async () => {
  try {
    const res = await fetch('/clients/clients.json')
    clients.value = await res.json()
  } catch (e) {
    console.error('Marquee: failed to load clients.json', e)
  }
})
</script>

<style scoped>
.client-marquee {
  --logo-height: 36px;
  --gap: 3.5rem;
  --speed: 45s;
  padding: 3rem 0 0.5rem 0;
  overflow: hidden;
  position: relative;
  background: #ffffff;
}

.client-marquee::before,
.client-marquee::after {
  content: '';
  position: absolute;
  top: 0;
  bottom: 0;
  width: 120px;
  z-index: 2;
  pointer-events: none;
}
.client-marquee::before {
  left: 0;
  background: linear-gradient(to right, #ffffff, transparent);
}
.client-marquee::after {
  right: 0;
  background: linear-gradient(to left, #ffffff, transparent);
}

.marquee-heading {
  text-align: center;
  margin-bottom: 2rem;
}
.marquee-heading p {
  font-size: 0.75rem;
  letter-spacing: 0.15em;
  text-transform: uppercase;
  color: #6b7280;
  font-weight: 500;
}

.marquee-row {
  display: flex;
  overflow: hidden;
  margin-bottom: 1.5rem;
}
.marquee-row:last-child {
  margin-bottom: 0;
}

.marquee-track {
  display: flex;
  gap: var(--gap);
  flex-shrink: 0;
  padding-right: var(--gap);
  animation: scroll-left var(--speed) linear infinite;
  will-change: transform;
}

.marquee-row[data-direction='right'] .marquee-track {
  animation-name: scroll-right;
}

.client-marquee:hover .marquee-track {
  animation-play-state: paused;
}

.marquee-item {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  height: var(--logo-height);
  filter: grayscale(1) opacity(0.55);
  transition: filter 200ms ease;
}
.marquee-item:hover {
  filter: grayscale(0) opacity(1);
}
.marquee-item img {
  height: 100%;
  width: auto;
  object-fit: contain;
  display: block;
}

@keyframes scroll-left {
  from { transform: translateX(0); }
  to   { transform: translateX(-50%); }
}
@keyframes scroll-right {
  from { transform: translateX(-50%); }
  to   { transform: translateX(0); }
}

.marquee-footer {
  text-align: center;
  margin-top: 2rem;
}
.marquee-link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 600;
  color: #0055ff;
  text-decoration: none;
  transition: gap 200ms ease;
}
.marquee-link:hover {
  gap: 12px;
}

@media (prefers-reduced-motion: reduce) {
  .marquee-track {
    animation: none;
    flex-wrap: wrap;
    justify-content: center;
    padding-right: 0;
  }
  .marquee-item {
    filter: grayscale(1) opacity(0.7);
  }
}

@media (max-width: 640px) {
  .client-marquee {
    --logo-height: 28px;
    --gap: 2rem;
    --speed: 55s;
  }
  .client-marquee::before,
  .client-marquee::after {
    width: 60px;
  }
}
</style>



