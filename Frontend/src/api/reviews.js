import axios from "axios";
import { toast } from "react-toastify";

const baseURL = "http://localhost:8080";

const createReviewService = (token, data) => {
  return new Promise((resolve, reject) => {
    const config = {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
    axios
      .post(baseURL + "/review/", data, config)
      .then((response) => {
        resolve(response.data.message);
        toast.success("Reseña agregada con éxito!");
      })
      .catch((error) => {
        const errorMsg = error.response?.data?.message || "Error al agregar la reseña";
        reject(errorMsg);
        toast.error(errorMsg);
      });
  });
};

const getReviewsByStoreService = (token, storeId) => {
  return new Promise((resolve, reject) => {
    const config = {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
    axios
      .get(baseURL + `/review/store/${storeId}`, config)
      .then((response) => {
        resolve(response.data);
      })
      .catch((error) => {
        const errorMsg = error.response?.data?.message || "Error al obtener las reseñas";
        reject(errorMsg);
        toast.error(errorMsg);
      });
  });
};

const updateReviewService = (token, reviewId, data) => {
  return new Promise((resolve, reject) => {
    const config = {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
    axios
      .put(baseURL + `/review/${reviewId}`, data, config)
      .then((response) => {
        resolve(response.data.message);
        toast.success("Reseña actualizada con éxito!");
      })
      .catch((error) => {
        const errorMsg = error.response?.data?.message || "Error al actualizar la reseña";
        reject(errorMsg);
        toast.error(errorMsg);
      });
  });
};

const deleteReviewService = (token, reviewId) => {
  return new Promise((resolve, reject) => {
    const config = {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    };
    axios
      .delete(baseURL + `/review/${reviewId}`, config)
      .then((response) => {
        resolve(response.data.message);
        toast.success("Reseña eliminada!");
      })
      .catch((error) => {
        const errorMsg = error.response?.data?.message || "Error al eliminar la reseña";
        reject(errorMsg);
        toast.error(errorMsg);
      });
  });
};

export {
  createReviewService,
  getReviewsByStoreService,
  updateReviewService,
  deleteReviewService
};
