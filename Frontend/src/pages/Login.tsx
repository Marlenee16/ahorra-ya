import React, { useState, useEffect } from "react";
import logo from "../assets/img/logo.png";
import { FcGoogle } from "react-icons/fc";
import { MdLightMode, MdDarkMode } from "react-icons/md";
import { useNavigate } from "react-router-dom";
import { LoginFormData } from "../interfaces/LoginFormData";
import { useGoogleLogin } from "@react-oauth/google";
import { getUserByEmail, login, loginWithGoogle } from "../api/auth";
import { ToastContainer } from "react-toastify";

const Login = () => {
  const navigate = useNavigate();
  const [dark, setDark] = useState(() => {
    // Verificar si hay una preferencia guardada
    const savedTheme = localStorage.getItem("theme");
    const isDark = savedTheme === "dark" || 
      (savedTheme === null && window.matchMedia("(prefers-color-scheme: dark)").matches);
    return isDark;
  });
  
  const [formData, setFormData] = useState<LoginFormData>({
    email: "",
    password: "",
  });

  // Aplicar tema al cargar y cuando cambie
  useEffect(() => {
    if (dark) {
      document.body.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.body.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [dark]);

  const toggleDarkMode = () => {
    setDark(!dark);
  };

  //Handle email and password input
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prevState) => ({
      ...prevState,
      [name]: value,
    }));
  };

  //Login with email and password
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      const token = await login(formData);
      localStorage.setItem("token", token);
      localStorage.setItem("email", formData.email);
      navigate("/map");
    } catch (error) {
      console.error("Login error:", error);
    }
  };

  //Login with Google
  const loginGoogle = useGoogleLogin({
    onSuccess: async (accessToken) => {
      const userData = await fetch(
        "https://www.googleapis.com/oauth2/v1/userinfo?alt=json",
        {
          headers: {
            Authorization: `Bearer ${accessToken.access_token}`,
          },
        }
      ).then((res) => res.json());

      const user = await getUserByEmail(userData.email);
      if (user) {
        const token = await loginWithGoogle({ email: userData.email });
        localStorage.setItem("token", token);
        localStorage.setItem("email", userData.email);
        navigate("/map");
      } else {
        navigate("/signin", { state: { email: userData.email } });
      }
    },
  });

  return (
    <div className={`relative min-h-screen flex flex-col justify-center items-center overflow-hidden transition-colors duration-300 ${
      dark 
        ? "bg-gradient-to-b from-gray-900 to-gray-800" 
        : "bg-gradient-to-b from-[#FF8E9D] to-[#FFA48B]"
    }`}>
      <ToastContainer theme={dark ? "dark" : "light"} />
      
      {/* Botón de modo oscuro */}
      <button
        onClick={toggleDarkMode}
        className="absolute top-4 right-4 z-30 bg-white/20 backdrop-blur-md p-3 rounded-full shadow-lg hover:scale-110 transition-transform duration-300"
        aria-label="Cambiar tema"
      >
        {dark ? (
          <MdLightMode size={24} className="text-yellow-400" />
        ) : (
          <MdDarkMode size={24} className="text-gray-800" />
        )}
      </button>

      <form
        onSubmit={handleSubmit}
        className={`absolute w-[90vw] md:w-[70vw] lg:w-[60vw] h-auto min-h-[600px] md:h-[70%] grid grid-cols-1 md:grid-cols-2 rounded-2xl overflow-hidden z-20 shadow-[-12px_12px_11px_0px_#F9546B] transition-colors duration-300 ${
          dark ? "bg-gray-800" : "bg-white"
        }`}
      >
        <div className="flex justify-center items-center p-8">
          <img src={logo} alt="logo" className="w-2/4 md:w-3/5" />
        </div>
        <div className={`flex flex-col justify-evenly items-center rounded-2xl transition-colors duration-300 ${
          dark ? "bg-gray-700" : "bg-[#F9546B]"
        }`}>
          <div>
            <h1 className={`text-2xl md:text-3xl font-bold text-center ${
              dark ? "text-white" : "text-white"
            }`}>
              Inicio de sesión
            </h1>
            <h2 className={`text-center text-sm md:text-base ${
              dark ? "text-gray-300" : "text-white"
            }`}>
              ¡Bienvenido!
            </h2>
          </div>
          
          <div className="w-4/5 md:w-3/5">
            <p className={`mb-2 ${dark ? "text-gray-200" : "text-white"}`}>
              Usuario
            </p>
            <input
              type="text"
              name="email"
              className={`w-full p-2 border rounded-md transition-colors duration-300 ${
                dark 
                  ? "border-gray-600 bg-gray-600 text-white placeholder-gray-400" 
                  : "border-white bg-transparent text-white placeholder-white/70"
              }`}
              placeholder="correo@ejemplo.com"
              value={formData.email}
              onChange={handleChange}
            />
            
            <p className={`pt-5 mb-2 ${dark ? "text-gray-200" : "text-white"}`}>
              Contraseña
            </p>
            <input
              type="password"
              name="password"
              className={`w-full p-2 border rounded-md transition-colors duration-300 ${
                dark 
                  ? "border-gray-600 bg-gray-600 text-white placeholder-gray-400" 
                  : "border-white bg-transparent text-white placeholder-white/70"
              }`}
              placeholder="••••••••"
              value={formData.password}
              onChange={handleChange}
            />
          </div>
          
          <div className="w-4/5 md:w-3/5 flex flex-col gap-3">
            <button 
              type="submit" 
              className={`py-3 rounded-lg font-semibold transition-all duration-300 hover:scale-105 ${
                dark 
                  ? "bg-blue-600 hover:bg-blue-700 text-white" 
                  : "bg-[#FF8E9D] hover:bg-[#ff7a8c] text-white"
              }`}
            >
              Iniciar Sesión
            </button>
            
            <button
              className={`py-3 rounded-lg relative font-semibold transition-all duration-300 hover:scale-105 ${
                dark 
                  ? "bg-gray-600 hover:bg-gray-500 text-white" 
                  : "bg-white hover:bg-gray-100 text-black"
              }`}
              onClick={(e) => {
                e.preventDefault();
                loginGoogle();
              }}
            >
              <span className="absolute left-3 top-1/2 transform -translate-y-1/2">
                <FcGoogle size={25} />
              </span>
              Iniciar sesión con Google
            </button>
          </div>
        </div>
      </form>
      
      {/* Elementos decorativos */}
      <span className={`rounded-full size-[30vw] absolute -bottom-[20%] -left-20 z-10 transition-colors duration-300 ${
        dark ? "bg-gray-600/20" : "bg-white/25"
      }`}></span>
      <span className={`rounded-full size-[30vw] absolute -top-[30%] -right-40 z-10 transition-colors duration-300 ${
        dark ? "bg-gray-600/20" : "bg-white/25"
      }`}></span>
      <span className={`rounded-full size-[20vw] absolute top-[10%] -right-40 z-10 transition-colors duration-300 ${
        dark ? "bg-gray-600/20" : "bg-white/25"
      }`}></span>
    </div>
  );
};

export default Login;