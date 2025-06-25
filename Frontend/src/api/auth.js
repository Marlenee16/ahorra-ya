import axios from "axios";
import { toast } from "react-toastify";

const baseURL = "http://localhost:8080";

const getUserByEmail = (email) => {
  return new Promise((resolve, reject) => {
    axios
      .get(baseURL + `/auth/${email}`)
      .then((response) => {
        resolve(response.data);
      })
      .catch((error) => {
        reject(error.response.data.message);
        toast.error(error.response.data.message);
      });
  });
};

const signup = (data) => {
  return new Promise((resolve, reject) => {
    axios
      .post(baseURL + "/auth/signup", data)
      .then((response) => {
        resolve(response.data);
        toast.success("Usuario creado con éxito, redirigiendo...");
      })
      .catch((error) => {
        // Manejo de diferentes tipos de errores
        let errorMessage = "Error al crear el usuario";
        
        if (error.response && error.response.data) {
          // Manejo de errores de validación de Spring Boot
          if (error.response.data.username && Array.isArray(error.response.data.username)) {
            errorMessage = error.response.data.username[0];
          } else if (error.response.data.password && Array.isArray(error.response.data.password)) {
            errorMessage = error.response.data.password[0];
          } else if (error.response.data.message) {
            errorMessage = error.response.data.message;
          }
        }
        
        reject(errorMessage);
        toast.error(errorMessage);
      });
  });
};

const login = (data) => {
  return new Promise((resolve, reject) => {
    axios
      .post(baseURL + "/auth/login", data)
      .then((response) => {
        resolve(response.data.token);
      })
      .catch((error) => {
        reject(error.response.data.message);
        toast.error("Usuario o contraseña incorrectos");
      });
  });
};

const loginWithGoogle = (data) => {
  return new Promise((resolve, reject) => {
    axios
      .post(baseURL + "/auth/login-google", data)
      .then((response) => {
        resolve(response.data.token);
      })
      .catch((error) => {
        reject(error.response.data.message);
        toast.error("Usuario o contraseña incorrectos");
      });
  });
};

const logout = (token) => {
  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
  return new Promise((resolve, reject) => {
    axios
      .post(baseURL + "/user/logout", null, config)
      .then((response) => {
        resolve(response.data);
        localStorage.removeItem("token");
        localStorage.removeItem("email");
      })
      .catch((error) => {
        reject(error.response.data.message);
        toast.error(error.response.data.message);
      });
  });
};

export { getUserByEmail, signup, login, loginWithGoogle, logout };
