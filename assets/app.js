// Coffee Jones Frontend App
// Alpine.js component + client-side loops

function app() {
  return {
    // UI State
    mobileMenuOpen: false,
    cartOpen: false,

    // Catalog
    activeCategory: 'Hot Coffee',
    menuItems: [],

    // Social
    instagramPosts: [],
    facebookPosts: [],

    // Cart & Checkout
    cartItems: [],
    subtotal: 0,
    customer: { name: '', phone: '', address: '' },
    paymentMethod: '', // 'credit_card' | 'yappy'
    paymentData: { cardNumber: '', expiry: '', cvv: '' },
    deliveryMethod: 'pickup', // 'pickup' | 'delivery'

    // Order State
    orderPlaced: false,
    orderProcessing: false,
    orderNumber: '',

    // Computed
    get filteredMenu() {
      if (!this.activeCategory) return this.menuItems;
      return this.menuItems.filter(i => i.category === this.activeCategory);
    },

    // Lifecycle
    async init() {
      // Load cart from LocalStorage
      this.loadCart();
      // Fetch menu and social posts
      await this.fetchMenuItems();
      await this.socialFeedLoop({ instagramHandle: 'coffeejones', facebookPageId: 'CoffeeJonesCafe', limit: 6 });

      // Initialize Swiper once posts are in DOM
      setTimeout(() => {
        try {
          new Swiper('.instaSwiper', {
            slidesPerView: 1,
            spaceBetween: 20,
            pagination: { el: '.swiper-pagination', clickable: true },
            navigation: { nextEl: '.swiper-button-next', prevEl: '.swiper-button-prev' },
            autoplay: { delay: 5000 },
          });
        } catch (e) {
          console.warn('Swiper init skipped:', e);
        }
      }, 0);
    },

    // UI Actions
    toggleMobileMenu() { this.mobileMenuOpen = !this.mobileMenuOpen; if (this.cartOpen) this.cartOpen = false; },
    toggleCart() { this.cartOpen = !this.cartOpen; if (this.mobileMenuOpen) this.mobileMenuOpen = false; },
    setCategory(category) { this.activeCategory = category; },

    // Cart Helpers
    addToCart(item) {
      const existing = this.cartItems.find(i => i.id === item.id);
      if (existing) existing.quantity += 1; else this.cartItems.push({ ...item, quantity: 1 });
      this.persistAndRecalc();
      this.toggleCart();
    },
    removeFromCart(index) { this.cartItems.splice(index, 1); this.persistAndRecalc(); },
    updateQuantity(index, change) {
      this.cartItems[index].quantity += change;
      if (this.cartItems[index].quantity < 1) this.cartItems.splice(index, 1);
      this.persistAndRecalc();
    },
    calculateSubtotal() {
      this.subtotal = this.cartItems.reduce((t, i) => t + Number(i.price) * Number(i.quantity), 0);
    },
    persistAndRecalc() { this.saveCart(); this.calculateSubtotal(); },

    // Storage
    saveCart() {
      try { localStorage.setItem('cj_cart', JSON.stringify(this.cartItems)); } catch {}
    },
    loadCart() {
      try {
        const data = JSON.parse(localStorage.getItem('cj_cart') || '[]');
        if (Array.isArray(data)) this.cartItems = data; else this.cartItems = [];
      } catch { this.cartItems = []; }
      this.calculateSubtotal();
    },

    setPaymentMethod(method) { this.paymentMethod = method; },

    // API Loops
    // 1) Fetch Menu Items
    async fetchMenuItems() {
      // exampleInput: {}
      try {
        const res = await fetch('./data/menu.json', { cache: 'no-cache' });
        if (!res.ok) throw new Error('Menu fetch failed');
        const json = await res.json();
        // exampleOutput shape: { items: [...] }
        if (json && Array.isArray(json.items)) {
          this.menuItems = json.items;
        } else {
          throw new Error('Invalid menu schema');
        }
      } catch (e) {
        console.warn('Using fallback menu due to error:', e.message);
        this.menuItems = [
          { id: 'hot1', category: 'Hot Coffee', name: 'Americano', description: 'Rich espresso and hot water.', price: 3.5, imageUrl: 'https://cdn.pixabay.com/photo/2020/01/30/21/24/coffee-4807323_1280.jpg' },
          { id: 'hot2', category: 'Hot Coffee', name: 'Latte', description: 'Espresso with steamed milk.', price: 3.75, imageUrl: 'https://cdn.pixabay.com/photo/2015/05/31/12/14/coffee-791439_1280.jpg' },
          { id: 'cold1', category: 'Cold Coffee', name: 'Iced Coffee', description: 'Brewed coffee over ice.', price: 3.25, imageUrl: 'https://cdn.pixabay.com/photo/2017/08/07/22/57/coffee-2608864_1280.jpg' },
          { id: 'pastry1', category: 'Pastries', name: 'Croissant', description: 'Flaky, buttery pastry.', price: 2.75, imageUrl: 'https://cdn.pixabay.com/photo/2016/01/27/09/19/croissants-1164147_1280.jpg' },
          { id: 'snack1', category: 'Snacks', name: 'Chicken Sandwich', description: 'Whole grain bread with chicken and veggies.', price: 5.75, imageUrl: 'https://cdn.pixabay.com/photo/2017/03/31/18/02/sandwich-2191855_1280.jpg' },
        ];
      }
    },

    // 2) Process Order (simulated payments)
    async processOrder(payload) {
      // exampleInput shape per spec
      // Returns exampleOutput: { orderId, status, total }
      // Simulate payment processing delay
      await new Promise(r => setTimeout(r, 1200));

      // Simple validations for credit card if selected (non-production)
      if (payload.paymentMethod === 'credit_card') {
        if (!payload.paymentData || !payload.paymentData.cardNumber || !payload.paymentData.expiry || !payload.paymentData.cvv) {
          throw new Error('Datos de tarjeta incompletos');
        }
      }

      const total = this.cartItems.reduce((t, i) => t + Number(i.price) * Number(i.quantity), 0);
      const now = new Date();
      const yyyymmdd = now.toISOString().slice(0,10).replace(/-/g,'');
      const seq = Math.floor(Math.random() * 9000 + 1000);
      const orderId = `CJ-${yyyymmdd}-${seq}`;
      return { orderId, status: 'confirmed', total: Number(total.toFixed(2)) };
    },

    // 3) Social Feed Pull (mock/fallback)
    async socialFeedLoop({ instagramHandle, facebookPageId, limit = 6 }) {
      // In production, call Instagram Basic Display API and Facebook Graph API.
      // Here we provide a static, cross-origin friendly fallback.
      const ig = [
        { id: 'IG1', imageUrl: 'https://cdn.pixabay.com/photo/2021/06/04/15/51/coffee-6310389_1280.jpg', caption: 'Morning brew!' },
        { id: 'IG2', imageUrl: 'https://cdn.pixabay.com/photo/2015/07/13/14/40/coffee-843278_1280.jpg', caption: 'Latte art love.' },
        { id: 'IG3', imageUrl: 'https://cdn.pixabay.com/photo/2017/03/27/14/49/coffee-2179009_1280.jpg', caption: 'Books and coffee.' },
        { id: 'IG4', imageUrl: 'https://cdn.pixabay.com/photo/2016/11/29/12/54/coffee-1869820_1280.jpg', caption: 'Roasting day.' },
        { id: 'IG5', imageUrl: 'https://cdn.pixabay.com/photo/2014/07/31/22/50/coffee-406651_1280.jpg', caption: 'Afternoon pick-me-up.' },
        { id: 'IG6', imageUrl: 'https://cdn.pixabay.com/photo/2016/11/29/05/08/coffee-1869974_1280.jpg', caption: 'Espresso vibes.' },
      ].slice(0, limit);

      const fb = [
        { id: 'FB1', message: 'New pastry alert! Almond croissants are in.', link: 'https://example.com', imageUrl: 'https://cdn.pixabay.com/photo/2019/01/21/12/47/croissant-3946359_1280.jpg' },
        { id: 'FB2', message: 'Live music this weekend at Coffee Jones!', link: 'https://example.com' },
      ].slice(0, Math.min(limit, 2));

      this.instagramPosts = ig;
      this.facebookPosts = fb;
      return { instagramPosts: ig, facebookPosts: fb };
    },

    // 4) Email Confirmation (mock)
    async emailConfirmation({ orderId, email, items, total }) {
      // In production, integrate a transactional email service (EmailJS, SendGrid, etc.)
      await new Promise(r => setTimeout(r, 400));
      return { emailStatus: 'sent' };
    },

    // Place Order flow
    async placeOrder() {
      if (this.cartItems.length === 0) return;
      if (!this.customer.name || !this.customer.phone) return;
      if (this.deliveryMethod === 'delivery' && !this.customer.address) return;
      if (!this.paymentMethod) return;

      this.orderProcessing = true;

      try {
        const payload = {
          items: this.cartItems.map(i => ({ id: i.id, quantity: i.quantity })),
          customer: { ...this.customer },
          paymentMethod: this.paymentMethod, // 'credit_card' | 'yappy'
          paymentData: this.paymentMethod === 'credit_card' ? { ...this.paymentData } : {},
        };

        const confirmation = await this.processOrder(payload);
        this.orderProcessing = false;
        this.orderPlaced = true;
        this.orderNumber = confirmation.orderId;

        // Optionally send email if customer.email exists
        if (this.customer.email) {
          this.emailConfirmation({
            orderId: confirmation.orderId,
            email: this.customer.email,
            items: this.cartItems.map(i => ({ name: i.name, quantity: i.quantity })),
            total: confirmation.total,
          }).catch(() => {});
        }

        // Keep items visible in confirmation; clear persisted cart
        this.cartItems = this.cartItems; // no-op to emphasize intent
        localStorage.removeItem('cj_cart');
      } catch (e) {
        this.orderProcessing = false;
        alert(e.message || 'Error procesando el pedido');
      }
    },

    resetOrder() {
      this.cartItems = [];
      this.subtotal = 0;
      this.orderPlaced = false;
      this.paymentMethod = '';
      this.paymentData = { cardNumber: '', expiry: '', cvv: '' };
      this.customer = { name: '', phone: '', address: '' };
      this.showOrder = false;
      this.saveCart();
    },
  };
}
