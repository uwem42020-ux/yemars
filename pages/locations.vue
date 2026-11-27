<template>
  <div class="locations-hub">
    <!-- Hero -->
    <section class="locations-hero">
      <div class="container">
        <div class="hero-content">
          <span class="hero-badge">
            <i class="fa-solid fa-location-dot"></i> Nationwide Coverage
          </span>
          <h1>Our Service Areas Across Nigeria</h1>
          <p>
            Yemars Technology delivers web development, mobile apps, graphic design,
            networking, and digital marketing to businesses in all 36 states and the
            Federal Capital Territory. Wherever you are in Nigeria, we can work with you.
          </p>
          <div class="hero-buttons">
            <NuxtLink to="/contact" class="theme-btn-primary">
              Get a Quote <i class="fa-solid fa-arrow-right"></i>
            </NuxtLink>
            <NuxtLink to="/services" class="theme-btn-secondary">
              View Our Services
            </NuxtLink>
          </div>
        </div>
      </div>
    </section>

    <!-- Locations by zone -->
    <section class="locations-list">
      <div class="container">
        <div v-for="zone in zones" :key="zone.name" class="zone-block">
          <h2 class="zone-heading">{{ zone.name }}</h2>
          <p class="zone-desc">{{ zone.description }}</p>
          <div class="zone-grid">
            <NuxtLink
              v-for="location in zone.states"
              :key="location.slug"
              :to="`/locations/${location.slug}`"
              class="location-card"
            >
              <div class="location-card-icon">
                <i class="fa-solid fa-location-dot"></i>
              </div>
              <div class="location-card-body">
                <h3>{{ location.name }}</h3>
                <p>Web development, mobile apps &amp; IT services in {{ location.name }}.</p>
              </div>
              <i class="fa-solid fa-arrow-right location-card-arrow"></i>
            </NuxtLink>
          </div>
        </div>

        <!-- CTA -->
        <div class="locations-cta">
          <h2>Don't see your state?</h2>
          <p>We work remotely with businesses across all of Nigeria. Reach out and we'll figure out the best way to help.</p>
          <NuxtLink to="/contact" class="theme-btn-primary">
            Contact Us <i class="fa-solid fa-arrow-right"></i>
          </NuxtLink>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
useSeoMeta({
  title: 'Service Areas Across Nigeria | Yemars Technology',
  description: 'Yemars Technology serves businesses in all 36 states and the FCT. Web development, mobile apps, graphic design, networking & digital marketing across Nigeria.',
  ogTitle: 'Our Service Areas Across Nigeria | Yemars Technology',
  ogDescription: 'Web development, mobile apps & IT services in every Nigerian state. Find your location.',
  ogUrl: 'https://yemars.ng/locations',
  ogImage: 'https://yemars.ng/og-image.png',
  twitterCard: 'summary_large_image'
})

useHead({
  link: [{ rel: 'canonical', href: 'https://yemars.ng/locations' }]
})

const zones = [
  {
    name: 'North Central',
    description: 'Our home base — serving businesses in Nigeria\'s capital region.',
    states: [
      { slug: 'abuja', name: 'Abuja (FCT)' },
      { slug: 'benue', name: 'Benue' },
      { slug: 'kogi', name: 'Kogi' },
      { slug: 'kwara', name: 'Kwara' },
      { slug: 'nasarawa', name: 'Nasarawa' },
      { slug: 'niger', name: 'Niger' },
      { slug: 'plateau', name: 'Plateau' }
    ]
  },
  {
    name: 'North East',
    description: 'Extending our services to businesses in north-eastern Nigeria.',
    states: [
      { slug: 'adamawa', name: 'Adamawa' },
      { slug: 'bauchi', name: 'Bauchi' },
      { slug: 'borno', name: 'Borno' },
      { slug: 'gombe', name: 'Gombe' },
      { slug: 'taraba', name: 'Taraba' },
      { slug: 'yobe', name: 'Yobe' }
    ]
  },
  {
    name: 'North West',
    description: 'Serving businesses across north-western Nigeria.',
    states: [
      { slug: 'jigawa', name: 'Jigawa' },
      { slug: 'kaduna', name: 'Kaduna' },
      { slug: 'kano', name: 'Kano' },
      { slug: 'katsina', name: 'Katsina' },
      { slug: 'kebbi', name: 'Kebbi' },
      { slug: 'sokoto', name: 'Sokoto' },
      { slug: 'zamfara', name: 'Zamfara' }
    ]
  },
  {
    name: 'South East',
    description: 'Digital solutions for businesses across south-eastern Nigeria.',
    states: [
      { slug: 'abia', name: 'Abia' },
      { slug: 'anambra', name: 'Anambra' },
      { slug: 'ebonyi', name: 'Ebonyi' },
      { slug: 'enugu', name: 'Enugu' },
      { slug: 'imo', name: 'Imo' }
    ]
  },
  {
    name: 'South South',
    description: 'Serving the Niger Delta and surrounding states.',
    states: [
      { slug: 'akwa-ibom', name: 'Akwa Ibom' },
      { slug: 'bayelsa', name: 'Bayelsa' },
      { slug: 'cross-river', name: 'Cross River' },
      { slug: 'delta', name: 'Delta' },
      { slug: 'edo', name: 'Edo' },
      { slug: 'rivers', name: 'Rivers' }
    ]
  },
  {
    name: 'South West',
    description: 'Web, mobile & IT services across south-western Nigeria.',
    states: [
      { slug: 'ekiti', name: 'Ekiti' },
      { slug: 'lagos', name: 'Lagos' },
      { slug: 'ogun', name: 'Ogun' },
      { slug: 'ondo', name: 'Ondo' },
      { slug: 'osun', name: 'Osun' },
      { slug: 'oyo', name: 'Oyo' }
    ]
  },
  {
    name: 'Nationwide',
    description: 'Remote service across Nigeria, wherever you are.',
    states: [
      { slug: 'nigeria', name: 'Nigeria (Nationwide)' }
    ]
  }
]
</script>

<style scoped>
.locations-hub {
  background: #f8f9ff;
  min-height: 100vh;
}

/* Hero */
.locations-hero {
  background: linear-gradient(135deg, #0A1F44 0%, #0055FF 50%, #6A0DAD 100%);
  color: white;
  padding: 120px 0 80px;
  text-align: center;
  position: relative;
  overflow: hidden;
}

.locations-hero::before {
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
  max-width: 800px;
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
  margin-bottom: 25px;
  border: 1px solid rgba(255,255,255,0.25);
}

.hero-badge i {
  color: #FFD700;
}

.locations-hero h1 {
  font-size: 48px;
  font-weight: 800;
  margin-bottom: 20px;
  line-height: 1.2;
}

.locations-hero p {
  font-size: 17px;
  color: rgba(255,255,255,0.9);
  max-width: 650px;
  margin: 0 auto 30px;
  line-height: 1.7;
}

.hero-buttons {
  display: flex;
  gap: 15px;
  justify-content: center;
  flex-wrap: wrap;
}

.theme-btn-primary,
.theme-btn-secondary {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 14px 30px;
  border-radius: 8px;
  font-weight: 600;
  text-decoration: none;
  transition: all 0.3s ease;
  font-size: 15px;
}

.theme-btn-primary {
  background: white;
  color: #0055FF;
}

.theme-btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 25px rgba(0,0,0,0.2);
}

.theme-btn-secondary {
  background: transparent;
  color: white;
  border: 2px solid rgba(255,255,255,0.4);
}

.theme-btn-secondary:hover {
  border-color: white;
  transform: translateY(-2px);
}

/* Locations list */
.locations-list {
  padding: 80px 0;
}

.zone-block {
  margin-bottom: 60px;
}

.zone-heading {
  font-size: 28px;
  font-weight: 700;
  color: #0A1F44;
  margin-bottom: 8px;
  position: relative;
  padding-left: 16px;
}

.zone-heading::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 5px;
  height: 28px;
  background: linear-gradient(180deg, #0055FF, #6A0DAD);
  border-radius: 3px;
}

.zone-desc {
  color: #666;
  font-size: 15px;
  margin-bottom: 30px;
  padding-left: 16px;
}

.zone-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.location-card {
  display: flex;
  align-items: center;
  gap: 16px;
  background: white;
  padding: 20px;
  border-radius: 14px;
  text-decoration: none;
  border: 2px solid transparent;
  transition: all 0.3s ease;
  box-shadow: 0 5px 15px rgba(0,0,0,0.03);
}

.location-card:hover {
  transform: translateY(-3px);
  border-color: #0055FF;
  box-shadow: 0 15px 30px rgba(0,85,255,0.1);
}

.location-card-icon {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  background: linear-gradient(135deg, #0055FF, #6A0DAD);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 18px;
  flex-shrink: 0;
}

.location-card-body {
  flex: 1;
  min-width: 0;
}

.location-card-body h3 {
  font-size: 16px;
  font-weight: 700;
  color: #0A1F44;
  margin-bottom: 4px;
}

.location-card-body p {
  font-size: 12px;
  color: #666;
  margin: 0;
  line-height: 1.5;
}

.location-card-arrow {
  color: #0055FF;
  font-size: 14px;
  transition: transform 0.3s ease;
}

.location-card:hover .location-card-arrow {
  transform: translateX(4px);
}

/* CTA */
.locations-cta {
  text-align: center;
  background: white;
  padding: 60px 30px;
  border-radius: 20px;
  box-shadow: 0 20px 40px rgba(0,0,0,0.05);
  max-width: 700px;
  margin: 40px auto 0;
}

.locations-cta h2 {
  font-size: 28px;
  font-weight: 700;
  color: #0A1F44;
  margin-bottom: 12px;
}

.locations-cta p {
  color: #666;
  font-size: 16px;
  margin-bottom: 25px;
  line-height: 1.6;
}

.locations-cta .theme-btn-primary {
  background: linear-gradient(45deg, #0055FF, #6A0DAD);
  color: white;
}

.locations-cta .theme-btn-primary:hover {
  box-shadow: 0 10px 25px rgba(0,85,255,0.3);
}

/* Responsive */
@media (max-width: 991px) {
  .locations-hero {
    padding: 100px 0 60px;
  }
  .locations-hero h1 {
    font-size: 36px;
  }
  .zone-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 767px) {
  .locations-list {
    padding: 50px 0;
  }
  .zone-block {
    margin-bottom: 40px;
  }
  .zone-heading {
    font-size: 22px;
  }
  .locations-hero h1 {
    font-size: 30px;
  }
  .locations-hero p {
    font-size: 15px;
  }
  .locations-cta {
    padding: 40px 20px;
  }
  .locations-cta h2 {
    font-size: 22px;
  }
}

@media (max-width: 480px) {
  .zone-grid {
    grid-template-columns: 1fr;
  }
  .locations-hero h1 {
    font-size: 26px;
  }
  .location-card {
    padding: 16px;
  }
}
</style>