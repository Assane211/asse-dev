// product.js - Gestion de la page produit détaillée

document.addEventListener('DOMContentLoaded', function() {
    // Récupérer les paramètres d'URL
    const urlParams = new URLSearchParams(window.location.search);
    const productId = urlParams.get('id');
    
    // Charger le produit
    loadProduct(productId);
    
    // Initialiser les événements
    initProductPage();
});

function loadProduct(productId) {
    // Dans un vrai projet, vous récupéreriez les données depuis une API
    // Pour l'exemple, nous simulons des données
    const products = JSON.parse(localStorage.getItem('products')) || [];
    const product = products.find(p => p.id === productId);
    
    if (!product) {
        // Rediriger si produit non trouvé
        window.location.href = 'index.html';
        return;
    }
    
    // Mettre à jour la page avec les données du produit
    document.title = `${product.name} - FashionShop`;
    document.getElementById('detail-product-title').textContent = product.name;
    document.getElementById('detail-product-price').textContent = product.price;
    document.getElementById('detail-product-description').textContent = product.description;
    document.getElementById('main-product-image').src = product.image;
    document.getElementById('category-link').textContent = 
        product.category === 'hommes' ? 'Hommes' : 
        product.category === 'femmes' ? 'Femmes' : 'Enfants';
    document.getElementById('product-name-breadcrumb').textContent = product.name;
}

function initProductPage() {
    // Gestionnaire de tailles
    document.querySelectorAll('.size-option').forEach(button => {
        button.addEventListener('click', function() {
            document.querySelectorAll('.size-option').forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
        });
    });
    
    // Gestionnaire de couleurs
    document.querySelectorAll('.color-option').forEach(button => {
        button.addEventListener('click', function() {
            document.querySelectorAll('.color-option').forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
        });
    });
    
    // Gestionnaire de quantité
    const quantityInput = document.querySelector('.quantity-input');
    document.querySelector('.quantity-minus').addEventListener('click', () => {
        const currentValue = parseInt(quantityInput.value);
        if (currentValue > 1) {
            quantityInput.value = currentValue - 1;
        }
    });
    
    document.querySelector('.quantity-plus').addEventListener('click', () => {
        const currentValue = parseInt(quantityInput.value);
        quantityInput.value = currentValue + 1;
    });
    
    // Bouton Ajouter au panier
    document.querySelector('.add-to-cart-btn').addEventListener('click', addToCart);
    
    // Bouton Commander via WhatsApp
    document.querySelector('.whatsapp-order-btn').addEventListener('click', orderViaWhatsApp);
}

function addToCart() {
    const productName = document.getElementById('detail-product-title').textContent;
    const productPrice = document.getElementById('detail-product-price').textContent;
    const productImage = document.getElementById('main-product-image').src;
    const quantity = parseInt(document.querySelector('.quantity-input').value);
    const size = document.querySelector('.size-option.active')?.textContent || 'S';
    const color = document.querySelector('.color-option.active')?.style.backgroundColor || 'Noir';
    
    const productData = {
        id: Date.now().toString(),
        name: productName,
        price: productPrice,
        image: productImage,
        quantity: quantity,
        size: size,
        color: this.getColorName(color)
    };
    
    // Sauvegarder dans le localStorage
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    cart.push(productData);
    localStorage.setItem('cart', JSON.stringify(cart));
    
    // Mettre à jour le compteur du panier
    updateCartCount();
    
    // Confirmation
    alert('Produit ajouté au panier!');
}

function getColorName(rgb) {
    const colors = {
        'rgb(0, 0, 0)': 'Noir',
        'rgb(255, 255, 255)': 'Blanc',
        'rgb(255, 107, 107)': 'Rouge',
        'rgb(78, 205, 196)': 'Turquoise'
    };
    return colors[rgb] || 'Couleur inconnue';
}

function updateCartCount() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    const cartCountElement = document.querySelector('.cart-count');
    if (cartCountElement) {
        cartCountElement.textContent = totalItems;
    }
}

function orderViaWhatsApp() {
    const productName = document.getElementById('detail-product-title').textContent;
    const productPrice = document.getElementById('detail-product-price').textContent;
    const quantity = parseInt(document.querySelector('.quantity-input').value);
    const size = document.querySelector('.size-option.active')?.textContent || 'S';
    const color = document.querySelector('.color-option.active')?.style.backgroundColor || 'Noir';
    
    const phoneNumber = "+33612345678"; // Remplacer par votre numéro
    const colorName = getColorName(color);
    
    const message = `Bonjour! Je souhaite commander le produit suivant:\n\n📦 Produit: ${productName}\n💰 Prix: ${productPrice}\n📏 Taille: ${size}\n🎨 Couleur: ${colorName}\n🔢 Quantité: ${quantity}\n\nPouvez-vous m'aider avec la commande?`;
    
    const encodedMessage = encodeURIComponent(message);
    window.open(`https://wa.me/${phoneNumber}?text=${encodedMessage}`, '_blank');
}