
from flask import Flask, render_template, jsonify, request

app = Flask(__name__)

PRODUCTS = [
    {
        "id": 1,
        "name": "Wireless Headphones",
        "price": 45,
        "icon": "🎧",
        "category": "Electronics"
    },
    {
        "id": 2,
        "name": "Smart Watch",
        "price": 70,
        "icon": "⌚",
        "category": "Electronics"
    },
    {
        "id": 3,
        "name": "Gaming Keyboard",
        "price": 55,
        "icon": "⌨️",
        "category": "Accessories"
    },
    {
        "id": 4,
        "name": "Backpack",
        "price": 35,
        "icon": "🎒",
        "category": "Fashion"
    },
    {
        "id": 5,
        "name": "Camera",
        "price": 120,
        "icon": "📷",
        "category": "Electronics"
    },
    {
        "id": 6,
        "name": "Sneakers",
        "price": 65,
        "icon": "👟",
        "category": "Fashion"
    }
]


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/api/products")
def get_products():
    return jsonify(PRODUCTS)


@app.route("/api/checkout", methods=["POST"])
def checkout():
    data = request.get_json(silent=True) or {}
    cart = data.get("cart")

    if not isinstance(cart, list) or not cart:
        return jsonify({"error": "Your cart is empty."}), 400

    total = 0
    order_items = []

    for item in cart:
        try:
            product_id = int(item["id"])
            quantity = int(item["quantity"])
        except (KeyError, TypeError, ValueError):
            return jsonify({"error": "Invalid order data."}), 400

        if quantity < 1 or quantity > 99:
            return jsonify({"error": "Invalid quantity."}), 400

        product = next(
            (p for p in PRODUCTS if p["id"] == product_id),
            None
        )

        if product is None:
            return jsonify({"error": "Product not found."}), 400

        subtotal = product["price"] * quantity
        total += subtotal

        order_items.append({
            "name": product["name"],
            "quantity": quantity,
            "subtotal": subtotal
        })

    return jsonify({
        "message": "Demo order completed successfully!",
        "items": order_items,
        "total": total
    })


if __name__ == "__main__":
    app.run(debug=True)
