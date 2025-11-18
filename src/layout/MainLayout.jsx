// src/layouts/MainLayout.jsx
import { Outlet } from "react-router-dom";
import Header from "../components/Headers";
import Footer from "../components/Footer";


export default function MainLayout() {
  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-b from-white to-indigo-50">
      <Header />
      <main className="flex-grow">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
