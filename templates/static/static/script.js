
let products = [];
let cart = [];

const productList = document.getElementById("product-list");
const cartItems = document.getElementById("cart-items");
const cartCount = document.getElementById("cart-count");
const totalElement = document.getElementById("total");
const searchInput = document.getElementById("search");
const message = document.getElementById("message");

async function loadProducts() {
    try {
        const response = await fetch("/api/products");

        if (!response.ok) {
            throw new Error("Could not load products");
        }

        products = await response.json();
        displayProducts(products);

    } catch (error) {
        productList.textContent = "Error loading products.";
    }
}

function displayProducts(items) {
    productList.innerHTML = "";

    if (items.length === 0) {
        productList.textContent = "No products found.";
        return;
    }

    items.forEach(product => {
        const card = document.createElement("article");
        card.className = "product-card";

        const icon = document.createElement("div");
        icon.className = "product-icon";
        icon.textContent = product.icon;

        const name = document.createElement("h3");
        name.textContent = product.name;

        const category = document.createElement("p");
        category.textContent = product.category;

        const price = document.createElement("div");
        price.className = "price";
        price.textContent = `$${product.price}`;

        const button = document.createElement("button");
        button.textContent = "Add to Cart";
        button.addEventListener("click", () => addToCart(product.id));

        card.append(icon, name, category, price, button);
        productList.appendChild(card);
    });
}

function addToCart(id) {
    const item = cart.find(product => product.id === id);

    if (item) {
        item.quantity++;
    } else {
        cart.push({ id, quantity: 1 });
    }

    message.textContent = "";
    updateCart();
}

function changeQuantity(id, amount) {
    const item = cart.find(product => product.id === id);

    if (!item) return;

    item.quantity += amount;

    if (item.quantity <= 0) {
        cart = cart.filter(product => product.id !== id);
    }

    updateCart();
}

function updateCart() {
    cartItems.innerHTML = "";

    let total = 0;
    let count = 0;

    if (cart.length === 0) {
        cartItems.textContent = "Your cart is empty.";
    }

    cart.forEach(item => {
        const product = products.find(p => p.id === item.id);

        if (!product) return;

        const subtotal = product.price * item.quantity;

        total += subtotal;
        count += item.quantity;

        const row = document.createElement("div");
        row.className = "cart-item";

        const name = document.createElement("span");
        name.textContent = `${product.name} - $${subtotal}`;

        const controls = document.createElement("div");
        controls.className = "cart-controls";

        const minus = document.createElement("button");
        minus.textContent = "-";
        minus.setAttribute("aria-label", "Decrease quantity");
        minus.addEventListener("click", () => changeQuantity(item.id, -1));

        const quantity = document.createElement("span");
        quantity.textContent = item.quantity;

        const plus = document.createElement("button");
        plus.textContent = "+";
        plus.setAttribute("aria-label", "Increase quantity");
        plus.addEventListener("click", () => {
            if (item.quantity < 99) {
                changeQuantity(item.id, 1);
            }
        });

        controls.append(minus, quantity, plus);
        row.append(name, controls);
        cartItems.appendChild(row);
    });

    cartCount.textContent = count;
    totalElement.textContent = total;
}

searchInput.addEventListener("input", () => {
    const term = searchInput.value.toLowerCase();

    const filtered = products.filter(product =>
        product.name.toLowerCase().includes(term) ||
        product.category.toLowerCase().includes(term)
    );

    displayProducts(filtered);
});

document.getElementById("checkout").addEventListener("click", async () => {
    if (cart.length === 0) {
        message.textContent = "Your cart is empty!";
        return;
    }

    try {
        const response = await fetch("/api/checkout", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ cart })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Order failed.");
        }

        message.textContent =
            `${result.message} Total: $${result.total}`;

        cart = [];
        updateCart();

    } catch (error) {
        message.textContent = error.message;
    }
});

loadProducts();
