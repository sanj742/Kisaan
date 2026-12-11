import Help from "./pages/Help";
import Account from "./pages/Account";
import Unavailable from "./pages/Unavailable";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AppProvider } from "./context/AppContext";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Home from "./pages/Home";
import Marketplace from "./pages/Marketplace";
import Dashboard from "./pages/Dashboard";
import Weather from "./pages/Weather";
import Schemes from "./pages/Schemes";
import Banking from "./pages/Banking";

import { ProductDetail, Cart, Orders, Favorites } from "./pages/Shopping";
import { Inventory, EditListing } from "./pages/Inventory";
function App() {
  return (
    <AppProvider>
      <Router>
        <div className="min-h-screen flex flex-col">
          <Header />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/marketplace" element={<Marketplace />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/weather" element={<Weather />} />
              <Route path="/schemes" element={<Schemes />} />
              <Route path="/banking" element={<Banking />} />
              <Route path="/login" element={<Account />} />
              <Route path="/register" element={<Account />} />
              <Route path="/profile" element={<Account />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/checkout" element={<Cart />} />
              <Route path="/orders" element={<Orders />} />
              <Route path="/activity" element={<Orders />} />
              <Route path="/product/:id" element={<ProductDetail />} />
              <Route path="/favorites" element={<Favorites />} />
              <Route path="/inventory" element={<Inventory />} />
              <Route path="/add-product" element={<EditListing />} />
              <Route path="/inventory/:id" element={<EditListing />} />
              <Route path="/help/:topic" element={<Help />} />
              <Route path="*" element={<Unavailable />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </Router>
    </AppProvider>
  );
}

export default App;
