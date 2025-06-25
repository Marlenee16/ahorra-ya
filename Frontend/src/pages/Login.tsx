import React, { useState, ChangeEvent, FormEvent } from "react";
import logo from "../assets/img/logo.png";
import { FcGoogle } from "react-icons/fc";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { LoginFormData } from "../interfaces/LoginFormData";
import { useGoogleLogin } from "@react-oauth/google";
import { getUserByEmail, login, loginWithGoogle, signup } from "../api/auth";
import { ToastContainer, toast } from "react-toastify";

const Login = () => {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [formData, setFormData] = useState<LoginFormData>({
    email: "",
    password: "",
  });
  const [signupData, setSignupData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
  });

  //Handle email and password input for login
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prevState) => ({
      ...prevState,
      [name]: value,
    }));
  };

  //Manejo de input para el formulario de registro
  const handleSignupChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setSignupData((prevState) => ({
      ...prevState,
      [name]: value,
    }));
  };

  //Login with email and password
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const token = await login(formData);
      localStorage.setItem("token", token);
      localStorage.setItem("email", formData.email);
      navigate("/map");
    } catch (error) {
      // Error manejado por la función de la API
    }
  };

  //Registro con email y contraseña
  const handleSignupSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (signupData.password !== signupData.confirmPassword) {
      toast.error("Las contraseñas no coinciden");
      return;
    }
    try {
      await signup({ username: signupData.email, password: signupData.password });
      toast.success("Usuario creado con éxito. Por favor inicia sesión.");
      setIsLogin(true);
      setSignupData({ email: "", password: "", confirmPassword: "" });
    } catch (error) {
      // Error manejado por la función de la API
    }
  };

  //Inicio de sesión con Google
  const loginGoogle = useGoogleLogin({
    onSuccess: async (accessToken) => {
      //Obtener datos del usuario de la cuenta de Google
      const userData = await fetch(
        "https://www.googleapis.com/oauth2/v1/userinfo?alt=json",
        {
          headers: {
            Authorization: `Bearer ${accessToken.access_token}`,
          },
        }
      ).then((res) => res.json());

      const user = await getUserByEmail(userData.email);
      //If user exists, login with Google. If not, redirect to sign in page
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
    <div className="relative bg-gradient-to-b from-[#FF8E9D] to-[#FFA48B] h-screen flex flex-col justify-center items-center overflow-hidden">
      <ToastContainer />
      <form
        onSubmit={isLogin ? handleSubmit : handleSignupSubmit}
        className="absolute bg-white w-[70vw] h-[70%] grid grid-cols-1 md:grid-cols-2 rounded-2xl overflow-hidden text-white z-20 shadow-[-12px_12px_11px_0px_#F9546B]"
      >
        <div className="flex justify-center items-center">
          <img src={logo} alt="logo" className="w-2/4" />
        </div>
        <div className="flex flex-col justify-evenly items-center bg-[#F9546B] rounded-2xl">
          <div>
            <h1 className="text-3xl">
              {isLogin ? "Inicio de sesión" : "Crear cuenta"}
            </h1>
            <h2 className="text-center">
              {isLogin ? "¡Bienvenido!" : "¡Únete a nosotros!"}
            </h2>
          </div>
          
          {isLogin ? (
            // Login Form
            <div className="w-3/5">
              <p>Usuario</p>
              <input
                type="text"
                name="email"
                className="w-full p-2 border border-white bg-transparent rounded-md"
                value={formData.email}
                onChange={handleChange}
              />
              <p className="pt-5">Contraseña</p>
              <div className="relative">
                <input
                  type={showLoginPassword ? "text" : "password"}
                  name="password"
                  className="w-full p-2 pr-10 border border-white bg-transparent rounded-md"
                  value={formData.password}
                  onChange={handleChange}
                />
                <button
                  type="button"
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 text-white hover:text-gray-200"
                  onClick={() => setShowLoginPassword(!showLoginPassword)}
                >
                  {showLoginPassword ? <FaEyeSlash size={16} /> : <FaEye size={16} />}
                </button>
              </div>

            </div>
          ) : (
            // Signup Form
            <div className="w-3/5">
              <p>Correo electrónico</p>
              <input
                type="email"
                name="email"
                className="w-full p-2 border border-white bg-transparent rounded-md"
                value={signupData.email}
                onChange={handleSignupChange}
              />
              <p className="pt-5">Contraseña</p>
              <div className="relative">
                <input
                  type={showSignupPassword ? "text" : "password"}
                  name="password"
                  className="w-full p-2 pr-10 border border-white bg-transparent rounded-md"
                  value={signupData.password}
                  onChange={handleSignupChange}
                />    
                <button
                  type="button"
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 text-white hover:text-gray-200"
                  onClick={() => setShowSignupPassword(!showSignupPassword)}
                >
                  {showSignupPassword ? <FaEyeSlash size={16} /> : <FaEye size={16} />}
                </button>
              </div>  
              <p className="pt-5">Confirmar contraseña</p>
              <div className="relative">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  className="w-full p-2 pr-10 border border-white bg-transparent rounded-md"
                  value={signupData.confirmPassword}
                  onChange={handleSignupChange}
                />
              <button
                type="button"
                className="absolute right-2 top-1/2 transform -translate-y-1/2 text-white hover:text-gray-200"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                {showConfirmPassword ? <FaEyeSlash size={16} /> : <FaEye size={16} />}
              </button>
              </div>
            </div>
          )}
          
          <div className="w-3/5 flex flex-col">
            <button type="submit" className="bg-[#FF8E9D] py-3 rounded-lg mb-3">
              {isLogin ? "Iniciar Sesión" : "Crear Cuenta"}
            </button>
            
            {isLogin && (
              <button
                className="bg-white text-black p-3 rounded-lg relative mb-3"
                onClick={(e) => {
                  e.preventDefault();
                  loginGoogle();
                }}
              >
                <span className="absolute z-10 left-3">
                  <FcGoogle size={25} />
                </span>
                Iniciar sesión con Google
              </button>
            )}
            
            <div className="text-center">
              <button
                type="button"
                className="text-sm underline hover:no-underline"
                onClick={() => {
                  setIsLogin(!isLogin);
                  // Clear forms when switching
                  setFormData({ email: "", password: "" });
                  setSignupData({ email: "", password: "", confirmPassword: "" });
                  setShowLoginPassword(false);
                  setShowSignupPassword(false);
                  setShowConfirmPassword(false);
                }}
              >
                {isLogin 
                  ? "¿No tienes una cuenta? Regístrate" 
                  : "¿Ya tienes una cuenta? Inicia sesión"
                }
              </button>
            </div>
          </div>
        </div>
      </form>
      <span className="rounded-full size-[30vw] bg-white opacity-25 absolute -bottom-[20%] -left-20 z-10"></span>
      <span className="rounded-full size-[30vw] bg-white opacity-25 absolute -top-[30%] -right-40 z-10"></span>
      <span className="rounded-full size-[20vw] bg-white opacity-25 absolute top-[10%] -right-40 z-10"></span>
    </div>
  );
};

export default Login;
