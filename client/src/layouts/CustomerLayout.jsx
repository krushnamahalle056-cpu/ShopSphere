import { Outlet } from "react-router-dom";
import Navbar from "../components/layout/Navbar.jsx";
import Footer from "../components/layout/Footer.jsx";

// Wraps every customer page: Navbar on top, page in the middle, Footer at the bottom
const CustomerLayout = () => (
  <div className="flex min-h-screen flex-col">
    <a
      href="#main"
      className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-white focus:px-3 focus:py-2"
    >
      Skip to content
    </a>
    <Navbar />
    <main id="main" className="flex-1">
      <Outlet />
    </main>
    <Footer />
  </div>
);

export default CustomerLayout;
