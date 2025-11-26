const PWD = '1234';

// Спочатку переважаємо товари з localStorage, інакше використовуємо default
let products = [];

// Default товари для першого запуску
const DEFAULT_PRODUCTS = [
    {id:1,name:"Чорна футболка",cat:"clothing",price:350,sizes:["XS","S","M","L","XL","XXL"],img:"",desc:"Якісна спортивна футболка"},
    {id:2,name:"Сірі джинси",cat:"clothing",price:850,sizes:["26","28","30","32","34","36"],img:"",desc:"Стильні класичні джинси"},
    {id:3,name:"Кросівки",cat:"clothing",price:1200,sizes:["36","37","38","39","40","41","42"],img:"",desc:"Комфортні спортивні кросівки"},
    {id:4,name:"iPhone 14 Pro",cat:"electronics",price:45000,sizes:["128GB","256GB","512GB"],img:"",desc:"Смартфон Apple"},
    {id:5,name:"Навушники",cat:"electronics",price:3500,sizes:["Стандартний"],img:"",desc:"Бездротові навушники"},
    {id:6,name:"Батарея",cat:"electronics",price:1800,sizes:["20000mAh"],img:"",desc:"Портативна батарея"},
    {id:7,name:"Помада",cat:"cosmetics",price:180,sizes:["Червоний","Рожевий","Нюд"],img:"",desc:"Матова помада премум"},
    {id:8,name:"Основа",cat:"cosmetics",price:450,sizes:["Light","Medium","Dark"],img:"",desc:"Тональна основа"},
    {id:9,name:"LEGO Classic",cat:"lego",price:1500,sizes:["500шт"],img:"",desc:"Класичний конструктор"},
    {id:10,name:"LEGO City",cat:"lego",price:2200,sizes:["1000шт"],img:"",desc:"Міський набір LEGO"}
];

let cart = [];
let selectedSizes = {};
let currentClothingTypeFilter = '';
let currentBrandFilter = '';
let selectedImage = '';
let currentFilter = 'clothing';
let selectedSizesForNewProduct = [];

function formatPrice(price) {
    return price.toLocaleString('uk-UA') + ' ₴';
}

function getNewId() {
    return Math.max(...products.map(p => p.id), 0) + 1;
}

function saveProducts() {
    localStorage.setItem('vcloudProducts', JSON.stringify(products));
}

function loadProducts() {
    const saved = localStorage.getItem('vcloudProducts');
    if (saved) {
        try {
            products = JSON.parse(saved);
            console.log('✅ Товари завантажені з localStorage:', products.length);
        } catch (e) {
            console.error('Error loading products:', e);
            products = [...DEFAULT_PRODUCTS];
        }
    } else {
        // Перший запуск - використовуємо default товари
        products = [...DEFAULT_PRODUCTS];
        saveProducts(); // Відразу зберігаємо
        console.log('✅ Використовуються default товари');
    }
}

function saveCart() {
    localStorage.setItem('vcloudCart', JSON.stringify(cart));
    updateCartCount();
}

function loadCart() {
    const saved = localStorage.getItem('vcloudCart');
    if (saved) {
        try {
            cart = JSON.parse(saved);
        } catch (e) {
            console.error('Error loading cart:', e);
        }
    }
    updateCartCount();
}

function updateCartCount() {
    document.getElementById('cartCount').textContent = cart.length;
}

function showToast(message, isError = false) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = isError ? 'toast error show' : 'toast show';
    console.log('🔔 Toast:', message); // Debug
    setTimeout(() => {
        toast.classList.remove('show');
    }, 4000); // Збільшимо з 3000 на 4000мс
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.add('hidden');
}

function openCart() {
    renderCart();
    document.getElementById('cart-modal').classList.remove('hidden');
}

function openAdmin() {
    document.getElementById('login-modal').classList.remove('hidden');
}

function goBack() {
    document.getElementById('admin-panel').classList.add('hidden');
    document.getElementById('catalog').classList.remove('hidden');
    renderProducts();
}

function filterBy(category) {
    currentFilter = category;
    
    // Скидаємо фільтри одягу
    document.getElementById('clothingTypeFilter').value = '';
    document.getElementById('brandFilter').value = '';
    
    // Показуємо/приховуємо фільтри для одягу
    const clothingFilters = document.getElementById('clothingFilters');
    if (category === 'clothing') {
        clothingFilters.style.display = 'block';
    } else {
        clothingFilters.style.display = 'none';
    }
    
    document.querySelectorAll('.cat-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    const buttons = document.querySelectorAll('.cat-btn');
    buttons.forEach(btn => {
        if (btn.getAttribute('onclick') === `filterBy('${category}')`) {
            btn.classList.add('active');
        }
    });
    
    renderProducts();
}

function applyClothingFilters() {
    currentClothingTypeFilter = document.getElementById('clothingTypeFilter').value;
    currentBrandFilter = document.getElementById('brandFilter').value;
    renderProducts();
}

function renderProducts() {
    const grid = document.getElementById('products-grid');
    grid.innerHTML = '';
    
    let filtered = products.filter(p => p.cat === currentFilter);
    
    // Застосовуємо фільтри для одягу (якщо це категорія clothing)
    if (currentFilter === 'clothing') {
        if (currentClothingTypeFilter) {
            filtered = filtered.filter(p => p.clothingType === currentClothingTypeFilter);
        }
        if (currentBrandFilter) {
            filtered = filtered.filter(p => p.brand === currentBrandFilter);
        }
    }
    
    if (filtered.length === 0) {
        grid.innerHTML = '<div style="grid-column: 1/-1; text-align: center; padding: 3rem; color: #aaa;">Товарів не знайдено</div>';
        return;
    }
    
    filtered.forEach(product => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.setAttribute('data-product-id', product.id);
        
        const imgSrc = product.img ? product.img : 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="280" height="280"%3E%3Crect fill="%23333" width="280" height="280"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" font-family="Arial" font-size="18" fill="%23999"%3EЗображення не завантажено%3C/text%3E%3C/svg%3E';
        
        const buyLink = `https://t.me/v_clothes?text=Мене цікавить: ${encodeURIComponent(product.name + ' - ' + formatPrice(product.price))}`;
        
        // Показуємо select ТІЛЬКИ для одягу
        const sizeSelectHTML = product.cat === 'clothing' ? `
            <select class="size-select" id="size-${product.id}" onchange="updateSelectedSize(${product.id}, this)">
                <option value="">Розмір</option>
                ${product.sizes.map(s => `<option value="${s}">${s}</option>`).join('')}
            </select>
        ` : '';
        
        card.innerHTML = `
            <div class="product-image-wrapper">
                <img src="${imgSrc}" alt="${product.name}" class="product-image" onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22280%22 height=%22280%22%3E%3Crect fill=%22%23333%22 width=%22280%22 height=%22280%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 dominant-baseline=%22middle%22 text-anchor=%22middle%22 font-family=%22Arial%22 font-size=%2218%22 fill=%22%23999%22%3EЗображення не завантажено%3C/text%3E%3C/svg%3E'">
                <div class="product-overlay"></div>
            </div>
            <div class="product-info">
                <h3 class="product-name">${product.name}</h3>
                <p class="product-desc">${product.desc.substring(0, 50)}...</p>
                <div class="product-footer">
                    <div class="product-price">${formatPrice(product.price)}</div>
                    ${sizeSelectHTML}
                </div>
                <button class="add-to-cart-btn" onclick="addToCart(${product.id})">Додати в кошик</button>
                <a href="${buyLink}" target="_blank" class="buy-direct-btn">💳 Купити</a>
            </div>
        `;
        grid.appendChild(card);
    });
}

function updateSelectedSize(productId, selectElement) {
    const size = selectElement.value;
    if (size) {
        selectedSizes[productId] = size;
    } else {
        delete selectedSizes[productId];
    }
    
    // Знаходимо кнопку в тій же карточці
    const card = selectElement.closest('.product-card');
    if (card) {
        const btn = card.querySelector('.add-to-cart-btn');
        if (btn) {
            if (size) {
                btn.classList.add('ready');
            } else {
                btn.classList.remove('ready');
            }
        }
    }
}

function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    const selectedSize = selectedSizes[productId];
    
    if (!product) {
        showToast('Товар не знайдений', true);
        return;
    }
    
    // Розмір потрібний ТІЛЬКИ для одягу
    if (product.cat === 'clothing' && !selectedSize) {
        showToast('Виберіть розмір!', true);
        return;
    }
    
    // Для non-clothing використовуємо розмір за замовчуванням
    const size = selectedSize || 'Стандартний';
    
    cart.push({
        ...product,
        size: size,
        cartId: Date.now()
    });
    
    saveCart();
    updateCartCount();
    
    // Одинакове повідомлення для всіх категорій
    const categoryEmojis = {
        clothing: '👕',
        electronics: '📱',
        cosmetics: '💄',
        lego: '🧱'
    };
    const emoji = categoryEmojis[product.cat] || '📦';
    showToast(`✅ ${emoji} "${product.name}" додано до кошика!`);
    
    // Очищуємо вибір для одягу
    if (product.cat === 'clothing') {
        const selectElement = document.getElementById(`size-${productId}`);
        if (selectElement) {
            selectElement.value = '';
        }
        delete selectedSizes[productId];
    }
}

function renderCart() {
    const cartItems = document.getElementById('cart-items');
    
    if (cart.length === 0) {
        cartItems.innerHTML = '<div class="empty-cart">🛒 Ваш кошик пуст</div>';
        return;
    }
    
    let total = 0;
    let html = '';
    
    cart.forEach((item, index) => {
        total += item.price;
        html += `
            <div class="cart-item">
                <div class="cart-item-details">
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-info">Розмір: ${item.size}</div>
                    <div class="cart-item-price">${formatPrice(item.price)}</div>
                </div>
                <button class="cart-remove" onclick="removeFromCart(${index})">✕</button>
            </div>
        `;
    });
    
    html += `
        <div class="cart-summary">
            <div class="cart-total">💰 Всього: ${formatPrice(total)}</div>
            <a href="https://t.me/v_clothes" target="_blank" class="order-btn">📤 Замовити в Telegram</a>
        </div>
    `;
    
    cartItems.innerHTML = html;
}

function removeFromCart(index) {
    cart.splice(index, 1);
    saveCart();
    renderCart();
}

document.addEventListener('DOMContentLoaded', () => {
    loadProducts();
    loadCart();
    renderProducts();
    
    // Рендеримо розміри при зміні категорії
    const categorySelect = document.getElementById('pcat');
    categorySelect.addEventListener('change', () => {
        renderSizeCheckboxes();
        // Показуємо/приховуємо поля для одягу
        const adminClothingFields = document.getElementById('adminClothingFields');
        if (categorySelect.value === 'clothing') {
            adminClothingFields.style.display = 'block';
        } else {
            adminClothingFields.style.display = 'none';
        }
    });
    
    document.getElementById('addProductForm').addEventListener('submit', (e) => {
        console.log('📝 Form submit event triggered');
        e.preventDefault();
        
        const name = document.getElementById('pname').value.trim();
        const category = document.getElementById('pcat').value;
        const price = parseInt(document.getElementById('pprice').value);
        const desc = document.getElementById('pdesc').value.trim();
        
        console.log('📝 Form values:', { name, category, price, desc });
        
        // Валідація обов'язкових полів
        if (!name) {
            console.log('❌ Name is empty');
            alert('❌ Введіть назву товару!');
            return;
        }
        if (!category) {
            alert('❌ Виберіть категорію!');
            return;
        }
        if (!price || price <= 0) {
            alert('❌ Введіть коректну ціну!');
            return;
        }
        
        // Розміри потрібні ТІЛЬКИ для одягу
        if (category === 'clothing' && selectedSizesForNewProduct.length === 0) {
            alert('❌ Виберіть розміри для одягу!');
            return;
        }
        
        if (!desc) {
            alert('❌ Введіть опис товару!');
            return;
        }
        if (!selectedImage) {
            alert('❌ Додайте зображення товару!');
            return;
        }
        
        // Для не-одягу автоматично додаємо стандартний розмір
        const sizes = category === 'clothing' ? [...selectedSizesForNewProduct] : ['Стандартний'];
        
        // Додаємо clothingType та brand для одягу
        const clothingType = category === 'clothing' ? document.getElementById('pclothingType').value : null;
        const brand = category === 'clothing' ? document.getElementById('pbrand').value : null;
        
        const newProduct = {
            id: getNewId(),
            name: name,
            cat: category,
            price: price,
            sizes: sizes,
            img: selectedImage,
            desc: desc,
            clothingType: clothingType,
            brand: brand
        };
        
        products.push(newProduct);
        
        saveProducts();
        
        // Очищення форми
        document.getElementById('addProductForm').reset();
        selectedImage = '';
        selectedSizesForNewProduct = [];
        document.getElementById('imgprev').style.display = 'none';
        document.getElementById('imgup').classList.remove('has-image');
        document.getElementById('sizeCheckboxes').innerHTML = '';
        document.getElementById('pclothingType').value = '';
        document.getElementById('pbrand').value = '';
        document.getElementById('adminClothingFields').style.display = 'none';
        
        // Очищення input файлу
        document.getElementById('csvFile').value = '';
        
        renderProductsList();
        renderProducts();
        
        // Детальне повідомлення про додавання
        const categoryNames = {
            clothing: '👕 Одяг',
            electronics: '📱 Техніка',
            cosmetics: '💄 Косметика',
            lego: '🧱 LEGO'
        };
        const successMessage = `✅ "${name}" додано!\n${categoryNames[category]} • ${formatPrice(price)}`;
        showToast(successMessage);
        
        // Показуємо красиве модальне вікно успіху
        console.log('✅ ТОВАР УСПІШНО ДОДАНО:', { name, category, price });
        
        // Заповнюємо модальне вікно деталями товару
        document.getElementById('successTitle').textContent = '✅ Товар успішно додано!';
        const successDetails = document.getElementById('successDetails');
        successDetails.innerHTML = `
            <div class="success-detail-item"><strong>Назва:</strong> ${name}</div>
            <div class="success-detail-item"><strong>Категорія:</strong> ${categoryNames[category]}</div>
            <div class="success-detail-item"><strong>Ціна:</strong> ${formatPrice(price)}</div>
        `;
        
        // Відкриваємо модальне вікно успіху
        document.getElementById('success-modal').classList.remove('hidden');
    });
    
    document.getElementById('loginForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const password = document.getElementById('psw').value;
        
        if (password === PWD) {
            closeModal('login-modal');
            document.getElementById('catalog').classList.add('hidden');
            document.getElementById('admin-panel').classList.remove('hidden');
            renderProductsList();
        } else {
            showToast('❌ Невірний пароль!', true);
        }
    });
    
    const uploadArea = document.getElementById('imgup');
    const fileInput = document.getElementById('imgfile');
    const imgPreview = document.getElementById('imgprev');
    
    uploadArea.addEventListener('click', () => fileInput.click());
    
    function handleFile(file) {
        if (!file.type.startsWith('image/')) {
            showToast('Тільки зображення!', true);
            return;
        }
        
        const reader = new FileReader();
        reader.onload = (e) => {
            selectedImage = e.target.result;
            imgPreview.src = selectedImage;
            imgPreview.style.display = 'block';
            uploadArea.classList.add('has-image');
        };
        reader.readAsDataURL(file);
    }
    
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.classList.add('dragover');
    });
    
    uploadArea.addEventListener('dragleave', () => {
        uploadArea.classList.remove('dragover');
    });
    
    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.classList.remove('dragover');
        const file = e.dataTransfer.files[0];
        if (file) handleFile(file);
    });
    
    fileInput.addEventListener('change', (e) => {
        if (e.target.files[0]) {
            handleFile(e.target.files[0]);
        }
    });
});

function renderProductsList() {
    const list = document.getElementById('products-list');
    
    if (products.length === 0) {
        list.innerHTML = '<div style="text-align: center; color: #aaa; padding: 2rem;">Немає товарів</div>';
        return;
    }
    
    list.innerHTML = products.map(p => `
        <div class="product-item">
            <div class="product-item-info">
                <div class="product-item-name">${p.name}</div>
                <div class="product-item-price">${formatPrice(p.price)}</div>
            </div>
            <button class="delete-btn" onclick="deleteProduct(${p.id})">🗑 Видалити</button>
        </div>
    `).join('');
}

function deleteProduct(productId) {
    if (!confirm('Ви впевнені, що хочете видалити цей товар?')) {
        return;
    }
    
    products = products.filter(p => p.id !== productId);
    saveProducts();
    
    // Перезагружаємо сторінку, щоб все оновилося
    location.reload();
}

function renderSizeCheckboxes() {
    const container = document.getElementById('sizeCheckboxes');
    const categorySelect = document.getElementById('pcat');
    const category = categorySelect.value;
    
    // Розміри ТІЛЬКИ для одягу
    const sizeOptions = {
        clothing: ['XS', 'S', 'M', 'L', 'XL', 'XXL', '26', '28', '30', '32', '34', '36', '37', '38', '39', '40', '41', '42']
    };
    
    // Для інших категорій показуємо порожнє поле
    if (!category) {
        container.innerHTML = '';
        return;
    }
    
    if (category === 'clothing') {
        const sizes = [...new Set(sizeOptions[category])]; // Видаляємо дублікати
        container.innerHTML = sizes.map(size => `
            <label class="size-checkbox">
                <input type="checkbox" value="${size}" onchange="toggleSize('${size}')">
                <span>${size}</span>
            </label>
        `).join('');
    } else {
        // Для інших категорій схематично додаємо один розмір за замовчуванням
        container.innerHTML = `
            <label class="size-checkbox">
                <input type="checkbox" value="Стандартний" onchange="toggleSize('Стандартний')" checked>
                <span>Стандартний</span>
            </label>
        `;
        // Автоматично додаємо розмір
        selectedSizesForNewProduct = ['Стандартний'];
    }
}

function toggleSize(size) {
    const checkbox = event.target;
    if (checkbox.checked) {
        if (!selectedSizesForNewProduct.includes(size)) {
            selectedSizesForNewProduct.push(size);
        }
    } else {
        selectedSizesForNewProduct = selectedSizesForNewProduct.filter(s => s !== size);
    }
}

function importFromCSV() {
    const fileInput = document.getElementById('csvFile');
    const file = fileInput.files[0];
    
    if (!file) {
        showToast('❌ Виберіть CSV файл!', true);
        return;
    }
    
    const reader = new FileReader();
    reader.onload = (event) => {
        try {
            const csv = event.target.result;
            const lines = csv.split('\n').filter(line => line.trim());
            let importedCount = 0;
            let errorCount = 0;
            
            lines.forEach((line, index) => {
                const parts = line.split(',').map(p => p.trim());
                
                if (parts.length < 5) {
                    errorCount++;
                    return;
                }
                
                const [name, category, price, sizes, desc] = parts;
                
                // Валідація
                if (!name || !category || !price || !sizes || !desc) {
                    errorCount++;
                    return;
                }
                
                const priceNum = parseInt(price);
                if (isNaN(priceNum) || priceNum <= 0) {
                    errorCount++;
                    return;
                }
                
                // Перевірка категорії
                const validCategories = ['clothing', 'electronics', 'cosmetics', 'lego'];
                if (!validCategories.includes(category)) {
                    errorCount++;
                    return;
                }
                
                // Розбір розмірів
                const sizeArray = sizes.split(';').map(s => s.trim()).filter(s => s.length > 0);
                if (sizeArray.length === 0) {
                    errorCount++;
                    return;
                }
                
                // Додавання товару БЕЗ ФОТО
                products.push({
                    id: getNewId(),
                    name: name,
                    cat: category,
                    price: priceNum,
                    sizes: sizeArray,
                    img: '', // Без фото
                    desc: desc
                });
                
                importedCount++;
            });
            
            if (importedCount > 0) {
                saveProducts();
                renderProductsList();
                renderProducts();
                showToast(`✅ Імпортовано ${importedCount} товарів!`);
            }
            
            if (errorCount > 0) {
                showToast(`⚠️ ${errorCount} рядків пропущено через помилки!`, true);
            }
            
            // Очищаємо input
            fileInput.value = '';
        } catch (error) {
            showToast('❌ Помилка при імпорті CSV!', true);
            console.error('CSV Import Error:', error);
        }
    };
    
    reader.readAsText(file);
}

window.filterBy = filterBy;
window.addToCart = addToCart;
window.removeFromCart = removeFromCart;
window.deleteProduct = deleteProduct;
window.openCart = openCart;
window.openAdmin = openAdmin;
window.goBack = goBack;
window.closeModal = closeModal;
window.updateSelectedSize = updateSelectedSize;
window.renderSizeCheckboxes = renderSizeCheckboxes;
window.toggleSize = toggleSize;
window.importFromCSV = importFromCSV;
