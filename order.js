// order.js - Gestion complète des commandes avec image

class OrderSystem {
    constructor() {
        this.orders = JSON.parse(localStorage.getItem('orders')) || [];
        this.whatsappNumber = "+33612345678"; // REMPLACER PAR VOTRE NUMÉRO
        this.init();
    }
    
    init() {
        this.setupOrderButtons();
        this.setupCustomerForm();
    }
    
    setupOrderButtons() {
        // Boutons de commande sur les produits
        document.querySelectorAll('.order-btn').forEach(button => {
            button.addEventListener('click', (e) => {
                const productCard = e.target.closest('.product-card');
                const productData = this.getProductData(productCard);
                this.startOrderProcess(productData);
            });
        });
        
        // Bouton commander maintenant (page produit)
        const whatsappBtn = document.querySelector('.whatsapp-order-btn');
        if (whatsappBtn) {
            whatsappBtn.addEventListener('click', () => {
                const productData = this.getProductDataFromDetailPage();
                this.startOrderProcess(productData);
            });
        }
        
        // Bouton commander via WhatsApp dans le panier
        const checkoutBtn = document.getElementById('checkout-whatsapp');
        if (checkoutBtn) {
            checkoutBtn.addEventListener('click', () => {
                const cartItems = JSON.parse(localStorage.getItem('cart')) || [];
                if (cartItems.length === 0) {
                    alert('Votre panier est vide!');
                    return;
                }
                this.startCartOrderProcess(cartItems);
            });
        }
    }
    
    getProductData(productCard) {
        return {
            name: productCard.querySelector('.product-title')?.textContent || 'Produit',
            description: productCard.querySelector('.product-description')?.textContent || '',
            price: productCard.querySelector('.product-price')?.textContent || '€0.00',
            image: productCard.querySelector('img')?.src || '',
            quantity: 1
        };
    }
    
    getProductDataFromDetailPage() {
        return {
            name: document.getElementById('detail-product-title')?.textContent || 'Produit',
            description: document.getElementById('detail-product-description')?.textContent || '',
            price: document.getElementById('detail-product-price')?.textContent || '€0.00',
            image: document.getElementById('main-product-image')?.src || '',
            quantity: parseInt(document.querySelector('.quantity-input')?.value) || 1,
            size: document.querySelector('.size-option.active')?.textContent || 'S',
            color: document.querySelector('.color-option.active')?.style.backgroundColor || 'Noir'
        };
    }
    
    startOrderProcess(productData) {
        // Sauvegarder les données du produit en cours
        sessionStorage.setItem('currentOrder', JSON.stringify({
            type: 'single',
            items: [productData],
            total: this.parsePrice(productData.price) * productData.quantity
        }));
        
        // Afficher le formulaire client
        this.showCustomerForm();
    }
    
    startCartOrderProcess(cartItems) {
        const total = cartItems.reduce((sum, item) => {
            return sum + (this.parsePrice(item.price) * item.quantity);
        }, 0);
        
        sessionStorage.setItem('currentOrder', JSON.stringify({
            type: 'cart',
            items: cartItems,
            total: total
        }));
        
        this.showCustomerForm();
    }
    
    showCustomerForm() {
        document.getElementById('customer-modal').style.display = 'flex';
    }
    
    setupCustomerForm() {
        const form = document.getElementById('customer-form');
        const closeModal = document.querySelector('#customer-modal .close-modal');
        const modalOverlay = document.getElementById('customer-modal');
        
        if (form) {
            form.addEventListener('submit', async (e) => {
                e.preventDefault();
                
                // Récupérer les données client
                const customerData = {
                    name: document.getElementById('customer-name').value,
                    phone: document.getElementById('customer-phone').value,
                    email: document.getElementById('customer-email').value,
                    address: document.getElementById('customer-address').value,
                    notes: document.getElementById('customer-notes').value,
                    date: new Date().toLocaleString('fr-FR')
                };
                
                // Récupérer la commande en cours
                const orderData = JSON.parse(sessionStorage.getItem('currentOrder'));
                
                // Afficher le chargement
                this.showLoading();
                
                try {
                    // Créer et envoyer l'image de commande
                    const orderImage = await this.createOrderImage(orderData, customerData);
                    
                    // Envoyer sur WhatsApp
                    await this.sendOrderToWhatsApp(orderData, customerData, orderImage);
                    
                    // Sauvegarder la commande
                    this.saveOrder(orderData, customerData);
                    
                    // Vider le panier si commande depuis le panier
                    if (orderData.type === 'cart') {
                        localStorage.removeItem('cart');
                        this.updateCartCount();
                    }
                    
                    // Fermer les modals
                    this.hideLoading();
                    modalOverlay.style.display = 'none';
                    
                    // Afficher confirmation
                    this.showConfirmation();
                    
                } catch (error) {
                    this.hideLoading();
                    alert('Erreur lors de l\'envoi de la commande: ' + error.message);
                }
            });
        }
        
        // Fermer le modal
        if (closeModal) {
            closeModal.addEventListener('click', () => {
                modalOverlay.style.display = 'none';
            });
        }
        
        if (modalOverlay) {
            modalOverlay.addEventListener('click', (e) => {
                if (e.target === modalOverlay) {
                    modalOverlay.style.display = 'none';
                }
            });
        }
    }
    
    async createOrderImage(orderData, customerData) {
        return new Promise((resolve, reject) => {
            try {
                // Mettre à jour le template avec les données
                const template = document.getElementById('order-image-template');
                const orderId = 'CMD-' + Date.now().toString().slice(-8);
                
                // Remplir les données du produit (pour commande simple)
                if (orderData.type === 'single') {
                    const product = orderData.items[0];
                    document.getElementById('template-product-image').src = product.image;
                    document.getElementById('template-product-name').textContent = product.name;
                    document.getElementById('template-product-description').textContent = product.description;
                    document.getElementById('template-product-price').textContent = product.price;
                    document.getElementById('template-product-quantity').textContent = `x${product.quantity}`;
                } else {
                    // Pour panier, montrer le premier produit
                    const product = orderData.items[0];
                    document.getElementById('template-product-image').src = product.image;
                    document.getElementById('template-product-name').textContent = `${product.name} + ${orderData.items.length - 1} autre(s) produit(s)`;
                    document.getElementById('template-product-description').textContent = 'Commande multiple - Voir détails sur WhatsApp';
                    document.getElementById('template-product-price').textContent = `€${orderData.total.toFixed(2)}`;
                    document.getElementById('template-product-quantity').textContent = `${orderData.items.reduce((sum, item) => sum + item.quantity, 0)} articles`;
                }
                
                // Remplir les infos client
                const customerInfo = `
                    👤 ${customerData.name}<br>
                    📱 ${customerData.phone}<br>
                    📧 ${customerData.email || 'Non fourni'}<br>
                    📍 ${customerData.address}
                `;
                document.getElementById('template-customer-info').innerHTML = customerInfo;
                document.getElementById('template-order-date').textContent = customerData.date;
                document.getElementById('template-order-id').textContent = orderId;
                
                // Attendre que l'image se charge
                const productImage = document.getElementById('template-product-image');
                productImage.onload = async () => {
                    try {
                        // Créer la capture d'écran
                        const canvas = await html2canvas(template, {
                            backgroundColor: null,
                            scale: 2, // Haute résolution
                            useCORS: true,
                            allowTaint: true
                        });
                        
                        // Convertir en base64
                        const imageData = canvas.toDataURL('image/jpeg', 0.9);
                        resolve(imageData);
                    } catch (error) {
                        reject(error);
                    }
                };
                
                // Si l'image est déjà chargée
                if (productImage.complete) {
                    productImage.onload();
                }
                
            } catch (error) {
                reject(error);
            }
        });
    }
    
    async sendOrderToWhatsApp(orderData, customerData, orderImage) {
        return new Promise((resolve, reject) => {
            try {
                // Construire le message texte
                let message = "🛍️ *NOUVELLE COMMANDE!* 🛍️\n\n";
                message += "========================\n";
                message += "*Informations client:*\n";
                message += `👤 Nom: ${customerData.name}\n`;
                message += `📱 Téléphone: ${customerData.phone}\n`;
                if (customerData.email) {
                    message += `📧 Email: ${customerData.email}\n`;
                }
                message += `📍 Adresse: ${customerData.address}\n`;
                message += `📅 Date: ${customerData.date}\n`;
                
                message += "\n========================\n";
                message += "*Détails de la commande:*\n\n";
                
                if (orderData.type === 'single') {
                    const product = orderData.items[0];
                    message += `📦 *${product.name}*\n`;
                    message += `💰 Prix: ${product.price}\n`;
                    message += `🔢 Quantité: ${product.quantity}\n`;
                    if (product.size) message += `📏 Taille: ${product.size}\n`;
                    if (product.color) message += `🎨 Couleur: ${product.color}\n`;
                    message += `📝 ${product.description}\n`;
                } else {
                    orderData.items.forEach((item, index) => {
                        message += `${index + 1}. *${item.name}*\n`;
                        message += `   💰 ${item.price} x ${item.quantity}\n`;
                        if (item.size) message += `   📏 Taille: ${item.size}\n`;
                        if (item.color) message += `   🎨 Couleur: ${item.color}\n`;
                    });
                }
                
                message += "\n========================\n";
                message += `💰 *TOTAL: €${orderData.total.toFixed(2)}*\n`;
                
                if (customerData.notes) {
                    message += `\n📝 *Notes du client:*\n${customerData.notes}\n`;
                }
                
                message += "\n========================\n";
                message += "🎉 *Commande à traiter!* 🎉";
                
                // Préparer les données pour WhatsApp
                const encodedMessage = encodeURIComponent(message);
                
                // Pour envoyer l'image avec le texte, nous devons d'abord envoyer le texte
                // puis l'image. WhatsApp Business API le ferait mieux,
                // mais pour le web, nous allons envoyer un lien avec l'image encodée
                
                // Créer un lien WhatsApp avec texte
                const whatsappUrl = `https://wa.me/${this.whatsappNumber}?text=${encodedMessage}`;
                
                // Ouvrir WhatsApp
                const newWindow = window.open(whatsappUrl, '_blank');
                
                // Si l'utilisateur bloque les popups, on crée un fallback
                if (!newWindow || newWindow.closed || typeof newWindow.closed == 'undefined') {
                    // Fallback: télécharger l'image et donner des instructions
                    this.downloadOrderImage(orderImage, customerData.name);
                    alert(`Commande créée! Téléchargez l'image de commande et envoyez-la manuellement sur WhatsApp à ${this.formatPhoneNumber(this.whatsappNumber)}`);
                }
                
                // Envoyer l'image après un délai (si fenêtre ouverte)
                setTimeout(() => {
                    this.sendImageFallback(orderImage, message);
                }, 2000);
                
                resolve();
                
            } catch (error) {
                reject(error);
            }
        });
    }
    
    sendImageFallback(imageData, message) {
        // Méthode fallback pour envoyer l'image
        // Créer un lien de téléchargement
        const link = document.createElement('a');
        link.href = imageData;
        link.download = `commande-${Date.now()}.jpg`;
        
        // Ajouter des instructions
        const instructions = document.createElement('div');
        instructions.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #25D366;
            color: white;
            padding: 15px;
            border-radius: 10px;
            z-index: 10000;
            max-width: 300px;
            box-shadow: 0 5px 15px rgba(0,0,0,0.3);
        `;
        
        instructions.innerHTML = `
            <strong>📱 Envoyez la commande:</strong>
            <p>1. Téléchargez l'image</p>
            <p>2. Envoyez-la sur WhatsApp</p>
            <p>3. Copiez ce texte:</p>
            <textarea style="width: 100%; height: 100px; margin: 10px 0; padding: 10px; border-radius: 5px; border: none;" readonly>${message}</textarea>
            <button onclick="this.parentElement.remove()" style="background: white; color: #25D366; border: none; padding: 8px 15px; border-radius: 5px; cursor: pointer; font-weight: bold;">Fermer</button>
        `;
        
        document.body.appendChild(instructions);
        link.click();
    }
    
    downloadOrderImage(imageData, customerName) {
        const link = document.createElement('a');
        link.href = imageData;
        link.download = `commande-${customerName}-${Date.now()}.jpg`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
    
    saveOrder(orderData, customerData) {
        const order = {
            id: 'CMD-' + Date.now().toString().slice(-8),
            date: new Date().toISOString(),
            customer: customerData,
            items: orderData.items,
            total: orderData.total,
            status: 'en attente'
        };
        
        this.orders.push(order);
        localStorage.setItem('orders', JSON.stringify(this.orders));
        
        // Notification au propriétaire (optionnel)
        this.notifyOwner(order);
    }
    
    notifyOwner(order) {
        // Vous pouvez ajouter une notification par email ici
        console.log('Nouvelle commande:', order);
        
        // Exemple: envoyer un email via Formspree ou autre service
        // this.sendEmailNotification(order);
    }
    
    showLoading() {
        let loadingOverlay = document.querySelector('.loading-overlay');
        if (!loadingOverlay) {
            loadingOverlay = document.createElement('div');
            loadingOverlay.className = 'loading-overlay';
            loadingOverlay.innerHTML = `
                <div class="loading-spinner"></div>
                <div class="loading-text">Préparation de votre commande...</div>
            `;
            document.body.appendChild(loadingOverlay);
        }
        loadingOverlay.style.display = 'flex';
    }
    
    hideLoading() {
        const loadingOverlay = document.querySelector('.loading-overlay');
        if (loadingOverlay) {
            loadingOverlay.style.display = 'none';
        }
    }
    
    showConfirmation() {
        const confirmation = document.createElement('div');
        confirmation.className = 'order-confirmation';
        confirmation.innerHTML = `
            <div class="confirmation-icon">
                <i class="fas fa-check-circle"></i>
            </div>
            <h2>Commande Confirmée! 🎉</h2>
            <p>Votre commande a été envoyée au propriétaire sur WhatsApp.</p>
            <p>Vous recevrez bientôt un message pour finaliser votre achat.</p>
            <p style="color: #666; font-size: 0.9rem; margin-top: 20px;">
                <i class="fas fa-info-circle"></i>
                Si vous ne recevez pas de réponse dans les 24h, contactez-nous directement.
            </p>
            <button onclick="this.parentElement.remove()" class="btn" style="margin-top: 20px;">
                Continuer mes achats
            </button>
        `;
        
        document.body.appendChild(confirmation);
        
        // Fermer automatiquement après 10 secondes
        setTimeout(() => {
            if (confirmation.parentElement) {
                confirmation.remove();
            }
        }, 10000);
    }
    
    updateCartCount() {
        const cart = JSON.parse(localStorage.getItem('cart')) || [];
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        const cartCountElement = document.querySelector('.cart-count');
        if (cartCountElement) {
            cartCountElement.textContent = totalItems;
        }
    }
    
    parsePrice(priceString) {
        return parseFloat(priceString.replace('€', '').replace(',', '.').trim()) || 0;
    }
    
    formatPhoneNumber(phone) {
        // Format français
        if (phone.startsWith('+33')) {
            return phone.replace('+33', '0');
        }
        return phone;
    }
}

// Initialiser le système de commande
let orderSystem;

document.addEventListener('DOMContentLoaded', () => {
    orderSystem = new OrderSystem();
});