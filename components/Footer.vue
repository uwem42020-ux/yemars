<template>
  <footer class="yemars-footer-area">
    <!-- Footer Widgets -->
    <div class="footer-widgets">
      <div class="container">
        <div class="row">
          <!-- Company Info with Contact Details -->
          <div class="col-xl-3 col-lg-3 col-md-6 col-sm-12">
            <div class="yemars-footer-widget">
              <div class="yemars-footer-logo">
                <NuxtLink to="/">
                  <img src="/logo.png" alt="Yemars Technology" class="footer-logo-image">
                </NuxtLink>
              </div>
              <div class="yemars-footer-text">
                <p>Take your business to the next level with professional web solutions designed for the Nigerian market.</p>
              </div>

              <!-- Contact Info: Address, Phone, WhatsApp -->
              <div class="footer-contact-info">
                <div class="contact-item">
                  <i class="fa-solid fa-location-dot"></i>
                  <span>D Pauli, Odili Cluster, River Park Estate, Abuja, Nigeria</span>
                </div>
                <div class="contact-item">
                  <i class="fa-solid fa-phone"></i>
                  <a href="tel:+2349014488190">+234 901 448 8190</a>
                  <span class="contact-label">(Call)</span>
                </div>
                <div class="contact-item">
                  <i class="fa-brands fa-whatsapp"></i>
                  <a href="https://wa.me/2348038887589" target="_blank" rel="noopener noreferrer">+234 803 888 7589</a>
                  <span class="contact-label">(WhatsApp)</span>
                </div>
              </div>

              <div class="yemars-footer-social">
                <a href="https://web.facebook.com/profile.php?id=100066707894600" target="_blank" rel="noopener noreferrer" aria-label="Yemars Technology on Facebook"><i class="fa-brands fa-facebook-f"></i></a>
                <a href="https://www.instagram.com/yemarstechnology" target="_blank" rel="noopener noreferrer" aria-label="Yemars Technology on Instagram"><i class="fa-brands fa-instagram"></i></a>
                <a href="https://youtube.com/@yemarstechnology" target="_blank" rel="noopener noreferrer" aria-label="Yemars Technology on YouTube"><i class="fa-brands fa-youtube"></i></a>
                <a href="https://x.com/yemarstech" target="_blank" rel="noopener noreferrer" aria-label="Yemars Technology on X"><i class="fa-brands fa-x-twitter"></i></a>
              </div>
            </div>
          </div>

          <!-- Quick Links & Our Services Combined Row for Mobile -->
          <div class="col-xl-6 col-lg-6 col-md-12 col-sm-12">
            <div class="row">
              <!-- Quick Links -->
              <div class="col-xl-6 col-lg-6 col-md-6 col-sm-6">
                <div class="yemars-footer-widget">
                  <h4>Quick Links</h4>
                  <div class="yemars-footer-list">
                    <ul>
                      <li><NuxtLink to="/">Home</NuxtLink></li>
                      <li><NuxtLink to="/services">Our Services</NuxtLink></li>
                      <li><NuxtLink to="/pricing">Pricing</NuxtLink></li>
                      <li><NuxtLink to="/about">About Us</NuxtLink></li>
                      <li><NuxtLink to="/contact">Contact Us</NuxtLink></li>
                    </ul>
                  </div>
                </div>
              </div>

              <!-- Our Services -->
              <div class="col-xl-6 col-lg-6 col-md-6 col-sm-6">
                <div class="yemars-footer-widget">
                  <h4>Our Services</h4>
                  <div class="yemars-footer-list">
                    <ul>
                      <li><NuxtLink to="/services/corporate-app">Corporate Web App</NuxtLink></li>
                      <li><NuxtLink to="/services/ecommerce-systems">E-Commerce Systems</NuxtLink></li>
                      <li><NuxtLink to="/services/premium-web-apps">Premium Web Apps</NuxtLink></li>
                      <li><NuxtLink to="/services/mobile-applications">Mobile Apps</NuxtLink></li>
                      <li><NuxtLink to="/services/app-maintenance">App Maintenance</NuxtLink></li>
                      <li><NuxtLink to="/services/fintech-app">Fintech App</NuxtLink></li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Newsletter -->
          <div class="col-xl-3 col-lg-3 col-md-12 col-sm-12">
            <div class="yemars-footer-widget yemars-footer-subscribe">
              <h4>Newsletter</h4>
              <p>Subscribe to get updates on new offers</p>
              <form @submit.prevent="subscribeNewsletter">
                <input type="email" v-model="newsletterEmail" placeholder="Enter Email Address" required>
                <button type="submit" class="theme-btn13">
                  Subscribe <span class="arrow1"><i class="fa-solid fa-arrow-right"></i></span>
                  <span class="arrow2"><i class="fa-solid fa-arrow-right"></i></span>
                </button>
              </form>
            </div>
          </div>
        </div>

        <!-- Service Areas -->
        <div class="row mt-4">
          <div class="col-12">
            <FooterLocations />
          </div>
        </div>
      </div>
    </div>

    <!-- Copyright -->
    <div class="yemars-copyright">
      <div class="container">
        <div class="row align-items-center">
          <div class="col-lg-6">
            <p>Copyright {{ new Date().getFullYear() }} Yemars Technology Nigeria | All Rights Reserved</p>
          </div>
          <div class="col-lg-6 text-end">
            <div class="payment-options">
              <span>Secure Payments:</span>
              <i class="fa-brands fa-cc-visa"></i>
              <i class="fa-brands fa-cc-mastercard"></i>
              <i class="fa-brands fa-cc-paypal"></i>
              <i class="fa-brands fa-cc-stripe"></i>
            </div>
          </div>
        </div>
      </div>
    </div>
  </footer>
</template>

<script setup>
import { ref } from 'vue'
import FooterLocations from '~/components/FooterLocations.vue'

const newsletterEmail = ref('')

const subscribeNewsletter = () => {
  alert('Thank you for subscribing!')
  newsletterEmail.value = ''
}
</script>

<style scoped>
.yemars-footer-area {
  background: #0A1F44;
  color: white;
  position: relative;
  overflow: hidden;
}

.footer-widgets {
  padding: 80px 0 50px;
  position: relative;
  z-index: 1;
}

.footer-widgets::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(45deg, rgba(0,85,255,0.1) 0%, rgba(106,13,173,0.1) 100%);
  z-index: -1;
}

.yemars-footer-widget {
  margin-bottom: 30px;
}

.yemars-footer-logo {
  margin-bottom: 20px;
  display: flex;
  align-items: center;
}

.footer-logo-image {
  width: auto;
  height: 32px;
  max-width: 274px;
  object-fit: contain;
  filter: brightness(0) invert(1);
}

.yemars-footer-text p {
  color: #ccc;
  line-height: 1.8;
  margin-bottom: 20px;
  font-size: 14px;
}

/* Contact Info Styles */
.footer-contact-info {
  margin: 20px 0 25px;
}

.contact-item {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
  font-size: 14px;
  color: #ccc;
  line-height: 1.5;
  word-break: break-word;
}

.contact-item i {
  width: 20px;
  font-size: 16px;
  color: #ccc;
  flex-shrink: 0;
  transition: color 0.3s ease;
}

.contact-item a {
  color: #ccc;
  text-decoration: none;
  transition: color 0.3s ease;
}

.contact-item a:hover {
  color: #0055FF;
}

.contact-label {
  font-size: 12px;
  opacity: 0.8;
  color: #aaa;
  margin-left: 2px;
}

.contact-item span:not(.contact-label) {
  color: #ccc;
}

.yemars-footer-social {
  display: flex;
  gap: 10px;
}

.yemars-footer-social a {
  width: 40px;
  height: 40px;
  background: rgba(255,255,255,0.1);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  transition: all 0.3s ease;
  text-decoration: none;
}

.yemars-footer-social a:hover {
  background: #0055FF;
  transform: translateY(-3px);
}

.yemars-footer-widget h4 {
  color: white;
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 25px;
  position: relative;
  padding-bottom: 10px;
}

.yemars-footer-widget h4::after {
  content: '';
  position: absolute;
  left: 0;
  bottom: 0;
  width: 30px;
  height: 2px;
  background: linear-gradient(45deg, #0055FF, #6A0DAD);
}

.yemars-footer-list ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.yemars-footer-list ul li {
  margin-bottom: 12px;
}

.yemars-footer-list ul li a {
  color: #ccc;
  text-decoration: none;
  transition: all 0.3s ease;
  font-size: 14px;
  display: inline-block;
}

.yemars-footer-list ul li a:hover {
  color: #0055FF;
  transform: translateX(5px);
}

.yemars-footer-subscribe p {
  color: #ccc;
  font-size: 14px;
  margin-bottom: 20px;
}

.yemars-footer-subscribe form {
  position: relative;
}

.yemars-footer-subscribe input {
  width: 100%;
  padding: 15px 120px 15px 20px;
  border: 1px solid rgba(255,255,255,0.1);
  background: rgba(255,255,255,0.05);
  border-radius: 8px;
  color: white;
  font-size: 14px;
  transition: all 0.3s ease;
}

.yemars-footer-subscribe input:focus {
  outline: none;
  border-color: #0055FF;
  background: rgba(255,255,255,0.1);
}

.yemars-footer-subscribe input::placeholder {
  color: #999;
}

.yemars-footer-subscribe .theme-btn13 {
  position: absolute;
  right: 5px;
  top: 5px;
  padding: 10px 20px;
  font-size: 14px;
}

.theme-btn13 {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: linear-gradient(45deg, #0055FF, #6A0DAD);
  color: white;
  padding: 12px 30px;
  border-radius: 8px;
  text-decoration: none;
  font-weight: 600;
  border: none;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.theme-btn13:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 25px rgba(0,85,255,0.3);
}

.theme-btn13 .arrow1,
.theme-btn13 .arrow2 {
  transition: all 0.3s ease;
}

.theme-btn13 .arrow2 {
  position: absolute;
  right: 30px;
  opacity: 0;
}

.theme-btn13:hover .arrow1 {
  transform: translateX(-10px);
  opacity: 0;
}

.theme-btn13:hover .arrow2 {
  right: 25px;
  opacity: 1;
}

.yemars-copyright {
  border-top: 1px solid rgba(255,255,255,0.1);
  padding: 20px 0;
}

.yemars-copyright p {
  color: #ccc;
  font-size: 14px;
  margin: 0;
}

.payment-options {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 15px;
}

.payment-options span {
  color: #ccc;
  font-size: 14px;
  margin-right: 10px;
}

.payment-options i {
  color: #ccc;
  font-size: 24px;
  transition: color 0.3s ease;
}

.payment-options i:hover {
  color: #0055FF;
}

.mt-40 {
  margin-top: 40px;
}

/* Responsive adjustments */
@media (max-width: 991px) {
  .footer-widgets {
    padding: 50px 0 30px;
  }
  
  .payment-options {
    justify-content: flex-start;
    margin-top: 15px;
  }
}

@media (max-width: 767px) {
  .footer-logo-image {
    height: 28px;
  }
  
  .yemars-footer-subscribe input {
    padding-right: 110px;
  }
  
  .col-sm-6 {
    width: 50%;
    float: left;
  }
  
  .col-sm-12 {
    width: 100%;
    float: left;
  }
}

@media (max-width: 480px) {
  .footer-logo-image {
    height: 24px;
  }
  
  .yemars-footer-list ul li a {
    font-size: 13px;
  }
  
  .yemars-footer-widget h4 {
    font-size: 16px;
    margin-bottom: 20px;
  }
  
  .contact-item {
    font-size: 13px;
    gap: 10px;
  }
  
  .contact-item i {
    font-size: 14px;
    width: 18px;
  }
}

.row::after {
  content: "";
  display: table;
  clear: both;
}
</style>