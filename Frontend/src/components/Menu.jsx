import React, { useState, useEffect } from "react";
import { FaUserCircle, FaMapMarkedAlt, FaHeart } from "react-icons/fa";
import { IoStorefront } from "react-icons/io5";
import { MdOutlineLogout, MdLightMode, MdMenu, MdClose } from "react-icons/md";
import { BiSolidOffer } from "react-icons/bi";
import { Link, useNavigate } from "react-router-dom";
import { logout } from "../api/auth";

const SideMenu = () => {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const email = localStorage.getItem("email");
  const [dark, setDark] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  // Detectar cambios de tamaño de pantalla
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
      if (window.innerWidth >= 768) {
        setIsOpen(false); // Cerrar menú en desktop si estaba abierto
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const darkModeHandler = () => {
    setDark(!dark);
    document.body.classList.toggle("dark");
  };

  const handleLogout = async () => {
    try {
      await logout(token);
      navigate("/");
    } catch (error) {}
  };

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  const closeMenu = () => {
    setIsOpen(false);
  };

  // Contenido del menú (reutilizable)
  const MenuContent = () => (
    <>
      <div className="flex flex-col justify-between h-full">
        <div>

          <nav className="mt-4">
            <Link to={"/map"} onClick={closeMenu}>
              <div className="flex items-center p-4 gap-3 cursor-pointer hover:bg-orange-300 dark:hover:bg-gray-700 transition-colors">
                <FaMapMarkedAlt size={20} color={"#FFFFFF"} />
                <span>Mapa</span>
              </div>
            </Link>
            <Link to={"/favorites"} onClick={closeMenu}>
              <div className="flex items-center p-4 gap-3 cursor-pointer hover:bg-orange-300 dark:hover:bg-gray-700 transition-colors">
                <FaHeart size={20} color={"#FFFFFF"} />
                <span>Favoritos</span>
              </div>
            </Link>
            <Link to={"/offers"} onClick={closeMenu}>
              <div className="flex items-center p-4 gap-3 cursor-pointer hover:bg-orange-300 dark:hover:bg-gray-700 transition-colors">
                <BiSolidOffer size={20} color={"#FFFFFF"} />
                <span>Ofertas</span>
              </div>
            </Link>
            <Link to={"/stores"} onClick={closeMenu}>
              <div className="flex items-center p-4 gap-3 cursor-pointer hover:bg-orange-300 dark:hover:bg-gray-700 transition-colors">
                <IoStorefront size={20} color={"#FFFFFF"} />
                <span>Tiendas</span>
              </div>
            </Link>
          </nav>
        </div>

        {/* Footer del menú */}
        <div className="border-t border-white/20">
          <div className="flex items-center p-4 gap-3">
            <FaUserCircle size={20} color={"#FFFFFF"} />
            <div>
              <p className="text-sm">{email}</p>
            </div>
          </div>
          <div
            onClick={handleLogout}
            className="flex items-center p-4 gap-3 cursor-pointer hover:bg-pink-400 dark:hover:bg-gray-700 transition-colors"
          >
            <MdOutlineLogout size={20} color={"#FFFFFF"} />
            <span>Cerrar sesión</span>
          </div>
          <div
            className="flex items-center p-4 gap-3 cursor-pointer hover:bg-pink-400 dark:hover:bg-gray-700 transition-colors"
            onClick={darkModeHandler}
          >
            <MdLightMode size={20} color={"#FFFFFF"} />
            <span>Modo claro/oscuro</span>
          </div>
        </div>
      </div>
    </>
  );

  return (
    <>
      {isMobile && (
        <button
          onClick={toggleMenu}
          className="fixed top-4 left-4 z-[1100] bg-gradient-to-br from-orange to-pink dark:from-gray-800 dark:to-gray-800 p-3 rounded-lg shadow-lg text-white hover:opacity-90 transition-opacity"
          aria-label="Menú"
        >
          {isOpen ? <MdClose size={24} /> : <MdMenu size={24} />}
        </button>
      )}

      {isMobile && isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-[1090] transition-opacity duration-300"
          onClick={closeMenu}
        />
      )}

      <div
        className={`
          fixed top-0 left-0 h-screen bg-gradient-to-br from-orange to-pink dark:from-gray-800 dark:to-gray-800 text-white
          transition-all duration-300 ease-in-out z-[1095]
          ${isMobile 
            ? `${isOpen ? 'w-72 translate-x-0' : 'w-72 -translate-x-full'} shadow-2xl` 
            : 'w-64 translate-x-0 shadow-lg'}
        `}
      >
        <div className="h-full overflow-y-auto">
          <MenuContent />
        </div>
      </div>

      <div className="hidden md:block md:w-64 flex-shrink-0" />

      {isMobile && <div className="h-20 md:hidden" />}
    </>
  );
};

export default SideMenu;