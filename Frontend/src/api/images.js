import { toast } from "react-toastify";
import axios from "axios";

const baseURL = "http://localhost:8080/";

const createImageService = (token, data) => {
  return new Promise((resolve, reject) => {
    if (!token) {
      const error = new Error("No authentication token provided");
      console.error("Error: No token provided");
      toast.error("Usuario no autenticado");
      reject(error);
      return;
    }

    console.log("Creating image with data:");
    for (let [key, value] of data.entries()) {
      console.log(`${key}:`, value);
    }

    const config = {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "multipart/form-data",
      },
    };

    axios
      .post(baseURL + "image/", data, config)
      .then((response) => {
        console.log("Image creation successful:", response.data);
        resolve(response.data.message || "Imagen creada exitosamente");
        toast.success("Imagen creada exitosamente");
      })
      .catch((error) => {
        console.error("Error creating image:", error);
        console.error("Error response:", error.response);
        console.error("Error status:", error.response?.status);
        console.error("Error data:", error.response?.data);
        
        if (error.response?.status === 500) {
          console.error("Internal Server Error - Check backend logs");
          reject("Error interno del servidor al crear imagen");
          toast.error("Error interno del servidor al crear imagen");
        } else if (error.response?.status === 400) {
          console.error("Bad Request - Invalid data format");
          reject("Datos inválidos para crear imagen");
          toast.error("Datos inválidos para crear imagen");
        } else if (error.response?.data?.message) {
          reject(error.response.data.message);
          toast.error(error.response.data.message);
        } else {
          reject("Error al crear imagen");
          toast.error("Error al crear imagen");
        }
      });
  });
};

const getStoreImage = (token, id) => {
  return new Promise((resolve, reject) => {
    // Verificar que el token existe
    if (!token) {
      const error = new Error("No authentication token provided");
      console.error("Error: No token provided");
      toast.error("Usuario no autenticado");
      reject(error);
      return;
    }

    console.log("Getting store image for ID:", id);
    
    axios
      .get(baseURL + `image/store/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        responseType: "arraybuffer",
      })
      .then((response) => {
        const imageBlob = new Blob([response.data], { type: "image/jpeg" });
        const imageURL = URL.createObjectURL(imageBlob);
        console.log("Store image loaded successfully");
        resolve(imageURL);
      })
      .catch((error) => {
        console.log("Error getting store image:", error.response?.status);
        
        // Si es 404, la tienda no tiene imagen
        if (error.response?.status === 404) {
          console.log("Store has no image (404)");
          resolve(null); // No hay imagen, devolver null
        } else {
          console.error("Error loading store image:", error);
          reject(error);
          if (error.response?.data?.message) {
            toast.error(error.response.data.message);
          } else {
            toast.error("Error al cargar la imagen de la tienda");
          }
        }
      });
  });
};
  

const getOfferImage = (token, id) => {
  return new Promise((resolve, reject) => {
    const config = {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      responseType: "arraybuffer",
    };
    axios
      .get(baseURL + `image/offer/${id}`, config)
      .then((response) => {
        const imageBlob = new Blob([response.data], { type: "image/jpeg" });
        const imageURL = URL.createObjectURL(imageBlob);
        resolve(imageURL);
      })
      .catch((error) => {
        reject(error);
        toast.error(error.response.data.message);
      });
  });
};

const getInfoStoreImage = (token, id) => {
  return new Promise((resolve, reject) => {
    // Verificar que el token existe
    if (!token) {
      const error = new Error("No authentication token provided");
      console.error("Error: No token provided");
      toast.error("Usuario no autenticado");
      reject(error);
      return;
    }

    const config = {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
    
    console.log("Getting image info for store:", id);
    
    axios
      .get(baseURL + `image/info/store/${id}`, config)
      .then((response) => {
        console.log("Image info response:", response.data);
        if (response.data && response.data.length > 0) {
          resolve(response.data[0].idImage);
        } else {
          // La respuesta está vacía, no hay imágenes
          resolve(null);
        }
      })
      .catch((error) => {
        console.log("Error response:", error.response);
        
        // Si es 404, significa que la tienda no tiene imágenes
        if (error.response?.status === 404) {
          console.log("Store has no images (404)");
          resolve(null); // No hay imágenes, no es un error
        } else {
          // Otros errores sí son problemáticos
          console.error("Error getting store image info:", error);
          if (error.response?.data?.message) {
            reject(error.response.data.message);
            toast.error(error.response.data.message);
          } else {
            reject("Error al obtener información de la imagen");
            toast.error("Error al obtener información de la imagen");
          }
        }
      });
  });
};

const getInfoOfferImage = (token, id) => {
  return new Promise((resolve, reject) => {
    // Verificar que el token existe
    if (!token) {
      const error = new Error("No authentication token provided");
      console.error("Error: No token provided");
      toast.error("Usuario no autenticado");
      reject(error);
      return;
    }

    const config = {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
    
    console.log("Getting image info for offer:", id);
    
    axios
      .get(baseURL + `image/info/offer/${id}`, config)
      .then((response) => {
        console.log("Offer image info response:", response.data);
        if (response.data && response.data.length > 0) {
          resolve(response.data[0].idImage);
        } else {
          // La respuesta está vacía, no hay imágenes
          resolve(null);
        }
      })
      .catch((error) => {
        console.log("Error response:", error.response);
        
        // Si es 404, significa que la oferta no tiene imágenes
        if (error.response?.status === 404) {
          console.log("Offer has no images (404)");
          resolve(null); // No hay imágenes, no es un error
        } else {
          // Otros errores sí son problemáticos
          console.error("Error getting offer image info:", error);
          if (error.response?.data?.message) {
            reject(error.response.data.message);
            toast.error(error.response.data.message);
          } else {
            reject("Error al obtener información de la imagen");
            toast.error("Error al obtener información de la imagen");
          }
        }
      });
  });
};

const updateImageService = (token, data) => {
  return new Promise((resolve, reject) => {
    // Verificar que el token existe
    if (!token) {
      const error = new Error("No authentication token provided");
      console.error("Error: No token provided");
      toast.error("Usuario no autenticado");
      reject(error);
      return;
    }

    console.log("Updating image with data:");
    // Log FormData contents
    for (let [key, value] of data.entries()) {
      console.log(`${key}:`, value);
    }

    const config = {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "multipart/form-data",
      },
    };

    axios
      .put(baseURL + "image/", data, config)
      .then((response) => {
        console.log("Image update successful:", response.data);
        resolve(response.data.message);
        toast.success("Imagen actualizada exitosamente");
      })
      .catch((error) => {
        console.error("Error updating image:", error);
        console.error("Error response:", error.response);
        
        if (error.response?.status === 400) {
          console.error("Bad Request - Possible missing idImage or invalid data");
          reject("Datos inválidos para actualizar imagen");
          toast.error("Error: Datos inválidos para actualizar imagen");
        } else if (error.response?.data?.message) {
          reject(error.response.data.message);
          toast.error(error.response.data.message);
        } else {
          reject("Error al actualizar imagen");
          toast.error("Error al actualizar imagen");
        }
      });
  });
};

const handleImage = async (token, imageFile, options) => {
  try {
    const { storeId, offerId } = options;
    
    console.log("Handling image for:", { storeId, offerId });
    console.log("Image file:", imageFile);
    
    let existingImageId = null;
    
    // Verificar si ya tiene imagen
    if (storeId) {
      existingImageId = await getInfoStoreImage(token, storeId);
    } else if (offerId) {
      existingImageId = await getInfoOfferImage(token, offerId);
    }
    
    const formData = new FormData();
    formData.append("file", imageFile);
    
    // Agregar el ID correspondiente
    if (storeId) {
      formData.append("store", storeId);
    } else if (offerId) {
      formData.append("offer", offerId);
    }
    
    if (existingImageId) {
      // Actualizar imagen existente
      console.log("Updating existing image with ID:", existingImageId);
      formData.append("idImage", existingImageId);
      return await updateImageService(token, formData);
    } else {
      // Crear nueva imagen
      console.log("Creating new image");
      return await createImageService(token, formData);
    }
  } catch (error) {
    console.error("Error handling image:", error);
    throw error;
  }
};

// Mantener las funciones específicas como wrappers
const handleStoreImage = async (token, storeId, imageFile) => {
  return await handleImage(token, imageFile, { storeId });
};

const handleOfferImage = async (token, offerId, imageFile) => {
  return await handleImage(token, imageFile, { offerId });
};




export { createImageService, handleImage, handleStoreImage, handleOfferImage, getStoreImage, getOfferImage, getInfoStoreImage, getInfoOfferImage, updateImageService };
