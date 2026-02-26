// LUNACITY UI MANAGER
(function () {
    const TRANSLATIONS = {
        es: {
            nav_shop: "Colección",
            nav_lookbook: "Lookbook",
            nav_admin: "Admin",
            brand_name: "LUNACITY",
            hero_phrase: "DOMINA LA NOCHE",
            hero_btn_shop: "Comprar Ahora",
            hero_btn_look: "Ver Lookbook",
            shop_title: "Drops de Luna",
            shop_desc: "Ediciones ultra-limitadas. Una vez agotadas, no volverán.",
            cart_title: "Tu Selección",
            cart_total: "Inversión Total",
            cart_checkout_btn: "Finalizar Compra",
            cart_disclaimer: "Impuestos y envío calculados al finalizar.",
            auth_title: "LUNACITY ID",
            auth_desc: "Accede a preventas y lanzamientos exclusivos.",
            close: "Cerrar",
            footer_about: "Definiendo el lujo nocturno. Streetwear diseñado para quienes no duermen.",
            footer_links_title: "Navegación",
            footer_newsletter_title: "Únete al Círculo",
            add_to_cart: "Añadir a Bolsa",
            sold_out: "Agotado",
            low_stock: "Últimas Piezas"
        },
        en: {
            nav_shop: "Collection",
            nav_lookbook: "Lookbook",
            nav_admin: "Admin",
            brand_name: "LUNACITY",
            hero_phrase: "SEIZE THE NIGHT",
            hero_btn_shop: "Shop Now",
            hero_btn_look: "Lookbook",
            shop_title: "Moon Drops",
            shop_desc: "Ultra-limited editions. Once gone, they never return.",
            cart_title: "Your Selection",
            cart_total: "Total Investment",
            cart_checkout_btn: "Checkout Now",
            cart_disclaimer: "Shipping and taxes calculated at checkout.",
            auth_title: "LUNACITY ID",
            auth_desc: "Get access to exclusive drops and pre-sales.",
            close: "Close",
            footer_about: "Defining nocturnal luxury. Streetwear designed for the sleepless.",
            footer_links_title: "Navigation",
            footer_newsletter_title: "Join the Circle",
            add_to_cart: "Add to Bag",
            sold_out: "Sold Out",
            low_stock: "Limited Stock"
        }
    };

    window.currentLang = localStorage.getItem('lc_lang') || 'es';

    const UI = {
        showNotification(message) {
            const notif = document.getElementById('notification');
            notif.innerText = message;
            notif.classList.add('show');
            setTimeout(() => {
                notif.classList.remove('show');
            }, 3000);
        },

        updateTranslations() {
            const elements = document.querySelectorAll('[data-i18n]');
            elements.forEach(el => {
                const key = el.getAttribute('data-i18n');
                if (TRANSLATIONS[window.currentLang][key]) {
                    el.innerText = TRANSLATIONS[window.currentLang][key];
                }
            });

            // Dispatch event for other scripts
            document.dispatchEvent(new CustomEvent('langUpdate', { detail: window.currentLang }));
        },

        toggleCart(show) {
            const sideCart = document.getElementById('side-cart');
            const overlay = document.getElementById('global-overlay');
            if (show) {
                sideCart.classList.add('open');
                overlay.style.display = 'block';
                document.body.style.overflow = 'hidden';
            } else {
                sideCart.classList.remove('open');
                overlay.style.display = 'none';
                document.body.style.overflow = 'auto';
            }
        },

        init() {
            // Lang Toggle
            const langBtn = document.getElementById('lang-toggle-btn');
            langBtn.addEventListener('click', (e) => {
                e.preventDefault();
                window.currentLang = window.currentLang === 'es' ? 'en' : 'es';
                localStorage.setItem('lc_lang', window.currentLang);
                langBtn.innerText = window.currentLang === 'es' ? 'ES/EN' : 'EN/ES';
                this.updateTranslations();
            });

            // Cart Toggles
            document.getElementById('cart-toggle-btn').addEventListener('click', (e) => {
                e.preventDefault();
                this.toggleCart(true);
            });
            document.getElementById('close-cart-btn').addEventListener('click', () => this.toggleCart(false));
            document.getElementById('global-overlay').addEventListener('click', () => {
                this.toggleCart(false);
                document.getElementById('login-modal').style.display = 'none';
            });

            // Auth Modal
            document.getElementById('auth-btn').addEventListener('click', (e) => {
                e.preventDefault();
                const user = window.db.getUser();
                if (user) {
                    this.showNotification(`Hola, ${user.name}`);
                } else {
                    document.getElementById('login-modal').style.display = 'block';
                    document.getElementById('global-overlay').style.display = 'block';
                }
            });

            document.getElementById('close-modal-btn').addEventListener('click', () => {
                document.getElementById('login-modal').style.display = 'none';
                document.getElementById('global-overlay').style.display = 'none';
            });

            document.getElementById('google-login-simulator').addEventListener('click', () => {
                const fake = { name: "NIGHTWALKER", email: "luna@fan.com" };
                window.db.setUser(fake);
                this.showNotification("Acceso Concedido.");
                document.getElementById('login-modal').style.display = 'none';
                document.getElementById('global-overlay').style.display = 'none';
            });

            // Scroll Progress
            window.addEventListener('scroll', () => {
                const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
                const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
                const scrolled = (winScroll / height) * 100;
                document.getElementById('scroll-progress').style.width = scrolled + "%";

                // Navbar transparency
                const nav = document.getElementById('navbar');
                if (winScroll > 50) {
                    nav.style.padding = '0.8rem 0';
                    nav.style.background = 'rgba(5, 5, 5, 0.95)';
                } else {
                    nav.style.padding = '1.5rem 0';
                    nav.style.background = 'rgba(5, 5, 5, 0.8)';
                }
            });

            // Newsletter
            document.getElementById('subscribe-btn').addEventListener('click', () => {
                const email = document.getElementById('subscribe-email').value;
                if (email.includes('@')) {
                    this.showNotification("Bienvenido al Círculo.");
                    document.getElementById('subscribe-email').value = '';
                }
            });

            this.updateTranslations();
        }
    };

    window.UI = UI;
    document.addEventListener('DOMContentLoaded', () => UI.init());
})();
