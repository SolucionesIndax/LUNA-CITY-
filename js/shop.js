// LUNACITY SHOP LOGIC
(function () {
    class Shop {
        constructor() {
            this.cart = window.db.getCart();
            this.products = window.db.getProducts();
            this.init();
        }

        renderProducts() {
            const grid = document.getElementById('product-grid');
            if (!grid) return;
            grid.innerHTML = '';

            this.products.forEach(p => {
                const card = document.createElement('div');
                card.className = 'product-card';

                const isLowStock = p.stock > 0 && p.stock <= 3;
                const isSoldOut = p.stock === 0;

                card.innerHTML = `
                    <div class="product-image">
                        <img src="${p.image}" alt="${p.name}" onerror="this.src='https://placehold.co/400x533/111/fff?text=${p.name}'">
                        ${isLowStock ? `<span style="position: absolute; top: 1rem; right: 1rem; background: white; color: black; padding: 0.3rem 1rem; font-size: 0.6rem; font-weight: 800;" data-i18n="low_stock">STOCK BAJO</span>` : ''}
                        ${isSoldOut ? `<div style="position: absolute; inset: 0; background: rgba(0,0,0,0.6); display:flex; align-items:center; justify-content:center; color: white; font-weight: 800; letter-spacing: 0.3em;" data-i18n="sold_out">AGOTADO</div>` : ''}
                    </div>
                    <div class="product-info">
                        <div class="product-category">${p.category}</div>
                        <h3 class="product-name">${p.name}</h3>
                        <div class="product-price">$${p.price}.00 USD</div>
                        <button class="add-to-cart-btn btn-primary" data-id="${p.id}" style="width: 100%; margin-top: 1.5rem; padding: 0.8rem;" ${isSoldOut ? 'disabled' : ''}>
                            ${isSoldOut ? 'SOLD OUT' : (window.currentLang === 'es' ? 'AÑADIR A BOLSA' : 'ADD TO BAG')}
                        </button>
                    </div>
                `;
                grid.appendChild(card);
            });

            // Re-apply translations
            if (window.UI) window.UI.updateTranslations();
        }

        updateCartUI() {
            const container = document.getElementById('cart-container');
            const counter = document.getElementById('cart-counter');
            const totalEl = document.getElementById('cart-total-price');

            if (!container) return;

            container.innerHTML = '';
            let total = 0;
            let count = 0;

            this.cart.forEach(item => {
                total += item.price * item.quantity;
                count += item.quantity;

                const itemDiv = document.createElement('div');
                itemDiv.style.cssText = 'display: flex; gap: 1.5rem; margin-bottom: 2rem; align-items: center;';
                itemDiv.innerHTML = `
                    <img src="${item.image}" style="width: 70px; aspect-ratio: 3/4; object-fit: cover; border: 1px solid #222;" onerror="this.src='https://placehold.co/70x93/111/fff?text=..'">
                    <div style="flex-grow: 1;">
                        <h4 style="font-size: 0.8rem; margin-bottom: 0.3rem;">${item.name}</h4>
                        <p style="color: var(--text-muted); font-size: 0.75rem;">$${item.price}.00 x ${item.quantity}</p>
                        <div style="display: flex; align-items: center; gap: 1rem; margin-top: 0.5rem;">
                             <button class="qty-change" data-id="${item.id}" data-delta="-1" style="background: none; border: 1px solid #333; color: white; cursor: pointer; padding: 0 8px;">-</button>
                             <span style="font-size: 0.8rem;">${item.quantity}</span>
                             <button class="qty-change" data-id="${item.id}" data-delta="1" style="background: none; border: 1px solid #333; color: white; cursor: pointer; padding: 0 8px;">+</button>
                        </div>
                    </div>
                    <button class="remove-item" data-id="${item.id}" style="background: none; border: none; color: #444; cursor: pointer;"><i class="fa-solid fa-trash-can"></i></button>
                `;
                container.appendChild(itemDiv);
            });

            counter.innerText = count;
            counter.style.display = count > 0 ? 'block' : 'none';
            totalEl.innerText = `$${total}.00 USD`;

            // Empty state
            if (this.cart.length === 0) {
                container.innerHTML = '<p style="text-align: center; color: #444; padding-top: 5rem;">TU BOLSA ESTÁ VACÍA</p>';
            }
        }

        addToCart(id) {
            const product = this.products.find(p => p.id == id);
            if (!product || product.stock <= 0) return;

            const existing = this.cart.find(item => item.id == id);
            if (existing) {
                if (existing.quantity < product.stock) {
                    existing.quantity++;
                } else {
                    window.UI.showNotification("Límite de stock alcanzado.");
                    return;
                }
            } else {
                this.cart.push({ ...product, quantity: 1 });
            }

            window.db.saveCart(this.cart);
            this.updateCartUI();
            window.UI.showNotification("Añadido a la bolsa.");
            window.UI.toggleCart(true);
        }

        handleQuantity(id, delta) {
            const idx = this.cart.findIndex(item => item.id == id);
            if (idx === -1) return;

            const product = this.products.find(p => p.id == id);

            this.cart[idx].quantity += delta;

            if (this.cart[idx].quantity > product.stock) {
                this.cart[idx].quantity = product.stock;
                window.UI.showNotification("Stock máximo.");
            }

            if (this.cart[idx].quantity <= 0) {
                this.cart.splice(idx, 1);
            }

            window.db.saveCart(this.cart);
            this.updateCartUI();
        }

        removeItem(id) {
            this.cart = this.cart.filter(item => item.id != id);
            window.db.saveCart(this.cart);
            this.updateCartUI();
        }

        checkout() {
            if (this.cart.length === 0) return;

            // Deduct stock
            this.cart.forEach(item => {
                const product = this.products.find(p => p.id == item.id);
                product.stock -= item.quantity;
                window.db.updateProduct(item.id, { stock: product.stock });
            });

            // Record order
            window.db.addOrder({
                items: [...this.cart],
                total: this.cart.reduce((sum, i) => sum + (i.price * i.quantity), 0),
                user: window.db.getUser() || { name: 'GUEST' }
            });

            // Clear cart
            this.cart = [];
            window.db.saveCart(this.cart);

            // Refresh
            this.products = window.db.getProducts();
            this.updateCartUI();
            this.renderProducts();
            window.UI.toggleCart(false);
            window.UI.showNotification("ORDEN PROCESADA CON ÉXITO.");
        }

        init() {
            this.renderProducts();
            this.updateCartUI();

            // Click delegation
            document.addEventListener('click', (e) => {
                const addBtn = e.target.closest('.add-to-cart-btn');
                if (addBtn) this.addToCart(addBtn.dataset.id);

                const qtyBtn = e.target.closest('.qty-change');
                if (qtyBtn) this.handleQuantity(qtyBtn.dataset.id, parseInt(qtyBtn.dataset.delta));

                const removeBtn = e.target.closest('.remove-item');
                if (removeBtn) this.removeItem(removeBtn.dataset.id);
            });

            document.getElementById('checkout-action-btn').addEventListener('click', () => this.checkout());

            document.addEventListener('langUpdate', () => {
                this.renderProducts();
                this.updateCartUI();
            });
        }
    }

    document.addEventListener('DOMContentLoaded', () => {
        window.shop = new Shop();
    });
})();
