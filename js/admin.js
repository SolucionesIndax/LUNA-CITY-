// LUNACITY ADMIN LOGIC
(function () {
    class AdminDashboard {
        constructor() {
            this.db = window.db;
            this.init();
        }

        renderStats() {
            const products = this.db.getProducts();
            const orders = JSON.parse(localStorage.getItem('lc_orders') || '[]');

            const totalSales = orders.reduce((sum, o) => sum + o.total, 0);
            const lowStockCount = products.filter(p => p.stock <= 3).length;

            document.getElementById('stat-sales').innerText = `$${totalSales.toLocaleString()}.00`;
            document.getElementById('stat-orders').innerText = orders.length;
            document.getElementById('stat-low-stock').innerText = lowStockCount;
        }

        renderProducts() {
            const tbody = document.getElementById('admin-product-body');
            tbody.innerHTML = '';
            const products = this.db.getProducts();

            products.forEach(p => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>
                        <div style="display: flex; align-items: center; gap: 1rem;">
                            <img src="${p.image}" style="width: 40px; height: 40px; object-fit: cover;" onerror="this.src='https://placehold.co/40/111/fff?text=..'">
                            ${p.name}
                        </div>
                    </td>
                    <td>${p.category}</td>
                    <td>$${p.price}</td>
                    <td>
                        <input type="number" class="stock-update" data-id="${p.id}" value="${p.stock}" style="width: 60px; margin: 0; padding: 4px;">
                    </td>
                    <td>
                        <button class="btn-sm delete-p" data-id="${p.id}"><i class="fa-solid fa-trash"></i></button>
                    </td>
                `;
                tbody.appendChild(tr);
            });
        }

        renderOrders() {
            const tbody = document.getElementById('admin-order-body');
            tbody.innerHTML = '';
            const orders = JSON.parse(localStorage.getItem('lc_orders') || '[]');

            orders.forEach(o => {
                const date = new Date(o.timestamp).toLocaleDateString();
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td style="font-family: monospace;">${o.id}</td>
                    <td>${o.user.name}</td>
                    <td>$${o.total}.00</td>
                    <td>${date}</td>
                    <td><span class="badge badge-pending">PAGADO</span></td>
                `;
                tbody.appendChild(tr);
            });
        }

        saveNewProduct() {
            const name = document.getElementById('p-name').value;
            const cat = document.getElementById('p-cat').value;
            const price = parseInt(document.getElementById('p-price').value);
            const stock = parseInt(document.getElementById('p-stock').value);

            if (!name || isNaN(price)) {
                alert("Completa los campos correctamente.");
                return;
            }

            let products = this.db.getProducts();
            const newP = {
                id: Date.now(),
                name: name.toUpperCase(),
                category: cat,
                price: price,
                stock: stock,
                image: "https://placehold.co/400x533/111/fff?text=" + name
            };

            products.push(newP);
            localStorage.setItem('lc_products', JSON.stringify(products));

            document.getElementById('product-modal').style.display = 'none';
            this.refresh();
        }

        refresh() {
            this.renderStats();
            this.renderProducts();
            this.renderOrders();
        }

        init() {
            this.refresh();

            // Event Listeners
            document.getElementById('add-product-btn').addEventListener('click', () => {
                document.getElementById('product-modal').style.display = 'flex';
            });

            document.getElementById('close-admin-modal').addEventListener('click', () => {
                document.getElementById('product-modal').style.display = 'none';
            });

            document.getElementById('save-product').addEventListener('click', () => this.saveNewProduct());

            document.addEventListener('change', (e) => {
                if (e.target.classList.contains('stock-update')) {
                    const id = e.target.dataset.id;
                    const val = parseInt(e.target.value);
                    this.db.updateProduct(id, { stock: val });
                    this.renderStats();
                }
            });

            document.addEventListener('click', (e) => {
                const delBtn = e.target.closest('.delete-p');
                if (delBtn) {
                    const id = delBtn.dataset.id;
                    let products = this.db.getProducts();
                    products = products.filter(p => p.id != id);
                    localStorage.setItem('lc_products', JSON.stringify(products));
                    this.refresh();
                }
            });
        }
    }

    document.addEventListener('DOMContentLoaded', () => new AdminDashboard());
})();
