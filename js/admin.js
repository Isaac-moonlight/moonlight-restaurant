// ============================================================
// ADMIN - Logique d'administration (connexion, CRUD menu, événement)
// ============================================================

document.addEventListener('DOMContentLoaded', function() {
    // --- CONSTANTES ---
    const ADMIN_PASSWORD = 'Moonlight2026'; // Changez ce mot de passe !
    const SESSION_KEY = 'moonlightAdminSession';

    // --- ÉLÉMENTS DOM ---
    const loginScreen = document.getElementById('loginScreen');
    const dashboard = document.getElementById('dashboard');
    const loginBtn = document.getElementById('loginBtn');
    const loginError = document.getElementById('loginError');
    const passwordInput = document.getElementById('adminPassword');
    const logoutBtn = document.getElementById('logoutBtn');
    const adminStatus = document.getElementById('adminStatus');

    // Événement
    const eventForm = document.getElementById('eventForm');
    const eventBadgeInput = document.getElementById('eventBadgeInput');
    const eventTitleInput = document.getElementById('eventTitleInput');
    const eventDateInput = document.getElementById('eventDateInput');
    const eventDescInput = document.getElementById('eventDescInput');
    const eventImageInput = document.getElementById('eventImageInput');
    const eventImagePreview = document.getElementById('eventImagePreview');

    // Menu
    const addItemForm = document.getElementById('addItemForm');
    const itemName = document.getElementById('itemName');
    const itemPrice = document.getElementById('itemPrice');
    const itemCategory = document.getElementById('itemCategory');
    const itemDesc = document.getElementById('itemDesc');
    const itemImage = document.getElementById('itemImage');
    const itemImagePreview = document.getElementById('itemImagePreview');
    const menuList = document.getElementById('menuList');

    // ============================================================
    // GESTION DE SESSION - CORRECTION ICI
    // ============================================================
    function isAuthenticated() {
        return getStorage(SESSION_KEY, false) === true;
    }

    function setSession(value) {
        setStorage(SESSION_KEY, value);
    }

    function logout() {
        removeStorage(SESSION_KEY);
        // Masquer le dashboard, afficher l'écran de connexion
        dashboard.style.display = 'none';
        loginScreen.style.display = 'flex';
        passwordInput.value = '';
        loginError.classList.remove('visible');
    }

    // ============================================================
    // AUTHENTIFICATION
    // ============================================================
    function handleLogin() {
        const pwd = passwordInput.value.trim();
        if (pwd === ADMIN_PASSWORD) {
            setSession(true);
            loginError.classList.remove('visible');
            showDashboard();
        } else {
            loginError.classList.add('visible');
            setTimeout(() => loginError.classList.remove('visible'), 3000);
        }
    }

    loginBtn.addEventListener('click', handleLogin);
    passwordInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') handleLogin();
    });

    logoutBtn.addEventListener('click', logout);

    // ============================================================
    // AFFICHAGE DASHBOARD (UNIQUEMENT SI AUTHENTIFIÉ)
    // ============================================================
    function showDashboard() {
        loginScreen.style.display = 'none';
        dashboard.style.display = 'block';
        adminStatus.textContent = '✅ Admin';
        // Supprimer le message de lecture seule s'il existe
        const readonlyMsg = document.querySelector('.readonly-msg');
        if (readonlyMsg) readonlyMsg.remove();
        document.querySelector('.admin-wrapper').classList.remove('readonly-mode');
        loadEventData();
        loadMenuData();
    }

    // ============================================================
    // FONCTION DE CHARGEMENT (sans le mode lecture seule)
    // ============================================================
    function loadEventData() {
        const data = getStorage('moonlightEvent', {
            badge: 'Événement de la semaine',
            title: 'Soirée <span class="highlight">Afrobeat</span> &amp; Grillades',
            date: 'Samedi 4 Septembre 2026 · À partir de 20h',
            desc: 'Ambiance garantie avec DJ Kaysha, menu spécial grillades à volonté, et cocktail d\'accueil offert.',
            image: ''
        });
        eventBadgeInput.value = data.badge || '';
        eventTitleInput.value = data.title || '';
        eventDateInput.value = data.date || '';
        eventDescInput.value = data.desc || '';
        if (data.image) {
            eventImagePreview.innerHTML = `<img src="${data.image}" /><button class="remove-img" data-target="eventImage">×</button>`;
        } else {
            eventImagePreview.innerHTML = '';
        }
    }

    function loadMenuData() {
        const items = getStorage('moonlightMenu', []);
        if (!items.length) {
            menuList.innerHTML = '<p style="color:var(--text-secondary);">Aucun article. Ajoutez-en un !</p>';
            return;
        }
        menuList.innerHTML = items.map(item => `
            <div class="menu-list-item" data-id="${item.id}">
                <img src="${item.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=300'}" alt="${item.name}" />
                <div class="item-name">${item.name}</div>
                <div class="item-category">${item.category}</div>
                <div class="item-price">${formatPrice(item.price)}</div>
                <div class="item-desc" style="font-size:0.85rem;color:var(--text-secondary);">${item.desc || ''}</div>
                <div class="item-actions">
                    <button class="edit-btn" data-id="${item.id}"><i class="fas fa-edit"></i> Modifier</button>
                    <button class="delete-btn" data-id="${item.id}"><i class="fas fa-trash"></i> Supprimer</button>
                </div>
                <div class="edit-form-container" data-id="${item.id}"></div>
            </div>
        `).join('');

        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const id = parseInt(this.dataset.id);
                if (confirm('Supprimer cet article ?')) {
                    deleteMenuItem(id);
                }
            });
        });

        document.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', function() {
                const id = parseInt(this.dataset.id);
                toggleEditForm(id);
            });
        });
    }

    // --- CRUD MENU (inchangé) ---
    function getMenu() {
        return getStorage('moonlightMenu', []);
    }

    function saveMenu(items) {
        setStorage('moonlightMenu', items);
    }

    function addMenuItem(name, price, category, desc, image) {
        const items = getMenu();
        const newItem = {
            id: generateId(),
            name: name.trim(),
            price: parseInt(price),
            category: category,
            desc: desc.trim(),
            image: image || ''
        };
        items.push(newItem);
        saveMenu(items);
        loadMenuData();
        showToast('Article ajouté avec succès !', 'success');
    }

    function deleteMenuItem(id) {
        let items = getMenu();
        items = items.filter(item => item.id !== id);
        saveMenu(items);
        loadMenuData();
        showToast('Article supprimé.', 'warning');
    }

    function updateMenuItem(id, name, price, category, desc, image) {
        let items = getMenu();
        const index = items.findIndex(item => item.id === id);
        if (index !== -1) {
            items[index].name = name.trim();
            items[index].price = parseInt(price);
            items[index].category = category;
            items[index].desc = desc.trim();
            if (image) items[index].image = image;
            saveMenu(items);
            loadMenuData();
            showToast('Article modifié avec succès !', 'success');
        }
    }

    function toggleEditForm(id) {
        const container = document.querySelector(`.edit-form-container[data-id="${id}"]`);
        if (container.querySelector('.edit-form')) {
            container.innerHTML = '';
            return;
        }
        const items = getMenu();
        const item = items.find(i => i.id === id);
        if (!item) return;

        container.innerHTML = `
            <div class="edit-form">
                <div class="form-row">
                    <div class="form-group">
                        <label>Nom</label>
                        <input type="text" class="edit-name" value="${item.name}" />
                    </div>
                    <div class="form-group">
                        <label>Prix (CFA)</label>
                        <input type="number" class="edit-price" value="${item.price}" />
                    </div>
                </div>
                <div class="form-row">
                    <div class="form-group">
                        <label>Catégorie</label>
                        <select class="edit-category">
                            <option value="entrees" ${item.category === 'entrees' ? 'selected' : ''}>Entrées</option>
                            <option value="plats" ${item.category === 'plats' ? 'selected' : ''}>Plats</option>
                            <option value="grillades" ${item.category === 'grillades' ? 'selected' : ''}>Grillades</option>
                            <option value="desserts" ${item.category === 'desserts' ? 'selected' : ''}>Desserts</option>
                            <option value="boissons" ${item.category === 'boissons' ? 'selected' : ''}>Boissons</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Image</label>
                        <input type="file" class="edit-image" accept="image/*" />
                        <div class="image-preview edit-image-preview">
                            ${item.image ? `<img src="${item.image}" />` : ''}
                        </div>
                    </div>
                </div>
                <div class="form-group">
                    <label>Description</label>
                    <input type="text" class="edit-desc" value="${item.desc || ''}" />
                </div>
                <div class="edit-actions">
                    <button class="save-edit" data-id="${id}">Sauvegarder</button>
                    <button class="cancel-edit" data-id="${id}">Annuler</button>
                </div>
            </div>
        `;

        container.querySelector('.save-edit').addEventListener('click', function() {
            const id = parseInt(this.dataset.id);
            const form = this.closest('.edit-form');
            const name = form.querySelector('.edit-name').value;
            const price = form.querySelector('.edit-price').value;
            const category = form.querySelector('.edit-category').value;
            const desc = form.querySelector('.edit-desc').value;
            const imageFile = form.querySelector('.edit-image').files[0];

            if (!name || !price) {
                showToast('Nom et prix sont requis.', 'error');
                return;
            }

            if (imageFile) {
                compressImage(imageFile, 300, 0.7).then(base64 => {
                    updateMenuItem(id, name, price, category, desc, base64);
                });
            } else {
                updateMenuItem(id, name, price, category, desc, null);
            }
        });

        container.querySelector('.cancel-edit').addEventListener('click', function() {
            container.innerHTML = '';
        });

        const editImageInput = container.querySelector('.edit-image');
        const editPreview = container.querySelector('.edit-image-preview');
        editImageInput.addEventListener('change', function() {
            if (this.files && this.files[0]) {
                const reader = new FileReader();
                reader.onload = e => {
                    editPreview.innerHTML = `<img src="${e.target.result}" />`;
                };
                reader.readAsDataURL(this.files[0]);
            }
        });
    }

    // --- SAUVEGARDE ÉVÉNEMENT ---
    function saveEvent(badge, title, date, desc, image) {
        const eventData = { badge, title, date, desc, image };
        setStorage('moonlightEvent', eventData);
        showToast('Événement enregistré avec succès !', 'success');
    }

    // --- ÉVÉNEMENTS FORMULAIRES ---
    addItemForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        if (!isAuthenticated()) {
            showToast('Vous devez être connecté pour ajouter un article.', 'error');
            return;
        }
        const name = itemName.value.trim();
        const price = itemPrice.value.trim();
        const category = itemCategory.value;
        const desc = itemDesc.value.trim();
        const imageFile = itemImage.files[0];

        if (!name || !price) {
            showToast('Nom et prix sont requis.', 'error');
            return;
        }

        let imageBase64 = '';
        if (imageFile) {
            imageBase64 = await compressImage(imageFile, 300, 0.7);
        }
        addMenuItem(name, price, category, desc, imageBase64);
        addItemForm.reset();
        itemImagePreview.innerHTML = '';
    });

    eventForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        if (!isAuthenticated()) {
            showToast('Vous devez être connecté pour modifier l\'événement.', 'error');
            return;
        }
        const badge = eventBadgeInput.value.trim();
        const title = eventTitleInput.value.trim();
        const date = eventDateInput.value.trim();
        const desc = eventDescInput.value.trim();
        const imageFile = eventImageInput.files[0];

        let imageBase64 = '';
        if (imageFile) {
            imageBase64 = await compressImage(imageFile, 1200, 0.7);
        } else {
            const current = getStorage('moonlightEvent', {});
            if (current.image) imageBase64 = current.image;
        }
        saveEvent(badge, title, date, desc, imageBase64);
        loadEventData();
    });

    // --- APERÇU IMAGE ---
    itemImage.addEventListener('change', function() {
        if (this.files && this.files[0]) {
            const reader = new FileReader();
            reader.onload = e => {
                itemImagePreview.innerHTML = `<img src="${e.target.result}" /><button class="remove-img" data-target="itemImage">×</button>`;
            };
            reader.readAsDataURL(this.files[0]);
        }
    });

    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('remove-img')) {
            const target = e.target.dataset.target;
            if (target === 'itemImage') {
                itemImage.value = '';
                itemImagePreview.innerHTML = '';
            } else if (target === 'eventImage') {
                eventImageInput.value = '';
                eventImagePreview.innerHTML = '';
                const event = getStorage('moonlightEvent', {});
                delete event.image;
                setStorage('moonlightEvent', event);
            }
        }
    });

    // ============================================================
    // INITIALISATION - CORRECTION ICI
    // ============================================================
    // On masque le dashboard par défaut
    dashboard.style.display = 'none';
    loginScreen.style.display = 'flex';

    // Si une session existe, on affiche le dashboard
    if (isAuthenticated()) {
        showDashboard();
    }
    // Sinon, on reste sur l'écran de connexion
});