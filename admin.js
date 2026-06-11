// admin.js — client-side admin utilities (stores data in localStorage)
(function () {
  const STORAGE_PRODUCTS = 'mm_products_v1';
  const STORAGE_3D = 'mm_3d_enabled_v1';
  const STORAGE_IMG_LAST = 'mm_image_last_v1';
  const STORAGE_BRAND_LOGO = 'mm_brand_logo_v1';
  const STORAGE_ADMIN_USER = 'mm_admin_user_v1';
  const STORAGE_ADMIN_PWD = 'mm_admin_pwd_v1';
  const STORAGE_WA = 'mm_wa_number_v1';
  const STORAGE_BANNER = 'mm_banner_v1';
  const STORAGE_SITE_NAME = 'mm_site_name_v1';
  const DEFAULT_ADMIN_USER = 'admin';
  const DEFAULT_ADMIN_PASSWORD = 'admin1234';
  const DEFAULT_SECONDARY_USER = 'lahsen1234';
  const DEFAULT_SECONDARY_PASSWORD = 'anime00';

  function $(sel, ctx = document) { return ctx.querySelector(sel); }
  function $all(sel, ctx = document) { return Array.from(ctx.querySelectorAll(sel)); }

  // ── API SYNC ──────────────────────────────────────────────
  const API_BASE = (window.location.origin || '') + '/api';
  let useAPI = false;
  (async function checkAPI(){
    try {
      if(location.protocol.startsWith('file')){useAPI=false;return;}const r = await fetch(API_BASE + '/stats', { method: 'HEAD' });
      useAPI = r.ok;
      if(useAPI) console.log('✅ API connected at ' + API_BASE);
    } catch(e) { useAPI = false; }
  })();
  function getAdminToken(){
    return localStorage.getItem('mm_admin_token_v1') || '';
  }
  async function apiGet(endpoint) {
    if (!useAPI) return null;
    try {
      const h={};
      const tok=getAdminToken();
      if(tok)h['Authorization']='Bearer '+tok;
      const r = await fetch(API_BASE + endpoint,{headers:h});
      if(r.ok) return r.json();
      if(r.status===401) console.warn('⚠️ API: admin token required for '+endpoint);
    } catch(e) { console.warn('⚠️ API error:',e); }
    return null;
  }
  async function apiPost(endpoint, data) {
    if (!useAPI) return null;
    try {
      const h={'Content-Type': 'application/json'};
      const tok=getAdminToken();
      if(tok)h['Authorization']='Bearer '+tok;
      const r = await fetch(API_BASE + endpoint, {
        method: 'POST', headers: h,
        body: JSON.stringify(data)
      });
      if(!r.ok && r.status===401) alert('⚠️ رمز الإدارة غير صالح. سجّل الدخول مرة أخرى.');
      return r.ok;
    } catch(e) { console.warn('⚠️ API error:',e); return null; }
  }
  async function apiDelete(endpoint) {
    if (!useAPI) return false;
    try {
      const h={};
      const tok=getAdminToken();
      if(tok)h['Authorization']='Bearer '+tok;
      const r = await fetch(API_BASE + endpoint,{method:'DELETE',headers:h});
      return r.ok;
    } catch(e) { return false; }
  }
  // Augment getProducts to try API first
  const _origGetProducts = function(){};
  async function fetchProductsFromAPI() {
    const data = await apiGet('/products');
    if (data) { saveProducts(data); return data; }
    return null;
  }

  function getProducts() {
    const raw = localStorage.getItem(STORAGE_PRODUCTS) || localStorage.getItem('mm_products_backup_v1');
    if (!raw) return null;
    try { return JSON.parse(raw); } catch (e) { return null; }
  }

  function saveProducts(obj) {
    const payload = JSON.stringify(obj);
    localStorage.setItem(STORAGE_PRODUCTS, payload);
    localStorage.setItem('mm_products_backup_v1', payload);
  }

  function set3DEnabled(v) {
    localStorage.setItem(STORAGE_3D, v ? '1' : '0');
  }

  function get3DEnabled() {
    return localStorage.getItem(STORAGE_3D) !== '0';
  }

  function getBrandLogo() {
    return localStorage.getItem(STORAGE_BRAND_LOGO) || localStorage.getItem('mm_brand_logo_backup_v1');
  }

  function getAdminUser() {
    return localStorage.getItem(STORAGE_ADMIN_USER);
  }

  function saveAdminCredentials(user, hash) {
    localStorage.setItem(STORAGE_ADMIN_USER, user);
    localStorage.setItem(STORAGE_ADMIN_PWD, hash);
  }

  function clearAdminCredentials() {
    localStorage.removeItem(STORAGE_ADMIN_USER);
    localStorage.removeItem(STORAGE_ADMIN_PWD);
  }

  function getWANumber() {
    return localStorage.getItem(STORAGE_WA) || localStorage.getItem('mm_wa_number_backup_v1') || '212660912028';
  }
  function saveWANumber(v) {
    const value = (v || '').replace(/[^0-9]/g, '');
    localStorage.setItem(STORAGE_WA, value);
    localStorage.setItem('mm_wa_number_backup_v1', value);
  }
  function getBanner() {
    return localStorage.getItem(STORAGE_BANNER) || localStorage.getItem('mm_banner_backup_v1');
  }
  function saveBanner(v) {
    if (v) {
      localStorage.setItem(STORAGE_BANNER, v);
      localStorage.setItem('mm_banner_backup_v1', v);
    } else {
      localStorage.removeItem(STORAGE_BANNER);
      localStorage.removeItem('mm_banner_backup_v1');
    }
  }
  function getSiteName() {
    return localStorage.getItem(STORAGE_SITE_NAME) || localStorage.getItem('mm_site_name_backup_v1') || 'Mol Maneta';
  }
  function saveSiteName(v) {
    const value = v || 'Mol Maneta';
    localStorage.setItem(STORAGE_SITE_NAME, value);
    localStorage.setItem('mm_site_name_backup_v1', value);
  }
  function applyWANumber() {
    const num = getWANumber();
    const waLinks = document.querySelectorAll('a[href*="wa.me"]');
    waLinks.forEach(a => {
      const parts = a.href.split('?');
      const params = parts.length > 1 ? '?' + parts.slice(1).join('?') : '';
      a.href = 'https://wa.me/' + num + params;
    });
  }

  function applySocialLinks() {
    try {
      const social = JSON.parse(localStorage.getItem('mm_social_v1')) || {};
      // Instagram links
      if (social.instagram) {
        document.querySelectorAll('.ig-float, a[data-i18n="contact_instagram"], a[href*="instagram.com"]').forEach(el => {
          if (el.classList.contains('ig-float') || el.href?.includes('instagram.com') || el.href?.includes('ig.me')) {
            el.href = social.instagram;
          }
        });
      }
      if (social.facebook) {
        document.querySelectorAll('a[href*="facebook.com"]').forEach(el => { el.href = social.facebook; });
      }
    } catch(e) {}
  }

  function applyFooterText() {
    try {
      const footer = JSON.parse(localStorage.getItem('mm_footer_v1')) || {};
      if (footer.text) {
        document.querySelectorAll('[data-i18n="footer_rights"]').forEach(el => {
          // Replace the year part only, keep the rest
          const year = new Date().getFullYear();
          el.textContent = footer.text.replace(/\d{4}/, year);
        });
      }
    } catch(e) {}
  }
  function applySiteName() {
    const name = getSiteName();
    document.querySelectorAll('.brand-text span, .brand-text-block strong, .footer-brand strong, .footer-brand p').forEach(el => {
      if (el.closest('.brand-text') || el.closest('.brand-text-block') || el.closest('.footer-brand')) {
        el.textContent = name;
      }
    });
    document.title = document.title.replace(/^.*? —/, name + ' —');
  }
  function getDefaultBanner() {
    return 'banner.svg';
  }
  function applyBanner() {
    const data = getBanner() || getDefaultBanner();
    const container = document.getElementById('banner-display');
    if (!container) return;
    if (data) {
      container.innerHTML = '<img src="' + escapeHtml(data) + '" alt="banner" style="width:100%;max-height:200px;object-fit:cover;border-radius:12px;display:block;" />';
      container.style.display = 'block';
    } else {
      container.innerHTML = '';
      container.style.display = 'none';
    }
  }

  function applyBrandLogo() {
    const data = getBrandLogo();
    const containers = document.querySelectorAll('.logo-mark');
    containers.forEach((container) => {
      const logoImg = container.querySelector('.brand-logo');
      const svg = container.querySelector('svg');
      if (!logoImg) return;
      if (data) {
        logoImg.src = data;
        logoImg.style.display = 'block';
        if (svg) svg.style.display = 'none';
      } else {
        logoImg.style.display = 'none';
        if (svg) svg.style.display = 'block';
      }
    });
  }

  // UI bindings
  function initUI() {
    // Admin auth: if a password is set and not authed in this session, show overlay
    const overlay = $('#admin-login-overlay');
    const loginUser = $('#admin-login-user');
    const loginInput = $('#admin-login-input');
    const loginBtn = $('#admin-login-btn');
    const loginNote = $('#admin-login-note');
    const logoutBtn = $('#btn-logout');
    async function showOverlay() {
      if (overlay) overlay.style.display = 'flex';
      if (loginUser) loginUser.value = '';
      if (loginInput) loginInput.value = '';
      if (loginUser) loginUser.focus();
      const storedUser = getAdminUser();
      const storedHash = localStorage.getItem(STORAGE_ADMIN_PWD);
      if (loginNote) {
        loginNote.textContent = storedUser && storedHash
          ? `استخدم اسم المستخدم ${storedUser} وكلمة المرور المحفوظة.`
          : `يمكنك الدخول كمسؤول باستخدام admin / admin1234 أو تعيين بيانات دخول جديدة.`;
        loginNote.style.textAlign = 'center';
      }
    }
    function hideOverlay() { if (overlay) overlay.style.display = 'none'; }
    async function sha256Hex(text) {
      const enc = new TextEncoder();
      const data = enc.encode(text);
      const hash = await crypto.subtle.digest('SHA-256', data);
      return Array.from(new Uint8Array(hash)).map(b=>b.toString(16).padStart(2,'0')).join('');
    }
    async function setAdminCredentials(user, pw) {
      if (!user || !pw) return;
      const h = await sha256Hex(pw);
      saveAdminCredentials(user, h);
      alert('تم تعيين اسم المستخدم وكلمة المرور');
    }
    async function clearAdminPassword() { clearAdminCredentials(); localStorage.removeItem('mm_admin_authed'); alert('تم إزالة بيانات المستخدم'); }
    async function verifyAdminPassword(user, pw) {
      const storedUser = getAdminUser();
      const storedHash = localStorage.getItem(STORAGE_ADMIN_PWD);
      if (storedUser && storedHash) {
        const h = await sha256Hex(pw);
        return user === storedUser && h === storedHash;
      }
      if (user === DEFAULT_SECONDARY_USER && pw === DEFAULT_SECONDARY_PASSWORD) return true;
      if (!user || user === DEFAULT_ADMIN_USER) return pw === DEFAULT_ADMIN_PASSWORD;
      return false;
    }

    // if not authed, show overlay
    (async () => {
      const authed = localStorage.getItem('mm_admin_authed') === '1';
      if (!authed) {
        await showOverlay();
      } else {
        hideOverlay();
      }
    })();
    if (loginBtn) {
      loginBtn.addEventListener('click', async () => {
        const u = (loginUser && loginUser.value || '').trim();
        const v = (loginInput && loginInput.value) || '';
        const ok = await verifyAdminPassword(u, v);
        if (ok) {
          localStorage.setItem('mm_admin_authed','1');
          hideOverlay();
          // Replace old products with fresh defaults if none exist
          if (!getProducts()) { const d = getDefaultProducts(); saveProducts(d); }
          updateDashboard();
          renderProductsList();
          const pa = $('#products-json'); if(pa) pa.value = JSON.stringify(getProducts() || getDefaultProducts(), null, 2);
        } else alert('اسم المستخدم أو كلمة المرور خاطئة');
      });
    }
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        localStorage.removeItem('mm_admin_authed');
        showOverlay();
        alert('تم تسجيل الخروج.');
      });
    }
    const toggle = $('#toggle-3d');
    const prodArea = $('#products-json');
    const btnSave = $('#btn-save-products');
    const btnAdd = $('#btn-add-product');
    const btnLoadDefault = $('#btn-load-defaults');
    const btnClear = $('#btn-clear-products');
    const searchInput = $('#admin-search-input');
    const btnClearSearch = $('#btn-clear-search');
    const btnExport = $('#btn-export-json');
    const btnImport = $('#btn-import-json');
    const importFile = $('#import-json-file');
    const logoInput = $('#logo-upload');
    const logoPreview = $('#logo-preview');
    const btnSaveLogo = $('#btn-save-logo');
    const btnClearLogo = $('#btn-clear-logo');

    // populate — auto-save defaults if nothing stored yet, or migrate old Unsplash URLs
    const products = getProducts();
    const svgUrl = 'data:image/svg+xml,%3Csvg xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22 width%3D%22800%22 height%3D%22600%22 viewBox%3D%220 0 800 600%22%3E%3Crect width%3D%22800%22 height%3D%22600%22 fill%3D%22%230e1628%22%2F%3E%3Ccircle cx%3D%22400%22 cy%3D%22300%22 r%3D%22120%22 fill%3D%22%231a2a4e%22%2F%3E%3Ctext x%3D%22400%22 y%3D%22360%22 text-anchor%3D%22middle%22 fill%3D%22%233a5a8e%22 font-size%3D%2280%22%3E%F0%9F%8E%AE%3C%2Ftext%3E%3Ctext x%3D%22400%22 y%3D%22420%22 text-anchor%3D%22middle%22 fill%3D%22%234a6a9e%22 font-size%3D%2224%22 font-family%3D%22Cairo%2C%20sans-serif%22%3EGaming%3C%2Ftext%3E%3C%2Fsvg%3E';
    if (products) {
      // migrate any broken Unsplash URLs to SVG
      let changed = false;
      Object.keys(products).forEach(k => { if (products[k].img && products[k].img.indexOf('images.unsplash.com') >= 0) { products[k].img = svgUrl; changed = true; } });
      // migrate old product IDs to new variant IDs
      const oldToNew = { ps3:'ps3-500', ps4:'ps4-pro', ps5:'ps5-disc', 'xbox-one-s':'xbox-ones', 'xbox-series':'xbox-series-x', controller:'controller-ps', headset:'headset', chair:'chair' };
      Object.keys(oldToNew).forEach(oldId => {
        if (products[oldId]) {
          if (!products[oldToNew[oldId]]) products[oldToNew[oldId]] = products[oldId];
          delete products[oldId];
          changed = true;
        }
      });
      // remove old ps2 (now split into ps2-fat / ps2-slim)
      if (products['ps2']) { delete products['ps2']; changed = true; }
      if (changed) saveProducts(products);
      prodArea.value = JSON.stringify(products, null, 2);
    } else {
      const def = getDefaultProducts();
      saveProducts(def);
      prodArea.value = JSON.stringify(def, null, 2);
    }

    toggle.checked = get3DEnabled();

    applyBrandLogo();
    applySiteName();
    applyWANumber();
    applyBanner();
    applySocialLinks();
    applyFooterText();

    // fill banner input with default if empty
    const bannerInput = $('#banner-url-input');
    if (bannerInput && !bannerInput.value.trim()) {
      bannerInput.placeholder = 'banner.svg (افتراضي)';
    }

    // initial render
    setTimeout(() => { updateDashboard(); renderProductsList(); }, 50);

    // ── DASHBOARD STATS ─────────────────────────────────────
    function updateDashboard() {
      const p = getProducts() || getDefaultProducts();
      const pCount = Object.keys(p).length;
      document.getElementById('stat-products').textContent = pCount;
      try {
        const ordersRaw = localStorage.getItem('mm_orders_v1');
        const orders = ordersRaw ? JSON.parse(ordersRaw) : [];
        document.getElementById('stat-orders').textContent = orders.length;
        let rev = 0;
        orders.forEach(o => {
          const price = parseFloat(String(o.price || '0').replace(/[^0-9.]/g, ''));
          if (!isNaN(price)) rev += price;
        });
        document.getElementById('stat-revenue').textContent = rev.toLocaleString() + ' د.م';
        const list = document.getElementById('orders-list');
        if (list) {
          if (orders.length) {
            list.innerHTML = orders.slice(-10).reverse().map(o =>
              '<div style="display:flex;justify-content:space-between;align-items:center;padding:.5rem .8rem;background:rgba(255,255,255,.03);border-radius:8px;margin-bottom:.4rem;font-size:.85rem;"><span>' + escapeHtml(o.product || 'غير معروف') + '</span><span style="color:var(--muted);">' + escapeHtml(o.price || '') + '</span><span style="font-size:.75rem;color:var(--secondary);">' + (o.date || '') + '</span></div>'
            ).join('');
          } else {
            list.innerHTML = '<p style="color:var(--muted);font-size:.9rem;">لا توجد طلبات مسجلة حالياً.</p>';
          }
        }
      } catch(e) {}
      // gallery count
      try {
        const gRaw = localStorage.getItem('mm_gallery_v1');
        const g = gRaw ? JSON.parse(gRaw) : [];
        document.getElementById('stat-gallery').textContent = g.length;
      } catch(e) {}
    }
        // API status UI
    const apiStatus = document.getElementById('api-status');
    const btnSync = document.getElementById('btn-sync-api');
    (async function() {
      if (apiStatus) {
        if (useAPI) {
          apiStatus.textContent = '?? API: ? ????';
          apiStatus.style.background = 'rgba(57,255,20,.1)';
          apiStatus.style.color = '#39ff14';
        } else {
          apiStatus.textContent = '?? API: ? localStorage';
          apiStatus.style.background = 'rgba(255,255,255,.04)';
          apiStatus.style.color = 'var(--muted)';
        }
      }
    })();
    if (btnSync) {
      btnSync.addEventListener('click', async () => {
        if (!useAPI) return alert('API ??? ????. ???? ??????? ??: node server.js');
        btnSync.textContent = '? ???? ????????...';
        btnSync.disabled = true;
        // Sync products to API
        const prods = getProducts() || getDefaultProducts();
        await apiPost('/products', prods);
        // Sync orders
        try {
          const ordersRaw = localStorage.getItem('mm_orders_v1');
          if (ordersRaw) await apiPost('/orders', JSON.parse(ordersRaw));
        } catch(e) {}
        // Sync gallery
        try {
          const gRaw = localStorage.getItem('mm_gallery_v1');
          if (gRaw) await apiPost('/gallery', JSON.parse(gRaw));
        } catch(e) {}
        // Sync settings
        await apiPost('/settings', {
          siteName: getSiteName(),
          waNumber: getWANumber(),
          banner: getBanner() || null
        });
        btnSync.textContent = '? ??? ????????';
        setTimeout(() => { btnSync.textContent = '?????? API'; btnSync.disabled = false; }, 2000);
      });
    }

    toggle.addEventListener('change', () => {
      set3DEnabled(toggle.checked);
      alert('تم تحديث وضع 3D: ' + (toggle.checked ? 'مفعل' : 'معطل'));
    });

    // Image upload handling
    const imgInput = $('#image-upload');
    const imgPreview = $('#image-preview');
    const btnUseImg = $('#btn-use-image');
    const btnClearImg = $('#btn-clear-image');
    if (imgInput) {
      imgInput.addEventListener('change', (e) => {
        const f = e.target.files && e.target.files[0];
        if (!f) return;
        const reader = new FileReader();
        reader.onload = function(ev) {
          const data = ev.target.result; // data:image/...;base64,...
          localStorage.setItem(STORAGE_IMG_LAST, data);
          if (imgPreview) imgPreview.innerHTML = `<img src="${data}" alt="preview" style="max-width:100%;border-radius:8px;"/>`;
        };
        reader.readAsDataURL(f);
      });
    }
    if (btnUseImg) {
      btnUseImg.addEventListener('click', () => {
        const data = localStorage.getItem(STORAGE_IMG_LAST);
        if (!data) return alert('لا توجد صورة محملة. استخدم حقل التحميل أولاً.');
        const id = prompt('ضع معرّف المنتج الذي تريد ربط الصورة به (مثال: ps5)');
        if (!id) return;
        const products = getProducts() || getDefaultProducts();
        if (!products[id]) return alert('المنتج غير موجود');
        products[id].img = data;
        saveProducts(products);
        $('#products-json').value = JSON.stringify(products, null, 2);
        renderProductsList();
        alert('تم تضمين الصورة للمنتج محلياً. حدّث الصفحة الرئيسية لرؤيتها.');
      });
    }
    if (btnClearImg) {
      btnClearImg.addEventListener('click', () => {
        localStorage.removeItem(STORAGE_IMG_LAST);
        if (imgPreview) imgPreview.innerHTML = '';
      });
    }

    if (logoInput) {
      logoInput.addEventListener('change', (e) => {
        const f = e.target.files && e.target.files[0];
        if (!f) return;
        const reader = new FileReader();
        reader.onload = function(ev) {
          const data = ev.target.result;
          localStorage.setItem(STORAGE_BRAND_LOGO, data);
          applyBrandLogo();
          if (logoPreview) logoPreview.innerHTML = `<img src="${data}" alt="logo preview" style="max-width:100%;border-radius:8px;"/>`;
          alert('تم حفظ شعار المتجر محلياً. افتح الصفحة الرئيسية لرؤيته.');
        };
        reader.readAsDataURL(f);
      });
    }
    if (btnSaveLogo) {
      btnSaveLogo.addEventListener('click', () => {
        const data = getBrandLogo();
        if (!data) return alert('لا توجد صورة شعار محملة. استخدم حقل التحميل أولاً.');
        applyBrandLogo();
        alert('تم حفظ الشعار ويمكن رؤيته بعد إعادة تحميل الصفحة.');
      });
    }
    if (btnClearLogo) {
      btnClearLogo.addEventListener('click', () => {
        if (!confirm('هل تريد مسح شعار المتجر وحذف الاختيار المحلي؟')) return;
        localStorage.removeItem(STORAGE_BRAND_LOGO);
        applyBrandLogo();
        if (logoPreview) logoPreview.innerHTML = '';
      });
    }

    // Site settings: name, WhatsApp
    const siteNameInput = $('#site-name-input');
    const waInput = $('#wa-number-input');
    const btnSaveSettings = $('#btn-save-settings');
    const btnResetSettings = $('#btn-reset-settings');
    if (siteNameInput) siteNameInput.value = getSiteName();
    if (waInput) waInput.value = getWANumber();
    if (btnSaveSettings) {
      btnSaveSettings.addEventListener('click', () => {
        if (siteNameInput) saveSiteName(siteNameInput.value.trim());
        if (waInput) saveWANumber(waInput.value.trim());
        applySiteName();
        applyWANumber();
        alert('تم حفظ إعدادات الموقع.');
      });
    }
    if (btnResetSettings) {
      btnResetSettings.addEventListener('click', () => {
        localStorage.removeItem(STORAGE_SITE_NAME);
        localStorage.removeItem(STORAGE_WA);
        if (siteNameInput) siteNameInput.value = 'Mol Maneta';
        if (waInput) waInput.value = '212660912028';
        applySiteName();
        applyWANumber();
        alert('تم إعادة الإعدادات إلى الافتراضي.');
      });
    }

    // Banner
    const bannerUrlInput = $('#banner-url-input');
    const bannerUpload = $('#banner-upload');
    const bannerPreview = $('#banner-preview');
    const btnSaveBanner = $('#btn-save-banner');
    const btnClearBanner = $('#btn-clear-banner');
    if (bannerUrlInput) bannerUrlInput.value = getBanner() || '';
    if (bannerUpload) {
      bannerUpload.addEventListener('change', (e) => {
        const f = e.target.files && e.target.files[0];
        if (!f) return;
        const reader = new FileReader();
        reader.onload = function(ev) {
          const data = ev.target.result;
          if (bannerUrlInput) bannerUrlInput.value = data;
          if (bannerPreview) bannerPreview.innerHTML = '<img src="' + data + '" alt="banner preview" style="max-width:100%;border-radius:8px;max-height:150px;" />';
        };
        reader.readAsDataURL(f);
      });
    }
    if (btnSaveBanner) {
      btnSaveBanner.addEventListener('click', () => {
        const val = bannerUrlInput ? bannerUrlInput.value.trim() : '';
        saveBanner(val || null);
        applyBanner();
        alert('تم حفظ البانر.');
      });
    }
    if (btnClearBanner) {
      btnClearBanner.addEventListener('click', () => {
        saveBanner(null);
        applyBanner();
        if (bannerUrlInput) bannerUrlInput.value = '';
        if (bannerPreview) bannerPreview.innerHTML = '';
        alert('تم الرجوع إلى البانر الافتراضي (banner.svg).');
      });
    }

    // GALLERY management
    const STORAGE_GALLERY = 'mm_gallery_v1';
    const galleryUpload = $('#gallery-upload');
    const galleryPreview = $('#gallery-preview');
    const btnSaveGallery = $('#btn-save-gallery');
    const btnClearGallery = $('#btn-clear-gallery');
    const galleryCount = $('#gallery-count');
    let galleryImages = [];

    function loadGallery() {
      try {
        const raw = localStorage.getItem(STORAGE_GALLERY);
        galleryImages = raw ? JSON.parse(raw) : [];
      } catch(e) { galleryImages = []; }
      updateGalleryUI();
    }
    function saveGallery() {
      localStorage.setItem(STORAGE_GALLERY, JSON.stringify(galleryImages));
      updateGalleryUI();
    }
    function updateGalleryUI() {
      if (galleryPreview) {
        galleryPreview.innerHTML = galleryImages.map((src, i) =>
          '<div style="position:relative;"><img src="'+src.replace(/"/g,'&quot;')+'" style="width:100%;height:80px;object-fit:cover;border-radius:6px;border:1px solid rgba(255,255,255,.06);" /><button data-idx="'+i+'" style="position:absolute;top:-6px;right:-6px;width:22px;height:22px;border-radius:50%;border:none;background:#e74c3c;color:#fff;font-size:12px;cursor:pointer;line-height:22px;text-align:center;">×</button></div>'
        ).join('');
        galleryPreview.querySelectorAll('[data-idx]').forEach(btn => {
          btn.addEventListener('click', () => {
            const idx = parseInt(btn.dataset.idx);
            galleryImages.splice(idx, 1);
            saveGallery();
          });
        });
      }
      if (galleryCount) galleryCount.textContent = galleryImages.length + ' صورة';
    }
    loadGallery();
    if (galleryUpload) {
      galleryUpload.addEventListener('change', (e) => {
        const files = Array.from(e.target.files || []);
        if (!files.length) return;
        const pending = files.length;
        let loaded = 0;
        files.forEach(f => {
          const reader = new FileReader();
          reader.onload = function(ev) {
            galleryImages.push(ev.target.result);
            loaded++;
            if (loaded === pending) {
              saveGallery();
              galleryUpload.value = '';
            }
          };
          reader.readAsDataURL(f);
        });
      });
    }
    if (btnSaveGallery) {
      btnSaveGallery.addEventListener('click', () => {
        saveGallery();
        alert('تم حفظ ' + galleryImages.length + ' صورة.');
      });
    }
    if (btnClearGallery) {
      btnClearGallery.addEventListener('click', () => {
        if (!confirm('مسح كل صور المعرض؟')) return;
        galleryImages = [];
        saveGallery();
        alert('تم مسح المعرض.');
      });
    }

    btnSave.addEventListener('click', () => {
      try {
        const parsed = JSON.parse(prodArea.value);
        saveProducts(parsed);
        alert('تم حفظ المنتجات في المتصفح. سيستخدم الموقع التحديث عند فتح الصفحة.');
        renderProductsList();
      } catch (e) {
        alert('خطأ: JSON غير صالح. صحح النص ثم حاول مرة أخرى.');
      }
    });

    // Auto-save JSON textarea: debounce parse and save
    let saveTimer = null;
    if (prodArea) {
      prodArea.addEventListener('input', () => {
        if (saveTimer) clearTimeout(saveTimer);
        saveTimer = setTimeout(() => {
          try {
            const parsed = JSON.parse(prodArea.value);
            saveProducts(parsed);
            renderProductsList();
            // console.log('autosaved products');
          } catch (e) {
            // ignore parse errors until valid JSON
          }
        }, 800);
      });
    }

    // Product form modal controls
    const formOverlay = $('#product-form-overlay');
    const formId = $('#form-id');
    const formCategory = $('#form-category');
    const formTitle = $('#form-title');
    const formPrice = $('#form-price');
    const formDesc = $('#form-desc');
    const formImg = $('#form-img');
    const formImgUpload = $('#form-img-upload');
    const formImgPreview = $('#form-img-preview');
    const formSave = $('#form-save');
    const formCancel = $('#form-cancel');
    const formDelete = $('#form-delete');
    const formHeading = $('#product-form-title');
    let formMode = 'add';
    let formImgData = null;

    function openForm(mode, id) {
      formMode = mode || 'add';
      formImgData = null;
      if (!formOverlay) return;
      formOverlay.style.display = 'flex';
      if (formHeading) formHeading.textContent = mode === 'edit' ? 'تعديل المنتج' : 'إضافة منتج جديد';
      if (mode === 'edit') {
        const data = getProducts() || getDefaultProducts();
        const p = data[id] || {};
        formId.value = id;
        formId.disabled = true;
        formCategory.value = p.category || '';
        formTitle.value = p.title || '';
        formPrice.value = p.price || '';
        formDesc.value = p.desc || '';
        formImg.value = p.img || '';
        if (formImgPreview) {
          if (p.img) {
            formImgPreview.innerHTML = `<img src="${p.img}" alt="preview" style="max-width:100%;border-radius:8px;max-height:200px;"/>`;
          } else {
            formImgPreview.innerHTML = '';
          }
        }
        if (p.images && p.images.length && formImgPreview) {
          const extra = p.images.map(im => `<img src="${im}" style="width:60px;height:60px;object-fit:cover;border-radius:6px;border:1px solid rgba(56,189,248,.15);" />`).join('');
          formImgPreview.innerHTML += `<div style="display:flex;gap:.4rem;margin-top:.4rem;flex-wrap:wrap;">${extra}</div>`;
        }
        if (formDelete) formDelete.style.display = 'inline-block';
      } else {
        formId.value = '';
        formId.disabled = false;
        formCategory.value = '';
        formTitle.value = '';
        formPrice.value = '';
        formDesc.value = '';
        formImg.value = '';
        if (formImgPreview) formImgPreview.innerHTML = '';
        if (formDelete) formDelete.style.display = 'none';
      }
      formId.focus();
    }
    function closeForm() { if (formOverlay) formOverlay.style.display = 'none'; }
    // expose for render-time handlers
    window.__openAdminForm = openForm;
    window.__closeAdminForm = closeForm;

    if (btnAdd) {
      btnAdd.addEventListener('click', () => openForm('add'));
    }

    if (formImgUpload) {
      formImgUpload.addEventListener('change', (e) => {
        const f = e.target.files && e.target.files[0];
        if (!f) return;
        const reader = new FileReader();
        reader.onload = function(ev) {
          formImgData = ev.target.result;
          if (formImgPreview) formImgPreview.innerHTML = `<img src="${formImgData}" alt="preview" style="max-width:100%;border-radius:8px;max-height:200px;"/>`;
        };
        reader.readAsDataURL(f);
      });
    }

    if (formCancel) formCancel.addEventListener('click', () => closeForm());
    if (formOverlay) formOverlay.addEventListener('click', (e) => { if (e.target === formOverlay) closeForm(); });

    if (formSave) {
      formSave.addEventListener('click', () => {
        const id = (formId && formId.value || '').trim();
        if (!id) return alert('ادخل معرّف صالح');
        const category = (formCategory && formCategory.value) || '';
        const title = (formTitle && formTitle.value) || 'جهاز جديد';
        const price = (formPrice && formPrice.value) || '0 د.م';
        const desc = (formDesc && formDesc.value) || '';
        const img = formImgData || (formImg && formImg.value) || '';
        const products = getProducts() || getDefaultProducts();
        if (formMode === 'add' && products[id]) return alert('هذا المعرّف موجود مسبقاً');
        const existing = products[id] || {};
        products[id] = { title, price, img, category, desc, images: existing.images };
        saveProducts(products);
        $('#products-json').value = JSON.stringify(products, null, 2);
        renderProductsList();
        closeForm();
      });
    }

    if (formDelete) {
      formDelete.addEventListener('click', () => {
        const id = (formId && formId.value || '').trim();
        if (!id) return;
        if (!confirm('هل أنت متأكد من حذف المنتج محلياً؟')) return;
        const products = getProducts() || getDefaultProducts();
        delete products[id];
        saveProducts(products);
        $('#products-json').value = JSON.stringify(products, null, 2);
        renderProductsList();
        closeForm();
      });
    }

    btnLoadDefault.addEventListener('click', () => {
      const def = getDefaultProducts();
      prodArea.value = JSON.stringify(def, null, 2);
    });

    btnClear.addEventListener('click', () => {
      if (!confirm('مسح البيانات المحلية سيعيد الموقع إلى الحالة الافتراضية. موافق؟')) return;
      localStorage.removeItem(STORAGE_PRODUCTS);
      prodArea.value = JSON.stringify(getDefaultProducts(), null, 2);
      alert('تم المسح.');
      renderProductsList();
    });

    // Search/filter products
    let lastFilter = '';
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        lastFilter = (e.target.value || '').trim().toLowerCase();
        renderProductsList(lastFilter);
      });
    }
    if (btnClearSearch) btnClearSearch.addEventListener('click', () => { if (searchInput) searchInput.value = ''; lastFilter = ''; renderProductsList(''); });

    // Export/import JSON
    if (btnExport) {
      btnExport.addEventListener('click', () => {
        const data = getProducts() || getDefaultProducts();
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = 'mol-maneta-products.json';
        document.body.appendChild(a); a.click(); a.remove();
        URL.revokeObjectURL(url);
      });
    }
    if (btnImport && importFile) {
      btnImport.addEventListener('click', () => importFile.click());
      importFile.addEventListener('change', (e) => {
        const f = e.target.files && e.target.files[0];
        if (!f) return;
        const reader = new FileReader();
        reader.onload = function(ev) {
          try {
            const parsed = JSON.parse(ev.target.result);
            saveProducts(parsed);
            $('#products-json').value = JSON.stringify(parsed, null, 2);
            renderProductsList();
            alert('تم استيراد JSON وحفظه محلياً.');
          } catch (err) { alert('ملف JSON غير صالح'); }
        };
        reader.readAsText(f);
      });
    }

    // Admin password/user set/clear
    const btnSetPass = $('#btn-set-pass');
    const btnClearPass = $('#btn-clear-pass');
    const newUser = $('#admin-new-user');
    const newPass = $('#admin-new-pass');
    if (btnSetPass) {
      btnSetPass.addEventListener('click', async () => {
        const u = (newUser && newUser.value || '').trim();
        const v = (newPass && newPass.value) || '';
        if (!u) return alert('ادخل اسم مستخدم صالح');
        if (!v) return alert('ادخل كلمة مرور صالحة');
        await setAdminCredentials(u, v);
        newUser.value = '';
        newPass.value = '';
      });
    }
    if (btnClearPass) {
      btnClearPass.addEventListener('click', async () => {
        if (!confirm('هل تريد إزالة بيانات المستخدم؟')) return;
        await clearAdminPassword();
      });
    }
  }

  // Render products list into admin UI with edit/delete actions
  function renderProductsList() {
    const list = $('#admin-products-list');
    if (!list) return;
    const products = getProducts() || getDefaultProducts();
    const filter = (document.getElementById('admin-search-input') && document.getElementById('admin-search-input').value || '').trim().toLowerCase();
    list.innerHTML = '';
    Object.keys(products).forEach((id) => {
      const p = products[id];
      if (filter) {
        const hay = (id + ' ' + (p.title || '') + ' ' + (p.category || '') + ' ' + (p.desc || '')).toLowerCase();
        if (!hay.includes(filter)) return;
      }
      const card = document.createElement('article');
      card.className = 'product-card small';
      card.setAttribute('data-id', id);
      card.innerHTML = `
        <img src="${escapeHtml(p.img)}" alt="${escapeHtml(p.title)}" />
        <div class="product-content">
          <h3>${escapeHtml(p.title)}</h3>
          <p style="font-size:0.85rem;color:var(--secondary);">${escapeHtml(p.category || 'بدون تصنيف')}${p.images && p.images.length ? ' <span style="color:var(--cyan);font-size:.7rem;">🖼️+'+(p.images.length+1)+'</span>' : ''}</p>
          <p class="product-meta">${escapeHtml(p.price)}</p>
          <p style="font-size:0.9rem;color:var(--muted);margin:0.5rem 0 0;">${escapeHtml((p.desc || '').substring(0, 50))}</p>
          <div class="product-actions">
            <button class="btn btn-outline btn-edit admin-small-btn" data-id="${id}">تعديل</button>
            <button class="btn btn-secondary btn-delete admin-small-btn" data-id="${id}">حذف</button>
          </div>
        </div>
      `;
      list.appendChild(card);
    });

    // attach handlers
    $all('.btn-edit', list).forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const id = btn.getAttribute('data-id');
        openProductEditorFromRender(id);
      });
    });
    $all('.btn-delete', list).forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const id = btn.getAttribute('data-id');
        if (!confirm('هل أنت متأكد من حذف المنتج محلياً؟')) return;
        const data = getProducts() || getDefaultProducts();
        delete data[id];
        saveProducts(data);
        $('#products-json').value = JSON.stringify(data, null, 2);
        renderProductsList();
      });
    });
  }

  // ── NEW STORAGE HELPERS ──────────────────────────────────
  const STORAGE_COUPONS = 'mm_coupons_v1';
  const STORAGE_MESSAGES = 'mm_messages_v1';
  const STORAGE_CITIES = 'mm_cities_v1';
  const STORAGE_SOCIAL = 'mm_social_v1';
  const STORAGE_FOOTER = 'mm_footer_v1';

  function getCoupons() {
    try {
      const raw = localStorage.getItem(STORAGE_COUPONS) || localStorage.getItem('mm_coupons_backup_v1');
      return raw ? JSON.parse(raw) : {};
    } catch { return {}; }
  }
  function saveCoupons(obj) {
    const payload = JSON.stringify(obj);
    localStorage.setItem(STORAGE_COUPONS, payload);
    localStorage.setItem('mm_coupons_backup_v1', payload);
  }
  function getDefaultCoupons() {
    return { 'WELCOME10': { type:'percent', value:10, min:0, uses:50, active:true, created:Date.now() } };
  }

  function getMessages() {
    try { return JSON.parse(localStorage.getItem(STORAGE_MESSAGES)) || []; } catch { return []; }
  }
  function saveMessages(arr) { localStorage.setItem(STORAGE_MESSAGES, JSON.stringify(arr)); }

  function getCities() {
    try { return JSON.parse(localStorage.getItem(STORAGE_CITIES)) || []; } catch { return []; }
  }
  function saveCities(arr) { localStorage.setItem(STORAGE_CITIES, JSON.stringify(arr)); }
  function getDefaultCities() {
    return [
      { name:'الدار البيضاء', fee:0 }, { name:'الرباط', fee:0 },
      { name:'مراكش', fee:0 }, { name:'فاس', fee:0 },
      { name:'طنجة', fee:0 }, { name:'أكادير', fee:0 },
      { name:'مكناس', fee:0 }, { name:'وجدة', fee:0 },
      { name:'تطوان', fee:0 }, { name:'سلا', fee:0 },
      { name:'تازة', fee:25 }, { name:'الحسيمة', fee:30 },
      { name:'الناظور', fee:30 }, { name:'بني ملال', fee:20 },
      { name:'خريبكة', fee:20 }, { name:'آسفي', fee:20 },
      { name:'الجديدة', fee:15 }, { name:'القنيطرة', fee:15 },
      { name:'بركان', fee:30 }, { name:'ورزازات', fee:35 },
      { name:'العيون', fee:50 }, { name:'الداخلة', fee:60 },
      { name:'العرائش', fee:25 }, { name:'شفشاون', fee:25 },
      { name:'تاونات', fee:25 }, { name:'إفران', fee:20 },
      { name:'تارودانت', fee:30 }, { name:'طانطان', fee:50 },
      { name:'بوجدور', fee:55 }, { name:'السمارة', fee:55 },
      { name:'جرادة', fee:35 }, { name:'فكيك', fee:40 },
      { name:'ميدلت', fee:30 }, { name:'تنغير', fee:35 },
      { name:'زاكورة', fee:40 }, { name:'طاطا', fee:45 },
      { name:'كلميم', fee:45 }, { name:'أسا', fee:50 },
      { name:'الرشيدية', fee:30 }, { name:'تيفلت', fee:15 },
      { name:'المحمدية', fee:10 }
    ];
  }

  function getSocial() {
    try {
      const raw = localStorage.getItem(STORAGE_SOCIAL) || localStorage.getItem('mm_social_backup_v1');
      return raw ? JSON.parse(raw) : {};
    } catch { return {}; }
  }
  function saveSocial(obj) {
    const payload = JSON.stringify(obj);
    localStorage.setItem(STORAGE_SOCIAL, payload);
    localStorage.setItem('mm_social_backup_v1', payload);
  }
  function getDefaultSocial() {
    return { instagram:'https://instagram.com/mol.lmaneta', facebook:'', tiktok:'', youtube:'' };
  }

  function getFooter() {
    try {
      const raw = localStorage.getItem(STORAGE_FOOTER) || localStorage.getItem('mm_footer_backup_v1');
      return raw ? JSON.parse(raw) : {};
    } catch { return {}; }
  }
  function saveFooter(obj) {
    const payload = JSON.stringify(obj);
    localStorage.setItem(STORAGE_FOOTER, payload);
    localStorage.setItem('mm_footer_backup_v1', payload);
  }

  // ── BACKUP / RESTORE ─────────────────────────────────────
  function exportAllData() {
    return {
      products: getProducts() || {},
      orders: (() => { try { return JSON.parse(localStorage.getItem('mm_orders_v1')||'[]'); } catch { return []; } })(),
      gallery: (() => { try { return JSON.parse(localStorage.getItem('mm_gallery_v1')||'[]'); } catch { return []; } })(),
      coupons: getCoupons(),
      cities: getCities(),
      social: getSocial(),
      footer: getFooter(),
      messages: getMessages(),
      settings: {
        siteName: getSiteName(),
        waNumber: getWANumber(),
        banner: getBanner(),
        brandLogo: getBrandLogo()
      },
      exportedAt: new Date().toISOString()
    };
  }
  function importAllData(data) {
    if (!data || typeof data !== 'object') return false;
    if (data.products) saveProducts(data.products);
    if (data.orders) localStorage.setItem('mm_orders_v1', JSON.stringify(data.orders));
    if (data.gallery) localStorage.setItem('mm_gallery_v1', JSON.stringify(data.gallery));
    if (data.coupons) saveCoupons(data.coupons);
    if (data.cities) saveCities(data.cities);
    if (data.social) saveSocial(data.social);
    if (data.footer) saveFooter(data.footer);
    if (data.messages) saveMessages(data.messages);
    if (data.settings) {
      if (data.settings.siteName) saveSiteName(data.settings.siteName);
      if (data.settings.waNumber) saveWANumber(data.settings.waNumber);
      if (data.settings.banner) saveBanner(data.settings.banner);
      if (data.settings.brandLogo) {
        localStorage.setItem('mm_brand_logo_v1', data.settings.brandLogo);
        localStorage.setItem('mm_brand_logo_backup_v1', data.settings.brandLogo);
      }
    }
    return true;
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":"&#39;"})[c]);
  }

  function openProductEditorFromRender(id) {
    if (!id) return;
    // delegate to the form modal
    const overlay = $('#product-form-overlay');
    if (!overlay) return alert('نموذج التحرير غير متاح');
    // reuse the modal openForm by dispatching a click on the Add button handler
    // simpler: call a global-opened API: we stored openForm inside initUI closure; expose via dataset
    if (typeof window.__openAdminForm === 'function') return window.__openAdminForm('edit', id);
    alert('التحرير غير متاح حالياً');
  }

  function getDefaultProducts() {
    // SVG generator matching admin (3).html
    function makeSVG(label, color1, color2, emoji) {
      var enc = encodeURIComponent;
      return 'data:image/svg+xml,' + enc('<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600"><defs><linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="' + color1 + '"/><stop offset="100%" stop-color="' + color2 + '"/></linearGradient></defs><rect width="800" height="600" fill="#0c1322"/><rect x="100" y="100" width="600" height="400" rx="24" fill="url(#g)" opacity=".15"/><text x="400" y="290" text-anchor="middle" font-size="80" font-family="Arial">' + emoji + '</text><text x="400" y="380" text-anchor="middle" fill="#fff" font-size="32" font-family="Cairo,sans-serif" font-weight="bold">' + label + '</text></svg>');
    }
    return {
      'ps2-fat':       { title:'PS2 Fat', price:'599 د.م', category:'بلايستيشن', desc:'بلايستيشن 2 Fat بحالة ممتازة، Jailbreak جاهز، مع ألعاب.', img:makeSVG('PS2 Fat','#003087','#0070d1','🎮'), video:'' },
      'ps3-fat':       { title:'PS3 Fat 80GB', price:'799 د.م', category:'بلايستيشن', desc:'PS3 Fat 80GB، Jailbreak وألعاب جاهزة للتشغيل الفوري.', img:makeSVG('PS3 Fat','#003087','#1a5fa8','🎮'), video:'' },
      'ps3-slim':      { title:'PS3 Slim 500GB', price:'1,099 د.م', category:'بلايستيشن', desc:'PS3 Slim بـ500GB، Jailbreak مع ألعاب مطبوخة.', img:makeSVG('PS3 Slim','#003087','#0070d1','🎮'), video:'' },
      'ps3-superslim': { title:'PS3 Super Slim 500GB', price:'1,199 د.م', category:'بلايستيشن', desc:'PS3 Super Slim بـ500GB — أخف وأصغر إصدار PS3.', img:makeSVG('PS3 Super Slim','#0050a0','#0090e0','🎮'), video:'' },
      'ps4-fat':       { title:'PS4 Fat 500GB', price:'1,299 د.م', category:'بلايستيشن', desc:'PS4 Fat الإصدار الأول بـ500GB، جاهز مع ألعاب.', img:makeSVG('PS4 Fat','#003087','#1a5fa8','🕹️'), video:'' },
      'ps4-fat-1t':    { title:'PS4 Fat 1TB', price:'1,499 د.م', category:'بلايستيشن', desc:'PS4 Fat بـ1TB، Jailbreak وألعاب بتحديث كامل.', img:makeSVG('PS4 Fat 1TB','#00237a','#0060c8','🕹️'), video:'' },
      'ps4-slim':      { title:'PS4 Slim 500GB', price:'1,599 د.م', category:'بلايستيشن', desc:'PS4 Slim الأنيق بـ500GB، Jailbreak جاهز.', img:makeSVG('PS4 Slim','#003087','#0070d1','🕹️'), video:'' },
      'ps4-slim-1t':   { title:'PS4 Slim 1TB', price:'1,749 د.م', category:'بلايستيشن', desc:'PS4 Slim بـ1TB، أداء سلس وألعاب جاهزة.', img:makeSVG('PS4 Slim 1TB','#0050a0','#0090e0','🕹️'), video:'' },
      'ps4-pro':       { title:'PS4 Pro 1TB', price:'1,999 د.م', category:'بلايستيشن', desc:'PS4 Pro بـ1TB، دعم 4K HDR مع Jailbreak.', img:makeSVG('PS4 Pro','#1a0060','#5a00cc','🕹️'), video:'' },
      'ps4-pro-2t':    { title:'PS4 Pro 2TB', price:'2,299 د.م', category:'بلايستيشن', desc:'PS4 Pro بـ2TB — أوسع تخزين وأقوى أداء.', img:makeSVG('PS4 Pro 2TB','#2a0080','#7a10e0','🕹️'), video:'' },
      'ps5-disc':      { title:'PS5 Disc 1TB', price:'3,999 د.م', category:'بلايستيشن', desc:'PS5 Disc Edition بـ1TB — حالة جديدة مع Jailbreak.', img:makeSVG('PS5 Disc','#003087','#00aeff','🎯'), video:'' },
      'ps5-digital':   { title:'PS5 Digital 1TB', price:'3,499 د.م', category:'بلايستيشن', desc:'PS5 Digital Edition بـ1TB — أرخص وأخف.', img:makeSVG('PS5 Digital','#0030a0','#00cfff','🎯'), video:'' },
      'xbox-one-s-500':{ title:'Xbox One S 500GB', price:'1,299 د.م', category:'إكس بوكس', desc:'Xbox One S بـ500GB، نظام معدل وألعاب.', img:makeSVG('Xbox One S 500','#107c10','#20c020','🎮'), video:'' },
      'xbox-one-s-1t': { title:'Xbox One S 1TB', price:'1,599 د.م', category:'إكس بوكس', desc:'Xbox One S بـ1TB — جاهز مع ألعاب أصلية.', img:makeSVG('Xbox One S 1TB','#107c10','#20c020','🎮'), video:'' },
      'xbox-one-x':    { title:'Xbox One X 1TB', price:'2,199 د.م', category:'إكس بوكس', desc:'Xbox One X بـ1TB — دعم 4K HDR واداء قوي.', img:makeSVG('Xbox One X','#105010','#20a020','🕹️'), video:'' },
      'xbox-series-s': { title:'Xbox Series S 512GB', price:'2,499 د.م', category:'إكس بوكس', desc:'Xbox Series S — سرعة تحميل SSD واجهزة الجديدة.', img:makeSVG('Series S','#107c10','#40e040','🎯'), video:'' },
      'xbox-series-x': { title:'Xbox Series X 1TB', price:'4,299 د.م', category:'إكس بوكس', desc:'Xbox Series X بـ1TB — أقوى كونسول Xbox حتى الآن.', img:makeSVG('Series X','#0a5010','#10a030','🎯'), video:'' },
      'deck-64':       { title:'Steam Deck 64GB', price:'2,999 د.م', category:'ستيم ديك', desc:'Steam Deck 64GB eMMC — جهاز الألعاب المحمول من Valve.', img:makeSVG('Steam Deck 64','#1a1a2e','#2d88ff','🎮'), video:'' },
      'deck-256':      { title:'Steam Deck 256GB', price:'3,499 د.م', category:'ستيم ديك', desc:'Steam Deck 256GB NVMe — أسرع وأكبر تخزين.', img:makeSVG('Steam Deck 256','#1a1a2e','#2d88ff','🎮'), video:'' },
      'deck-512':      { title:'Steam Deck 512GB', price:'3,999 د.م', category:'ستيم ديك', desc:'Steam Deck 512GB NVMe — الشاشة المضادة للوهج.', img:makeSVG('Steam Deck 512','#1a1a2e','#2d88ff','🎯'), video:'' },
      'nsw-v2':        { title:'Nintendo Switch V2', price:'1,899 د.م', category:'نينتندو', desc:'Nintendo Switch V2 — بطارية محسنة، Jailbreak جاهز.', img:makeSVG('Switch V2','#e60012','#ff4444','🎮'), video:'' },
      'nsw-oled':      { title:'Nintendo Switch OLED', price:'2,399 د.م', category:'نينتندو', desc:'Nintendo Switch OLED شاشة 7 بوصة — ألوان زاهية.', img:makeSVG('Switch OLED','#e60012','#ff6666','🎯'), video:'' },
      'nsw-lite':      { title:'Nintendo Switch Lite', price:'1,399 د.م', category:'نينتندو', desc:'Nintendo Switch Lite — محمول بالكامل، خفيف وصغير.', img:makeSVG('Switch Lite','#ff4444','#ff8888','🎮'), video:'' },
      'ctrl-ps4':      { title:'دراع PS4 أصلي', price:'349 د.م', category:'إكسسوار', desc:'يد تحكم DualShock 4 أصلية لـPS4.', img:makeSVG('DualShock 4','#5a00cc','#a855f7','🕹️'), video:'' },
      'ctrl-ps5':      { title:'دراع PS5 DualSense', price:'499 د.م', category:'إكسسوار', desc:'DualSense أصلي لـPS5 مع haptic feedback.', img:makeSVG('DualSense','#5a00cc','#c080ff','🕹️'), video:'' },
      'ctrl-xbox':     { title:'دراع Xbox أصلي', price:'399 د.م', category:'إكسسوار', desc:'يد تحكم Xbox Series أصلية — تتوافق مع PC أيضاً.', img:makeSVG('Xbox Controller','#107c10','#20d040','🕹️'), video:'' },
      'headset':       { title:'سماعة ألعاب', price:'649 د.م', category:'إكسسوار', desc:'سماعة احترافية مع مايكروفون وصوت محيطي 7.1.', img:makeSVG('Gaming Headset','#ff6b35','#ff9955','🎧'), video:'' },
      'chair':         { title:'كرسي ألعاب', price:'1,899 د.م', category:'إكسسوار', desc:'كرسي مريح بدعم ظهر قابل للتعديل لجلسات طويلة.', img:makeSVG('Gaming Chair','#ff6b35','#ff4400','🪑'), video:'' },
      'hdmi-cable':    { title:'كابل HDMI 4K', price:'89 د.م', category:'إكسسوار', desc:'كابل HDMI 2.1 يدعم 4K/120fps.', img:makeSVG('HDMI 4K','#ffd700','#ffaa00','🔌'), video:'' }
    };
  }

  document.addEventListener('DOMContentLoaded', initUI);
})();
