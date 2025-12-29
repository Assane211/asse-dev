// Filtrage des produits
document.addEventListener('DOMContentLoaded', function() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    const productCards = document.querySelectorAll('.product-card');
    
    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Retirer la classe active de tous les boutons
            filterButtons.forEach(btn => btn.classList.remove('active'));
            // Ajouter la classe active au bouton cliqué
            this.classList.add('active');
            
            const filterValue = this.getAttribute('data-filter');
            
            productCards.forEach(card => {
                if (filterValue === 'tous') {
                    card.style.display = 'block';
                } else {
                    if (card.getAttribute('data-category') === filterValue) {
                        card.style.display = 'block';
                    } else {
                        card.style.display = 'none';
                    }
                }
            });
        });
    });
    
    // Gestion du bouton Commander (WhatsApp)
    const orderButtons = document.querySelectorAll('.order-btn');
    
    orderButtons.forEach(button => {
        button.addEventListener('click', function() {
            const phoneNumber = this.getAttribute('data-whatsapp');
            const productTitle = this.closest('.product-info').querySelector('.product-title').textContent;
            const productPrice = this.closest('.product-info').querySelector('.product-price').textContent;
            
            // Message pour WhatsApp
            const message = `Bonjour! Je souhaite commander le produit suivant:\n\n📦 Produit: ${productTitle}\n💰 Prix: ${productPrice}\n\nPouvez-vous m'aider avec la commande?`;
            
            // Encoder le message pour URL
            const encodedMessage = encodeURIComponent(message);
            
            // Ouvrir WhatsApp
            window.open(`https://wa.me/${phoneNumber}?text=${encodedMessage}`, '_blank');
        });
    });
    
    // Vue rapide modal
    const quickViewButtons = document.querySelectorAll('.quick-view');
    const modalOverlay = document.querySelector('.modal-overlay');
    const closeModal = document.querySelector('.close-modal');
    const modalContent = document.querySelector('.modal-content');
    
    quickViewButtons.forEach(button => {
        button.addEventListener('click', function() {
            const productCard = this.closest('.product-card');
            const productImage = productCard.querySelector('img').src;
            const productTitle = productCard.querySelector('.product-title').textContent;
            const productDescription = productCard.querySelector('.product-description').textContent;
            const productPrice = productCard.querySelector('.product-price').textContent;
            
            modalContent.innerHTML = `
                <div class="modal-product">
                    <div class="modal-image">
                        <img src="${productImage}" alt="${productTitle}">
                    </div>
                    <div class="modal-info">
                        <h2>${productTitle}</h2>
                        <p class="modal-description">${productDescription}</p>
                        <div class="modal-price">${productPrice}</div>
                        <button class="btn order-modal-btn" style="margin-top: 1rem;">
                            <i class="fab fa-whatsapp"></i> Commander sur WhatsApp
                        </button>
                    </div>
                </div>
            `;
            
            modalOverlay.style.display = 'flex';
            
            // Ajouter l'événement au bouton du modal
            const modalOrderBtn = modalContent.querySelector('.order-modal-btn');
            modalOrderBtn.addEventListener('click', function() {
                const phoneNumber = productCard.querySelector('.order-btn').getAttribute('data-whatsapp');
                const message = `Bonjour! Je souhaite commander le produit suivant:\n\n📦 Produit: ${productTitle}\n💰 Prix: ${productPrice}\n\nPouvez-vous m'aider avec la commande?`;
                const encodedMessage = encodeURIComponent(message);
                window.open(`https://wa.me/${phoneNumber}?text=${encodedMessage}`, '_blank');
            });
        });
    });
    
    // Fermer le modal
    closeModal.addEventListener('click', function() {
        modalOverlay.style.display = 'none';
    });
    
    modalOverlay.addEventListener('click', function(e) {
        if (e.target === modalOverlay) {
            modalOverlay.style.display = 'none';
        }
    });
    
    // Fermer avec la touche Échap
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            modalOverlay.style.display = 'none';
        }
    });
    
    // Panier simple
    let cartCount = 0;
    const cartCountElement = document.querySelector('.cart-count');
    const cartIcon = document.querySelector('.cart-icon');
    
    cartIcon.addEventListener('click', function() {
        alert('Fonctionnalité panier à implémenter. Pour l\'instant, utilisez WhatsApp pour commander!');
    });
});
