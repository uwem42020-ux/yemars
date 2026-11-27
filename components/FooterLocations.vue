<template>
  <div class="footer-locations">
    <h4>Service Areas</h4>

    <!-- Desktop: 19 + 19 split (break after Kogi) -->
    <div class="locations-inline desktop-only">
      <div class="location-row">
        <template v-for="(location, index) in locationsDesktop1" :key="location.slug">
          <NuxtLink :to="`/locations/${location.slug}`" class="location-link">{{ location.name }}</NuxtLink>
          <span v-if="index < locationsDesktop1.length - 1" class="separator">|</span>
        </template>
      </div>
      <div class="location-row">
        <template v-for="(location, index) in locationsDesktop2" :key="location.slug">
          <NuxtLink :to="`/locations/${location.slug}`" class="location-link">{{ location.name }}</NuxtLink>
          <span v-if="index < locationsDesktop2.length - 1" class="separator">|</span>
        </template>
      </div>
    </div>

    <!-- Mobile: 4-column grid of all 38 -->
    <div class="locations-grid mobile-only">
      <NuxtLink
        v-for="location in allLocations"
        :key="location.slug"
        :to="`/locations/${location.slug}`"
        class="location-grid-link"
      >
        {{ location.name }}
      </NuxtLink>
    </div>
  </div>
</template>

<script setup>
const allLocations = [
  { slug: 'abuja', name: 'Abuja' },
  { slug: 'lagos', name: 'Lagos' },
  { slug: 'rivers', name: 'Rivers' },
  { slug: 'kano', name: 'Kano' },
  { slug: 'oyo', name: 'Oyo' },
  { slug: 'kaduna', name: 'Kaduna' },
  { slug: 'anambra', name: 'Anambra' },
  { slug: 'enugu', name: 'Enugu' },
  { slug: 'delta', name: 'Delta' },
  { slug: 'edo', name: 'Edo' },
  { slug: 'ogun', name: 'Ogun' },
  { slug: 'kwara', name: 'Kwara' },
  { slug: 'osun', name: 'Osun' },
  { slug: 'ondo', name: 'Ondo' },
  { slug: 'ekiti', name: 'Ekiti' },
  { slug: 'benue', name: 'Benue' },
  { slug: 'plateau', name: 'Plateau' },
  { slug: 'niger', name: 'Niger' },
  { slug: 'kogi', name: 'Kogi' },
  { slug: 'nasarawa', name: 'Nasarawa' },
  { slug: 'taraba', name: 'Taraba' },
  { slug: 'adamawa', name: 'Adamawa' },
  { slug: 'borno', name: 'Borno' },
  { slug: 'yobe', name: 'Yobe' },
  { slug: 'bauchi', name: 'Bauchi' },
  { slug: 'gombe', name: 'Gombe' },
  { slug: 'jigawa', name: 'Jigawa' },
  { slug: 'katsina', name: 'Katsina' },
  { slug: 'sokoto', name: 'Sokoto' },
  { slug: 'kebbi', name: 'Kebbi' },
  { slug: 'zamfara', name: 'Zamfara' },
  { slug: 'abia', name: 'Abia' },
  { slug: 'imo', name: 'Imo' },
  { slug: 'ebonyi', name: 'Ebonyi' },
  { slug: 'akwa-ibom', name: 'Akwa Ibom' },
  { slug: 'cross-river', name: 'Cross River' },
  { slug: 'bayelsa', name: 'Bayelsa' },
  { slug: 'nigeria', name: 'Nigeria' }
]

// Desktop: break after Kogi (first 19)
const locationsDesktop1 = allLocations.slice(0, 19)
const locationsDesktop2 = allLocations.slice(19)
</script>

<style scoped>
.footer-locations {
  margin: 0 0 20px;
  text-align: center;
}

.footer-locations h4 {
  color: white;
  margin-bottom: 15px;
  font-size: 16px;
  text-align: center;
}

/* ---------- DESKTOP: two explicit rows, pipe-separated ---------- */
.desktop-only {
  display: block;
}

.locations-inline {
  line-height: 2;
  font-size: 13px;
  text-align: center;
}

.location-row {
  margin-bottom: 4px;
  text-align: center;
}

.location-link {
  color: rgba(255, 255, 255, 0.7);
  text-decoration: none;
  transition: color 0.3s ease;
  white-space: nowrap;
}

.location-link:hover {
  color: white;
}

.separator {
  color: rgba(255, 255, 255, 0.35);
  margin: 0 8px;
  user-select: none;
}

/* ---------- MOBILE grid hidden by default ---------- */
.mobile-only {
  display: none;
}

/* ---------- MOBILE: 4-column grid ---------- */
@media (max-width: 768px) {
  .desktop-only {
    display: none;
  }

  .mobile-only {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 8px;
    max-width: 100%;
    margin: 0 auto;
  }

  .location-grid-link {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 40px;
    padding: 8px 4px;
    background: rgba(255, 255, 255, 0.06);
    border: 1px solid rgba(255, 255, 255, 0.12);
    border-radius: 6px;
    color: rgba(255, 255, 255, 0.85);
    text-decoration: none;
    font-size: 11px;
    font-weight: 500;
    text-align: center;
    line-height: 1.2;
    transition: all 0.25s ease;
  }

  .location-grid-link:hover,
  .location-grid-link:focus {
    background: rgba(0, 85, 255, 0.25);
    border-color: rgba(0, 85, 255, 0.5);
    color: white;
  }
}
</style>