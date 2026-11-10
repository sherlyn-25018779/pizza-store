import React, { useState } from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import { pizzaData } from './data';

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

// 2. Reusable Pizza Component with Favorite Toggle Feature
function Pizza({ pizzaObj }) {
  const [isFavorite, setIsFavorite] = useState(false);

  const toggleFavorite = () => {
    setIsFavorite(!isFavorite);
  };

  return (
    <li className={`pizza-card ${pizzaObj.soldOut ? "sold-out" : ""}`}>
      <div className="pizza-img-wrapper">
        <img src={pizzaObj.photoName} alt={pizzaObj.name} />
        <span className="pizza-tag">{pizzaObj.category}</span>
      </div>
      
      <div className="pizza-content">
        <div className="pizza-header">
          <h3>{pizzaObj.name}</h3>
          {!pizzaObj.soldOut && (
            <button 
              className={`fav-btn ${isFavorite ? "active" : ""}`} 
              onClick={toggleFavorite}
              title="Toggle Favorite"
            >
              {isFavorite ? "❤️" : "🤍"}
            </button>
          )}
        </div>
        <p>{pizzaObj.ingredients}</p>
        
        <div className="pizza-footer-row">
          <span className="pizza-price">{pizzaObj.soldOut ? "SOLD OUT" : `$${pizzaObj.price}`}</span>
        </div>
      </div>
    </li>
  );
}

// 3. Menu Component with Search Filter & Category Filter
function Menu({ isOpen }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  const filteredPizzas = pizzaData.filter((pizza) => {
    const matchesSearch =
      pizza.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pizza.ingredients.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory =
      selectedCategory === "all" || pizza.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <main className="menu-section">
      <div className="menu-title-wrapper">
        <h2>Our Menu Selection</h2>
      </div>

      {/* Sticky Controls Container (Search + Filter Tabs) */}
      <div className="controls-container">
        <input
          type="text"
          placeholder="🔍 Search pizzas, ingredients..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="search-input"
        />

        <div className="filter-tabs">
          <button
            className={`filter-btn ${selectedCategory === "all" ? "active" : ""}`}
            onClick={() => setSelectedCategory("all")}
          >
            All Pizzas
          </button>
          <button
            className={`filter-btn ${selectedCategory === "vegetarian" ? "active" : ""}`}
            onClick={() => setSelectedCategory("vegetarian")}
          >
            🌿 Vegetarian
          </button>
          <button
            className={`filter-btn ${selectedCategory === "meat" ? "active" : ""}`}
            onClick={() => setSelectedCategory("meat")}
          >
            🥓 Meat Lovers
          </button>
        </div>
      </div>

      {filteredPizzas.length > 0 ? (
        <ul className="pizzas-grid">
          {filteredPizzas.map((pizza) => (
            <Pizza pizzaObj={pizza} key={pizza.name} />
          ))}
        </ul>
      ) : (
        <p className="no-results">No pizzas found matching your criteria.</p>
      )}
    </main>
  );
}

// 4. Extracted Order Component with Click Handler
function Order({ closeHour }) {
  const handleOrderClick = () => {
    alert("Thank you! Your order has been placed successfully. We'll have it ready soon!");
  };

  return (
    <div className="order-box">
      <div className="order-info">
        <span className="status-dot"></span>
        <p>We're currently open until {closeHour}:00. Visit us or order online!</p>
      </div>
      <button className="btn" onClick={handleOrderClick}>
        Order Now 🍕
      </button>
    </div>
  );
}

// 5. Footer Component with Opening Hours Logic
function Footer({ isOpen, openHour, closeHour }) {
  return (
    <footer className="footer-section">
      {isOpen ? (
        <Order closeHour={closeHour} />
      ) : (
        <div className="order-box closed">
          <p>Sorry, we're closed. We're open between {openHour}:00 and {closeHour}:00.</p>
        </div>
      )}
    </footer>
  );
}

// 6. Main App Component
function App() {
  const hour = new Date().getHours();
  const openHour = 10;
  const closeHour = 22;
  const isOpen = hour >= openHour && hour <= closeHour;

  return (
    <div className="container">
      <Header />
      <Menu isOpen={isOpen} />
      <Footer isOpen={isOpen} openHour={openHour} closeHour={closeHour} />
    </div>
  );
}

// 7. Render to DOM
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);