// ============================================================
// MAIN - Logique du site public (panier, filtres, mode nuit, triple-clic)
// ============================================================

document.addEventListener('DOMContentLoaded', function() {
    // --- ÉLÉMENTS DOM ---
    const menuGrid = document.getElementById('menuGrid');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const cartBody = document.getElementById('cartBody');
    const cartTotalPrice = document.getElementById('cartTotalPrice');
    const cartBadge = document.getElementById('cartBadgeMobile');
    const cartFloating = document.getElementById('cartFloating');
    const cartClear = document.getElementById('cartClear');
    const cartOrderBtn = document.getElementById('cartOrderBtn');
    const nightToggle = document.getElementById('nightModeToggle');
    const hamburger = document.getElementById('hamburger');
    const nav = document.getElementById('mainNav');
    const shareBtn = document.getElementById('shareLocationBtn');

    // --- DONNÉES ---
    let menu = getStorage('moonlightMenu', []);
    let eventData = getStorage('moonlightEvent', null);
    let cart = getStorage('moonlightCart', []);

    // --- CHARGEMENT DES DONNÉES PAR DÉFAUT (si vides) ---
    if (!menu.length) {
        menu = [
            { id: 1, name: 'Bruschetta', category: 'entrees', price: 2500, desc: 'Pain grillé, tomates, basilic, huile d\'olive', image: 'https://images.unsplash.com/photo-1572695157366-5e585ab2b69a?w=300' },
            { id: 2, name: 'Salade César', category: 'entrees', price: 3000, desc: 'Laitue, poulet, parmesan, croûtons', image: 'https://images.unsplash.com/photo-1550304943-4f24f54ddde9?w=300' },
            { id: 3, name: 'Poulet Divin', category: 'plats', price: 5500, desc: 'Mariné 24h, grillé, sauce secrète', image: 'https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?w=300' },
            { id: 4, name: 'Spaghetti Carbonara', category: 'plats', price: 4500, desc: 'Pâtes, œuf, pancetta, parmesan', image: 'https://images.unsplash.com/photo-1645112411342-9669d34b7b0f?w=300' },
            { id: 5, name: 'Mix Grillade', category: 'grillades', price: 7500, desc: 'Assortiment de viandes grillées', image: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=300' },
            { id: 6, name: 'Brochettes de Boeuf', category: 'grillades', price: 6000, desc: 'Bœuf tendre, légumes', image: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=300' },
            { id: 7, name: 'Tiramisu', category: 'desserts', price: 3000, desc: 'Mascarpone, café, cacao', image: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=300' },
            { id: 8, name: 'Fondant au Chocolat', category: 'desserts', price: 2800, desc: 'Cœur coulant, glace vanille', image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=300' },
            { id: 9, name: 'Mojito', category: 'boissons', price: 2000, desc: 'Rhum, menthe, citron vert', image: 'https://images.unsplash.com/photo-1556855810-ac404aa91e85?w=300' },
            { id: 10, name: 'Jus de Bissap', category: 'boissons', price: 1200, desc: 'Hibiscus, gingembre, sucre', image: 'https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=300' },
        ];
        setStorage('moonlightMenu', menu);
    }

    if (!eventData) {
        eventData = {
            badge: 'Événement de la semaine',
            title: 'Soirée <span class="highlight">Afrobeat</span> &amp; Grillades',
            date: 'Samedi 4 Septembre 2026 · À partir de 20h',
            desc: 'Ambiance garantie avec DJ Kaysha, menu spécial grillades à volonté, et cocktail d\'accueil offert. Réservation recommandée.',
            image: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?w=1200'
        };
        setStorage('moonlightEvent', eventData);
    }

    // --- AFFICHAGE DE L'ÉVÉNEMENT ---
    function renderEvent() {
        const data = getStorage('moonlightEvent', eventData);
        document.getElementById('eventBadge').textContent = data.badge || 'Événement';
        document.getElementById('eventTitle').innerHTML = data.title || 'Soirée spéciale';
        document.getElementById('eventDate').innerHTML = `<i class="fas fa-clock"></i> ${data.date || ''}`;
        document.getElementById('eventDesc').textContent = data.desc || '';
        const hero = document.getElementById('hero');
        if (data.image) {
            hero.style.backgroundImage = `url('${data.image}')`;
        }
    }
    renderEvent();

    // --- AFFICHAGE DU MENU ---
    function renderMenu(filter = 'all') {
        const items = getStorage('moonlightMenu', menu);
        const filtered = filter === 'all' ? items : items.filter(item => item.category === filter);
        if (!filtered.length) {
            menuGrid.innerHTML = `<p style="grid-column:1/-1; text-align:center; color:var(--text-secondary);">Aucun article dans cette catégorie.</p>`;
            return;
        }
        menuGrid.innerHTML = filtered.map(item => `
            <div class="menu-card" data-id="${item.id}">
                <img src="${item.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=300'}" alt="${item.name}" loading="lazy" />
                <div class="menu-card-body">
                    <h3>${item.name}</h3>
                    <div class="price">${formatPrice(item.price)}</div>
                    <div class="desc">${item.desc || ''}</div>
                    <div class="menu-card-actions">
                        <div class="qty-control">
                            <button class="qty-minus" data-id="${item.id}">-</button>
                            <span class="qty-value" data-id="${item.id}">1</span>
                            <button class="qty-plus" data-id="${item.id}">+</button>
                        </div>
                        <button class="btn-add" data-id="${item.id}">Ajouter</button>
                    </div>
                </div>
            </div>
        `).join('');

        // Événements pour les quantités et l'ajout
        document.querySelectorAll('.qty-minus').forEach(btn => {
            btn.addEventListener('click', function() {
                const id = parseInt(this.dataset.id);
                const span = document.querySelector(`.qty-value[data-id="${id}"]`);
                let val = parseInt(span.textContent);
                if (val > 1) span.textContent = val - 1;
            });
        });
        document.querySelectorAll('.qty-plus').forEach(btn => {
            btn.addEventListener('click', function() {
                const id = parseInt(this.dataset.id);
                const span = document.querySelector(`.qty-value[data-id="${id}"]`);
                let val = parseInt(span.textContent);
                span.textContent = val + 1;
            });
        });
        document.querySelectorAll('.btn-add').forEach(btn => {
            btn.addEventListener('click', function() {
                const id = parseInt(this.dataset.id);
                const qtySpan = document.querySelector(`.qty-value[data-id="${id}"]`);
                const qty = parseInt(qtySpan.textContent);
                addToCart(id, qty);
            });
        });
    }

    // --- PANIER ---
    function addToCart(id, qty) {
        const items = getStorage('moonlightMenu', menu);
        const item = items.find(i => i.id === id);
        if (!item) return;
        let cartItems = getStorage('moonlightCart', []);
        const existing = cartItems.find(i => i.id === id);
        if (existing) {
            existing.qty += qty;
        } else {
            cartItems.push({ ...item, qty });
        }
        setStorage('moonlightCart', cartItems);
        renderCart();
        showToast(`${item.name} (×${qty}) ajouté au panier`, 'success');
    }

    function removeFromCart(id) {
        let cartItems = getStorage('moonlightCart', []);
        cartItems = cartItems.filter(i => i.id !== id);
        setStorage('moonlightCart', cartItems);
        renderCart();
        showToast('Article retiré du panier', 'warning');
    }

    function clearCart() {
        if (confirm('Vider le panier ?')) {
            setStorage('moonlightCart', []);
            renderCart();
            showToast('Panier vidé', 'warning');
        }
    }

    function renderCart() {
        const cartItems = getStorage('moonlightCart', []);
        const total = cartItems.reduce((sum, i) => sum + i.price * i.qty, 0);
        const count = cartItems.reduce((sum, i) => sum + i.qty, 0);

        cartBadge.textContent = count;
        cartTotalPrice.textContent = formatPrice(total);

        if (!cartItems.length) {
            cartBody.innerHTML = `<p class="cart-empty">Votre panier est vide.</p>`;
            return;
        }
        cartBody.innerHTML = cartItems.map(item => `
            <div class="cart-item">
                <div class="cart-item-info">
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-qty">×${item.qty}</div>
                </div>
                <div class="cart-item-price">${formatPrice(item.price * item.qty)}</div>
                <button class="cart-item-remove" data-id="${item.id}"><i class="fas fa-times"></i></button>
            </div>
        `).join('');

        document.querySelectorAll('.cart-item-remove').forEach(btn => {
            btn.addEventListener('click', function() {
                removeFromCart(parseInt(this.dataset.id));
            });
        });
    }

    // --- COMMANDE WHATSAPP ---
    function generateWhatsAppMessage() {
        const cartItems = getStorage('moonlightCart', []);
        if (!cartItems.length) {
            showToast('Votre panier est vide', 'error');
            return;
        }
        const total = cartItems.reduce((sum, i) => sum + i.price * i.qty, 0);
        let msg = '🍽️ *Ma commande Moonlight* 🍽️\n\n';
        cartItems.forEach(i => {
            msg += `• ${i.name} ×${i.qty} = ${formatPrice(i.price * i.qty)}\n`;
        });
        msg += `\n📦 *Total : ${formatPrice(total)}*\n`;
        msg += `\n📍 *Adresse :* Dan la von Enface Agence administrative MTN Calavi, Abomey Calavi\n`;
        msg += `📞 *Téléphone :* 01 41 90 77 77\n`;
        msg += `\nMerci ! 🥂`;
        return encodeURIComponent(msg);
    }

    function sendWhatsAppOrder() {
        const msg = generateWhatsAppMessage();
        if (!msg) return;
        const phone = '2290141907777';
        window.open(`https://wa.me/${phone}?text=${msg}`, '_blank');
    }

    // --- FILTRES ---
    filterBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            filterBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            renderMenu(this.dataset.filter);
        });
    });

    // --- MODE NUIT ---
    nightToggle.addEventListener('click', function() {
        document.body.classList.toggle('night-mode');
        const icon = this.querySelector('i');
        if (document.body.classList.contains('night-mode')) {
            icon.className = 'fas fa-sun';
            showToast('Mode Nightclub activé 🌙', 'success');
        } else {
            icon.className = 'fas fa-moon';
            showToast('Mode Bar & Restaurant activé ☀️', 'success');
        }
    });

    // --- HAMBURGER MOBILE ---
    hamburger.addEventListener('click', function() {
        nav.classList.toggle('open');
    });

    // --- TRIPLE-CLIC SUR LE LOGO (ACCÈS ADMIN SECRET) ---
    const logo = document.getElementById('secretAdminLink');
    let clickCount = 0;
    let timer = null;
    logo.addEventListener('click', function(e) {
        clickCount++;
        if (clickCount === 1) {
            timer = setTimeout(() => { clickCount = 0; }, 600);
        } else if (clickCount === 3) {
            clearTimeout(timer);
            clickCount = 0;
            // Rediriger vers l'admin (nom du fichier à modifier par l'utilisateur)
            // Par défaut on utilise admin.html, mais vous le renommerez
            window.location.href = 'moonlight-41907777.html';
        }
    });

    // --- PARTAGER LA LOCALISATION ---
    shareBtn.addEventListener('click', function() {
        const url = 'https://maps.google.com/maps?q=6.4602294,2.355331';
        if (navigator.share) {
            navigator.share({
                title: 'Moonlight Bar & Restaurant',
                text: 'Venez nous rejoindre !',
                url: url
            }).catch(() => {});
        } else {
            navigator.clipboard.writeText(url).then(() => {
                showToast('Lien Google Maps copié !', 'success');
            }).catch(() => {
                showToast('Impossible de copier le lien', 'error');
            });
        }
    });

    // --- VIDER LE PANIER ---
    cartClear.addEventListener('click', clearCart);

    // --- COMMANDER ---
    cartOrderBtn.addEventListener('click', sendWhatsAppOrder);

    // --- INITIALISATION ---
    renderMenu('all');
    renderCart();
});
