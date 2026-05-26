import axios from "axios";

// 🏁 CONFIGURACIÓN REAL: Puerto 8080 + Ruta del StoreController
const API_URL = "http://localhost:8080/store";

export const getHeatmapDataService = async (token) => {
  try {
    const response = await axios.get(`${API_URL}/heatmap`, {
      headers: {
        Authorization: `Bearer ${token}`, // Requerido por el backend para validar el usuario
      },
    });
    return response.data; // Retorna la lista de StoreHeatmapDTO [{latitude, longitude, offerCount}, ...]
  } catch (error) {
    console.error("Error en getHeatmapDataService:", error);
    throw error;
  }
};