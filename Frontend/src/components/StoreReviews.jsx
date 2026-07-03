import React, { useEffect, useState } from "react";
import { Rate, Input, Button, Popconfirm, Avatar, List, Select } from "antd";
import { UserOutlined, EditOutlined, DeleteOutlined, StarFilled } from "@ant-design/icons";
import dayjs from "dayjs";
import {
  createReviewService,
  getReviewsByStoreService,
  updateReviewService,
  deleteReviewService,
} from "../api/reviews";

const StoreReviews = ({ storeId, token, onReviewsChange }) => {
  const currentUserEmail = localStorage.getItem("email");
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [userReview, setUserReview] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [sortOrder, setSortOrder] = useState("desc");

  // Form states
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const fetchReviews = async () => {
    if (!storeId || !token) return;
    setLoading(true);
    try {
      const data = await getReviewsByStoreService(token, storeId);
      // Filter out only active reviews (the backend review response has active boolean)
      const activeReviews = data.filter((r) => r.active !== false);
      setReviews(activeReviews);

      // Find review of current user
      const myReview = activeReviews.find(
        (r) => r.username === currentUserEmail
      );
      if (myReview) {
        setUserReview(myReview);
      } else {
        setUserReview(null);
      }

      // Calculate average rating
      const count = activeReviews.length;
      const average =
        count > 0
          ? (activeReviews.reduce((sum, r) => sum + r.rating, 0) / count).toFixed(1)
          : "0.0";
      
      if (onReviewsChange) {
        onReviewsChange(average, count);
      }
    } catch (error) {
      console.error("Error al obtener reseñas", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
    setIsEditing(false);
    setRating(0);
    setComment("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storeId, token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (rating === 0) {
      alert("Por favor selecciona una calificación de estrellas.");
      return;
    }
    setSubmitting(true);
    try {
      if (isEditing && userReview) {
        await updateReviewService(token, userReview.idReview, {
          rating,
          comment,
        });
      } else {
        await createReviewService(token, {
          store: storeId,
          rating,
          comment,
        });
      }
      setIsEditing(false);
      setRating(0);
      setComment("");
      await fetchReviews();
    } catch (error) {
      console.error(error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!userReview) return;
    try {
      await deleteReviewService(token, userReview.idReview);
      setUserReview(null);
      await fetchReviews();
    } catch (error) {
      console.error(error);
    }
  };

  const handleStartEdit = () => {
    setIsEditing(true);
    setRating(userReview.rating);
    setComment(userReview.comment || "");
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setRating(0);
    setComment("");
  };

  // Get name representation from email
  const getNameRepresentation = (email) => {
    if (!email) return "Usuario";
    return email.split("@")[0];
  };

  // Convert array representation [YYYY, MM, DD, hh, mm, ss] to Date
  const parseDate = (dateVal) => {
    if (!dateVal) return null;
    if (Array.isArray(dateVal)) {
      const [year, month, day, hour, minute, second] = dateVal;
      return new Date(year, month - 1, day, hour || 0, minute || 0, second || 0);
    }
    return dateVal;
  };

  // Get relative date string: Hace Xh/Xm/unos momentos (if today), Ayer, Hace X días, or full date
  const getRelativeDate = (dateVal) => {
    const parsed = parseDate(dateVal);
    if (!parsed) return "";
    
    const now = dayjs();
    const reviewDate = dayjs(parsed);
    const diffDays = now.startOf('day').diff(reviewDate.startOf('day'), 'day');
    
    if (diffDays <= 0) {
      const diffHours = now.diff(reviewDate, 'hour');
      if (diffHours >= 1) {
        return `Hace ${diffHours}h`;
      }
      const diffMinutes = now.diff(reviewDate, 'minute');
      if (diffMinutes >= 1) {
        return `Hace ${diffMinutes}m`;
      }
      return "Hace unos momentos";
    } else if (diffDays === 1) {
      return "Ayer";
    } else if (diffDays > 1 && diffDays < 7) {
      return `Hace ${diffDays} días`;
    } else {
      return dayjs(parsed).format("DD/MM/YYYY");
    }
  };

  // Separation of other users' reviews and sorting by date
  const otherReviews = reviews
    .filter((r) => r.username !== currentUserEmail)
    .sort((a, b) => {
      const dateA = new Date(parseDate(a.createdAt)).getTime();
      const dateB = new Date(parseDate(b.createdAt)).getTime();
      return sortOrder === "desc" ? dateB - dateA : dateA - dateB;
    });

  return (
    <div className="mt-6 text-black">
      <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
        <StarFilled className="text-yellow-500" />
        Reseñas y Calificaciones ({reviews.length})
      </h3>

      {/* User's Own Review Section */}
      <div className="mb-6 p-4 rounded-xl bg-orange bg-opacity-5 border border-orange border-opacity-20">
        {userReview && !isEditing ? (
          <div>
            <div className="flex justify-between items-start mb-2">
              <div>
                <span className="font-semibold text-sm text-gray-800 bg-orange bg-opacity-20 px-2 py-0.5 rounded-full mr-2">
                  Tu reseña
                </span>
                <span className="text-xs text-gray-500">
                  {getRelativeDate(userReview.createdAt)}
                </span>
              </div>
              <div className="flex gap-2">
                <Button
                  type="text"
                  icon={<EditOutlined />}
                  size="small"
                  onClick={handleStartEdit}
                  className="text-blue-600 hover:text-blue-800"
                >
                  Editar
                </Button>
                <Popconfirm
                  title="¿Eliminar reseña?"
                  description="¿Estás seguro de que deseas eliminar tu reseña?"
                  onConfirm={handleDelete}
                  okText="Sí, eliminar"
                  cancelText="Cancelar"
                  okButtonProps={{ danger: true }}
                >
                  <Button
                    type="text"
                    danger
                    icon={<DeleteOutlined />}
                    size="small"
                  >
                    Eliminar
                  </Button>
                </Popconfirm>
              </div>
            </div>
            <Rate disabled value={userReview.rating} className="text-orange" />
            <p className="mt-2 text-gray-700 whitespace-pre-line text-sm">
              {userReview.comment || <span className="italic text-gray-400">Sin comentario.</span>}
            </p>
          </div>
        ) : (
          <div>
            <h4 className="text-sm font-semibold mb-3 text-gray-800">
              {isEditing ? "Editar tu calificación" : "Califica esta tienda"}
            </h4>
            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
              <div>
                <label className="block text-xs text-gray-500 mb-1">Puntuación:</label>
                <Rate
                  value={rating}
                  onChange={setRating}
                  className="text-orange"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">
                  Comentario (opcional, máx 400 caracteres):
                </label>
                <Input.TextArea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Comparte tu experiencia en esta tienda..."
                  maxLength={400}
                  rows={3}
                  showCount
                  className="rounded-lg border-gray-300"
                />
              </div>
              <div className="flex gap-2 justify-end">
                {isEditing && (
                  <Button onClick={handleCancelEdit} disabled={submitting}>
                    Cancelar
                  </Button>
                )}
                <Button
                  type="primary"
                  htmlType="submit"
                  loading={submitting}
                  className="bg-pink border-none text-white hover:bg-pink hover:bg-opacity-90 rounded-full px-5"
                >
                  {isEditing ? "Guardar cambios" : "Publicar reseña"}
                </Button>
              </div>
            </form>
          </div>
        )}
      </div>

      {/* Other Reviews List */}
      <div className="mt-4">
        <div className="flex justify-between items-center mb-3">
          <h4 className="text-sm font-semibold text-gray-600 m-0">
            Opiniones de otros usuarios
          </h4>
          <Select
            value={sortOrder}
            onChange={setSortOrder}
            size="small"
            style={{ width: 140 }}
            options={[
              { value: "desc", label: "Más recientes" },
              { value: "asc", label: "Más antiguas" },
            ]}
          />
        </div>
        {otherReviews.length === 0 ? (
          <p className="text-sm text-gray-400 italic py-4 text-center">
            No hay otras opiniones para esta tienda.
          </p>
        ) : (
          <List
            itemLayout="horizontal"
            dataSource={otherReviews}
            loading={loading}
            renderItem={(item) => (
              <List.Item className="border-b border-gray-100 last:border-0 py-4">
                <List.Item.Meta
                  avatar={
                    <Avatar icon={<UserOutlined />} className="bg-gray-300" />
                  }
                  title={
                    <div className="flex justify-between items-center">
                      <span className="font-semibold text-sm">
                        {getNameRepresentation(item.username)}
                      </span>
                      <span className="text-xs text-gray-400 font-normal">
                        {getRelativeDate(item.createdAt)}
                      </span>
                    </div>
                  }
                  description={
                    <div className="mt-1">
                      <Rate
                        disabled
                        value={item.rating}
                        className="text-orange text-xs"
                      />
                      <p className="mt-2 text-gray-700 text-sm whitespace-pre-line">
                        {item.comment}
                      </p>
                    </div>
                  }
                />
              </List.Item>
            )}
          />
        )}
      </div>
    </div>
  );
};

export default StoreReviews;
