// LUNACITY STATE MANAGER (Global Version)
(function() {
    const INITIAL_PRODUCTS = [
        {
            id: 1,
            name: "LUNAR OVERSIZED HOODIE",
            price: 180,
            currency: "USD",
            image: "assets/images/hoodie.png",
            stock: 5,
            category: "OUTERWEAR",
            description: "Premium heavyweight cotton hoodie with liquid silver Luna embroidery."
        },
        {
            id: 2,
            name: "LIQUID SILVER TEE",
            price: 95,
            currency: "USD",
            image: "assets/images/tee.png",
            stock: 12,
            category: "TOPS",
            description: "Oversized t-shirt with chrome effect liquid metal dripping logo."
        },
        {
            id: 3,
            name: "MERCURY LOGO BEANIE",
            price: 55,
            currency: "USD",
            image: "assets/images/beanie.png",
            stock: 8,
            category: "ACCESSORIES",
            description: "Finest wool blend beanie with metallic LC insignia."
        }
    ];

    class Database {
        constructor() {
            this.init();
        }

        init() {
            if (!localStorage.getItem('lc_products')) {
                localStorage.setItem('lc_products', JSON.stringify(INITIAL_PRODUCTS));
            }
            if (!localStorage.getItem('lc_orders')) {
                localStorage.setItem('lc_orders', JSON.stringify([]));
            }
            if (!localStorage.getItem('lc_cart')) {
                localStorage.setItem('lc_cart', JSON.stringify([]));
            }
            if (!localStorage.getItem('lc_user')) {
                localStorage.setItem('lc_user', JSON.stringify(null));
            }
        }

        // PRODUCTS
        getProducts() {
            return JSON.parse(localStorage.getItem('lc_products')) || [];
        }

        updateProduct(id, newData) {
            let products = this.getProducts();
            const idx = products.findIndex(p => p.id == id);
            if (idx !== -1) {
                products[idx] = { ...products[idx], ...newData };
                localStorage.setItem('lc_products', JSON.stringify(products));
                return true;
            }
            return false;
        }

        // CART
        getCart() {
            return JSON.parse(localStorage.getItem('lc_cart')) || [];
        }

        saveCart(cart) {
            localStorage.setItem('lc_cart', JSON.stringify(cart));
        }

        // ORDERS
        addOrder(order) {
            let orders = JSON.parse(localStorage.getItem('lc_orders')) || [];
            const newOrder = {
                ...order,
                id: 'ORD-' + Math.floor(100000 + Math.random() * 900000),
                timestamp: new Date().toISOString()
            };
            orders.unshift(newOrder); // Newest first
            localStorage.setItem('lc_orders', JSON.stringify(orders));
            return newOrder;
        }

        // USER
        getUser() {
            return JSON.parse(localStorage.getItem('lc_user'));
        }

        setUser(user) {
            localStorage.setItem('lc_user', JSON.stringify(user));
        }
    }

    // Expose to window
    window.db = new Database();
})();
