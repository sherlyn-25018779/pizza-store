import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import { pizzaData } from './data';

const SIZE_OPTIONS = [
  { label: '10"', extra: 0 },
  { label: '12"', extra: 3 },
  { label: '14"', extra: 6 },
];

function formatCountdown(targetDate, nowDate) {
  const diffMs = Math.max(0, targetDate - nowDate);
  const totalMinutes = Math.floor(diffMs / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours > 0 && minutes > 0) return `${hours} hr ${minutes} mins`;
  if (hours > 0) return `${hours} ${hours === 1 ? "hr" : "hrs"}`;
  return `${minutes} ${minutes === 1 ? "min" : "mins"}`;
}

// 1. Header Component
function Header() {
  return (
    <header className="header">
      <div className="header-badge">🔥 Artisan Wood-Fired</div>
      <h1>Sherlyn's Pizza Co.</h1>
      <p className="header-subtitle">Crafted with passion, baked to perfection in our stone oven.</p>
    </header>
  );
}

// 2. Reusable Pizza Component (Size Pills + Favorite Toggle + Add to Order)
function Pizza({ pizzaObj, isFavorite, onToggleFavorite, onAddToCart }) {
  const [selectedSize, setSelectedSize] = useState(SIZE_OPTIONS[0]);
  const finalPrice = pizzaObj.price + selectedSize.extra;

  return (
    <li className={`pizza-card ${pizzaObj.soldOut ? "sold-out" : ""}`}>
      <div className="pizza-img-wrapper">
        <img src={pizzaObj.photoName} alt={pizzaObj.name} />
        <span className="pizza-tag">{pizzaObj.category}</span>
      </div>

      <div className="pizza-content">
        <div className="pizza-header">
          <div className="pizza-title-group">
            <h3>{pizzaObj.name}</h3>
            {pizzaObj.badge && (
              <span className="pizza-badge">{pizzaObj.badge}</span>
            )}
          </div>
          {!pizzaObj.soldOut && (
            <button
              type="button"
              className={`fav-btn ${isFavorite ? "active" : ""}`}
              onClick={() => onToggleFavorite(pizzaObj.name)}
              title="Toggle Favorite"
            >
              {isFavorite ? "❤️" : "🤍"}
            </button>
          )}
        </div>

        <p>{pizzaObj.ingredients}</p>

        {!pizzaObj.soldOut && (
          <div className="size-selector" role="group" aria-label={`Size for ${pizzaObj.name}`}>
            {SIZE_OPTIONS.map((size) => (
              <button
                key={size.label}
                type="button"
                className={`size-pill ${selectedSize.label === size.label ? "active" : ""}`}
                onClick={() => setSelectedSize(size)}
              >
                {size.label} {size.extra > 0 ? `(+$${size.extra})` : ""}
              </button>
            ))}
          </div>
        )}

        <div className="pizza-footer-row">
          <span className="pizza-price">
            {pizzaObj.soldOut ? "SOLD OUT" : `$${finalPrice}`}
          </span>
          {!pizzaObj.soldOut && (
            <button
              type="button"
              className="add-btn"
              onClick={() =>
                onAddToCart({
                  id: `${pizzaObj.name}-${selectedSize.label}`,
                  name: pizzaObj.name,
                  size: selectedSize.label,
                  unitPrice: finalPrice,
                })
              }
            >
              + Add
            </button>
          )}
        </div>
      </div>
    </li>
  );
}

// 3. Menu Component with Search, Category/Favorites Filter & Price Sort
function Menu({ favorites, onToggleFavorite, onAddToCart }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState("default");

  const filteredPizzas = pizzaData
    .filter((pizza) => {
      const matchesSearch =
        pizza.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        pizza.ingredients.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCategory =
        selectedCategory === "all"
          ? true
          : selectedCategory === "favorites"
          ? favorites.includes(pizza.name)
          : pizza.category === selectedCategory;

      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      if (sortBy === "price-asc") return a.price - b.price;
      if (sortBy === "price-desc") return b.price - a.price;
      return 0;
    });

  return (
    <main className="menu-section">
      <div className="menu-title-wrapper">
        <h2>Our Menu Selection</h2>
      </div>

      {/* Controls Container (Search + Filter Tabs + Sort) */}
      <div className="controls-container">
        <input
          type="text"
          placeholder="🔍 Search pizzas, ingredients..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="search-input"
        />

        <div className="filter-row">
          <div className="filter-tabs">
            <button
              type="button"
              className={`filter-btn ${selectedCategory === "all" ? "active" : ""}`}
              onClick={() => setSelectedCategory("all")}
            >
              All Pizzas
            </button>
            <button
              type="button"
              className={`filter-btn ${selectedCategory === "vegetarian" ? "active" : ""}`}
              onClick={() => setSelectedCategory("vegetarian")}
            >
              🌿 Vegetarian
            </button>
            <button
              type="button"
              className={`filter-btn ${selectedCategory === "meat" ? "active" : ""}`}
              onClick={() => setSelectedCategory("meat")}
            >
              🥓 Meat Lovers
            </button>
            <button
              type="button"
              className={`filter-btn ${selectedCategory === "favorites" ? "active" : ""}`}
              onClick={() => setSelectedCategory("favorites")}
            >
              ❤️ Favorites ({favorites.length})
            </button>
          </div>

          <select
            aria-label="Sort pizzas"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="sort-select"
          >
            <option value="default">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {filteredPizzas.length > 0 ? (
        <ul className="pizzas-grid">
          {filteredPizzas.map((pizza) => (
            <Pizza
              pizzaObj={pizza}
              key={pizza.name}
              isFavorite={favorites.includes(pizza.name)}
              onToggleFavorite={onToggleFavorite}
              onAddToCart={onAddToCart}
            />
          ))}
        </ul>
      ) : (
        <p className="no-results">
          {selectedCategory === "favorites"
            ? "No favorite pizzas yet — tap 🤍 on any pizza to save it!"
            : "No pizzas found matching your criteria."}
        </p>
      )}
    </main>
  );
}

// 4. Extracted Order Component with Live Countdown & Drawer Trigger
function Order({ closeHour, countdownText, cartCount, onOpenDrawer }) {
  return (
    <div className="order-box">
      <div className="order-info">
        <span className="status-dot"></span>
        <p>
          Open until {closeHour}:00 · Closing in <strong>{countdownText}</strong>
        </p>
      </div>
      <button type="button" className="btn" onClick={onOpenDrawer}>
        {cartCount > 0 ? `Review Order (${cartCount}) 🍕` : "Order Now 🍕"}
      </button>
    </div>
  );
}

// 5. Footer Component with Opening Hours & Countdown Logic
function Footer({ isOpen, openHour, closeHour, countdownText, cartCount, onOpenDrawer }) {
  return (
    <footer className="footer-section">
      {isOpen ? (
        <Order
          closeHour={closeHour}
          countdownText={countdownText}
          cartCount={cartCount}
          onOpenDrawer={onOpenDrawer}
        />
      ) : (
        <div className="order-box closed">
          <p>
            Sorry, we&apos;re closed. We&apos;re open between {openHour}:00 and {closeHour}:00 (Opening in{" "}
            <strong>{countdownText}</strong>).
          </p>
        </div>
      )}
    </footer>
  );
}

// 6. Slide-Out Order Drawer
function OrderDrawer({ isOpen, onClose, cart, onUpdateQty, onClearCart, shopIsOpen }) {
  const [orderPlaced, setOrderPlaced] = useState(false);

  if (!isOpen) return null;

  const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  const handleConfirm = () => {
    setOrderPlaced(true);
    setTimeout(() => {
      onClearCart();
      setOrderPlaced(false);
      onClose();
    }, 2200);
  };

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <aside className="drawer-panel" onClick={(e) => e.stopPropagation()} aria-label="Order Drawer">
        <div className="drawer-header">
          <h3>Your Order</h3>
          <button type="button" className="close-btn" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </div>

        <div className="drawer-body">
          {orderPlaced ? (
            <div className="order-confirmed">
              <p>🍕 Thank you! Your order is being fired up in the stone oven.</p>
            </div>
          ) : cart.length === 0 ? (
            <p className="empty-cart">
              No pizzas added yet. Click <strong>+ Add</strong> on any pizza card to build your order!
            </p>
          ) : (
            <ul className="cart-list">
              {cart.map((item) => (
                <li key={item.id} className="cart-item">
                  <div>
                    <h4>{item.name}</h4>
                    <span className="cart-item-meta">
                      {item.size} · ${item.unitPrice} each
                    </span>
                  </div>
                  <div className="qty-controls">
                    <button
                      type="button"
                      className="qty-btn"
                      onClick={() => onUpdateQty(item.id, -1)}
                    >
                      −
                    </button>
                    <span className="qty-value">{item.quantity}</span>
                    <button
                      type="button"
                      className="qty-btn"
                      onClick={() => onUpdateQty(item.id, 1)}
                    >
                      +
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {!orderPlaced && cart.length > 0 && (
          <div className="drawer-footer">
            <div className="subtotal-row">
              <span>Subtotal</span>
              <strong>${subtotal}</strong>
            </div>
            <button
              type="button"
              className="btn"
              disabled={!shopIsOpen}
              onClick={handleConfirm}
            >
              {shopIsOpen ? `Place Order · $${subtotal}` : "Shop Closed"}
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}

// 7. Main App Component
function App() {
  const openHour = 10;
  const closeHour = 22;

  const [now, setNow] = useState(() => new Date());
  const [favorites, setFavorites] = useState(() => {
    try {
      const saved = localStorage.getItem("sherlyn_pizza_favorites");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [cart, setCart] = useState([]);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("sherlyn_pizza_favorites", JSON.stringify(favorites));
    } catch {
      // Ignore storage errors
    }
  }, [favorites]);

  const hour = now.getHours();
  const isOpen = hour >= openHour && hour <= closeHour;

  const targetTime = new Date(now);
  if (hour <= closeHour && hour >= openHour) {
    targetTime.setHours(closeHour, 0, 0, 0);
  } else if (hour < openHour) {
    targetTime.setHours(openHour, 0, 0, 0);
  } else {
    targetTime.setDate(targetTime.getDate() + 1);
    targetTime.setHours(openHour, 0, 0, 0);
  }
  const countdownText = formatCountdown(targetTime, now);

  const handleToggleFavorite = (pizzaName) => {
    setFavorites((prev) =>
      prev.includes(pizzaName)
        ? prev.filter((name) => name !== pizzaName)
        : [...prev, pizzaName]
    );
  };

  const handleAddToCart = (newItem) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.id === newItem.id);
      if (existing) {
        return prev.map((item) =>
          item.id === newItem.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { ...newItem, quantity: 1 }];
    });
  };

  const handleUpdateQty = (id, delta) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);

  return (
    <div className="container">
      <Header />
      <Menu
        favorites={favorites}
        onToggleFavorite={handleToggleFavorite}
        onAddToCart={handleAddToCart}
      />
      <Footer
        isOpen={isOpen}
        openHour={openHour}
        closeHour={closeHour}
        countdownText={countdownText}
        cartCount={totalItems}
        onOpenDrawer={() => setIsDrawerOpen(true)}
      />

      {totalItems > 0 && !isDrawerOpen && (
        <div className="floating-cart-bar">
          <span>
            🍕 {totalItems} {totalItems === 1 ? "item" : "items"} · <strong>${subtotal}</strong>
          </span>
          <button
            type="button"
            className="floating-cart-btn"
            onClick={() => setIsDrawerOpen(true)}
          >
            View Order →
          </button>
        </div>
      )}

      <OrderDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        cart={cart}
        onUpdateQty={handleUpdateQty}
        onClearCart={() => setCart([])}
        shopIsOpen={isOpen}
      />
    </div>
  );
}

// 8. Render to DOM
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);