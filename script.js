// Dados dos produtos (simulando um JSON)
const products = [
    {
        id: 1,
        name: "Maçã Gala",
        description: "Maçã fresca e suculenta",
        price: 5.99,
        category: "frutas",
        image: "https://via.placeholder.com/250x200?text=Maçã"
    },
    {
        id: 2,
        name: "Refrigerante Coca-Cola",
        description: "Refrigerante de cola 2L",
        price: 8.50,
        category: "bebidas",
        image: "https://via.placeholder.com/250x200?text=Coca-Cola"
    },
    {
        id: 3,
        name: "Detergente Omo",
        description: "Detergente para roupas 1kg",
        price: 12.99,
        category: "limpeza",
        image: "https://via.placeholder.com/250x200?text=Detergente"
    },
    {
        id: 4,
        name: "Pizza Congelada",
        description: "Pizza de calabresa congelada",
        price: 15.00,
        category: "congelados",
        image: "https://via.placeholder.com/250x200?text=Pizza"
    },
    {
        id: 5,
        name: "Pão Francês",
        description: "Pão francês fresquinho",
        price: 0.50,
        category: "padaria",
        image: "https://via.placeholder.com/250x200?text=Pão"
    },
    {
        id: 6,
        name: "Banana Prata",
        description: "Banana prata madura",
        price: 3.99,
        category: "frutas",
        image: "https://via.placeholder.com/250x200?text=Banana"
    },
    {
        id: 7,
        name: "Cerveja Brahma",
        description: "Cerveja pilsen 350ml",
        price: 4.50,
        category: "bebidas",
        image: "https://via.placeholder.com/250x200?text=Cerveja"
    },
    {
        id: 8,
        name: "Sabão em Pó",
        description: "Sabão em pó para lavar roupas",
        price: 9.99,
        category: "limpeza",
        image: "https://via.placeholder.com/250x200?text=Sabão"
    }
];

// Estado do carrinho
let cart = [];
let currentFilter = 'all';
let currentSort = 'name';

// Elementos DOM
const productGrid = document.getElementById('productGrid');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const sortSelect = document.getElementById('sortSelect');
const cartIcon = document.getElementById('cartIcon');
const cartSidebar = document.getElementById('cartSidebar');
const closeCart = document.getElementById('closeCart');
const cartItems = document.getElementById('cartItems');
const subtotalEl = document.getElementById('subtotal');
const totalEl = document.getElementById('total');
const cartCount = document.getElementById('cartCount');
const toast = document.getElementById('toast');
const toastMessage = document.getElementById('toastMessage');

// Função para renderizar produtos
function renderProducts(productsToRender) {
    // Ordenar produtos
    let sortedProducts = [...productsToRender];
    switch (currentSort) {
        case 'price-low':
            sortedProducts.sort((a, b) => a.price - b.price);
            break;
        case 'price-high':
            sortedProducts.sort((a, b) => b.price - a.price);
            break;
        case 'name':
        default:
            sortedProducts.sort((a, b) => a.name.localeCompare(b.name));
            break;
    }

    productGrid.innerHTML = '';
    sortedProducts.forEach((product, index) => {
        const productCard = document.createElement('div');
        productCard.className = 'product-card';
        productCard.style.animationDelay = `${index * 0.1}s`;
        productCard.innerHTML = `
            <img src="${product.image}" alt="${product.name}" loading="lazy">
            <div class="product-info">
                <h3>${product.name}</h3>
                <p>${product.description}</p>
                <div class="product-price">R$ ${product.price.toFixed(2)}</div>
                <button class="add-to-cart" data-id="${product.id}">Adicionar ao Carrinho</button>
            </div>
        `;
        productGrid.appendChild(productCard);
    });
}

// Função para filtrar produtos
function filterProducts(category) {
    currentFilter = category;
    let filteredProducts = products;
    if (category !== 'all') {
        filteredProducts = products.filter(product => product.category === category);
    }
    renderProducts(filteredProducts);
}

// Função para pesquisar produtos
function searchProducts(query) {
    let filteredProducts = products;
    if (currentFilter !== 'all') {
        filteredProducts = products.filter(product => product.category === currentFilter);
    }
    const searchedProducts = filteredProducts.filter(product =>
        product.name.toLowerCase().includes(query.toLowerCase()) ||
        product.description.toLowerCase().includes(query.toLowerCase())
    );
    renderProducts(searchedProducts);
}

// Função para adicionar ao carrinho
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    updateCart();
    updateCartCount();
    showFeedback('Produto adicionado ao carrinho!');
}

// Função para remover do carrinho
function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    updateCart();
    updateCartCount();
}

// Função para atualizar quantidade no carrinho
function updateQuantity(productId, newQuantity) {
    if (newQuantity <= 0) {
        removeFromCart(productId);
        return;
    }

    const item = cart.find(item => item.id === productId);
    if (item) {
        item.quantity = newQuantity;
        updateCart();
    }
}

// Função para atualizar carrinho
function updateCart() {
    cartItems.innerHTML = '';
    let subtotal = 0;

    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        subtotal += itemTotal;

        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.innerHTML = `
            <img src="${item.image}" alt="${item.name}">
            <div class="cart-item-info">
                <h4>${item.name}</h4>
                <p>R$ ${item.price.toFixed(2)}</p>
                <div class="cart-item-quantity">
                    <button onclick="updateQuantity(${item.id}, ${item.quantity - 1})">-</button>
                    <span>${item.quantity}</span>
                    <button onclick="updateQuantity(${item.id}, ${item.quantity + 1})">+</button>
                </div>
            </div>
            <button onclick="removeFromCart(${item.id})">Remover</button>
        `;
        cartItems.appendChild(cartItem);
    });

    const total = subtotal; // Sem desconto por enquanto
    subtotalEl.textContent = subtotal.toFixed(2);
    totalEl.textContent = total.toFixed(2);
}

// Função para atualizar contador do carrinho
function updateCartCount() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;
}

// Função para mostrar feedback
function showFeedback(message) {
    toastMessage.textContent = message;
    toast.classList.add('show');
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Event listeners
document.addEventListener('DOMContentLoaded', () => {
    renderProducts(products);

    // Filtros por categoria
    document.querySelectorAll('.category').forEach(category => {
        category.addEventListener('click', () => {
            const categoryName = category.dataset.category;
            filterProducts(categoryName);
        });
    });

    // Pesquisa
    searchBtn.addEventListener('click', () => {
        const query = searchInput.value;
        searchProducts(query);
    });

    searchInput.addEventListener('input', () => {
        const query = searchInput.value;
        searchProducts(query);
    });

    // Ordenação
    sortSelect.addEventListener('change', () => {
        currentSort = sortSelect.value;
        let filteredProducts = products;
        if (currentFilter !== 'all') {
            filteredProducts = products.filter(product => product.category === currentFilter);
        }
        renderProducts(filteredProducts);
    });

    // Carrinho
    cartIcon.addEventListener('click', () => {
        cartSidebar.classList.toggle('open');
    });

    closeCart.addEventListener('click', () => {
        cartSidebar.classList.remove('open');
    });

    // Adicionar ao carrinho (delegação de eventos)
    productGrid.addEventListener('click', (e) => {
        if (e.target.classList.contains('add-to-cart')) {
            const productId = parseInt(e.target.dataset.id);
            addToCart(productId);
        }
    });

    // Promoção: desconto de 10% se subtotal > 50
    // Atualizar total com desconto
    function applyDiscount() {
        const subtotal = parseFloat(subtotalEl.textContent);
        let discount = 0;
        if (subtotal > 50) {
            discount = subtotal * 0.1;
        }
        const total = subtotal - discount;
        totalEl.textContent = total.toFixed(2);
        if (discount > 0) {
            subtotalEl.textContent = `${subtotal.toFixed(2)} (-R$ ${discount.toFixed(2)})`;
        }
    }

    // Chamar applyDiscount sempre que o carrinho for atualizado
    const originalUpdateCart = updateCart;
    updateCart = function() {
        originalUpdateCart();
        applyDiscount();
    };
});