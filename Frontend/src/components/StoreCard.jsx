import React, { useEffect, useState } from "react";
import { Card, Rate } from "antd";
import { TbMapPinFilled } from "react-icons/tb";
import { getStoreImage } from "../api/images";

const StoreCard = ({
  id,
  name,
  description,
  department,
  municipality,
  address,
  averageRating,
}) => {
  const token = localStorage.getItem("token");
  const [image, setImage] = useState();

  useEffect(() => {
    const fetchImage = async () => {
      try {
        const imageURL = await getStoreImage(token, id);
        setImage(imageURL);
      } catch (error) {}
    };
    fetchImage();
  }, [id, token]);

  return (
    <Card
      id={id}
      hoverable
      style={{
        width: 300,
        height: 360,
      }}
      className="shadow-md flex flex-col justify-between"
      cover={
        <img className="object-scale-down h-48 w-24" alt={name} src={image} />
      }
    >
      <div>
        <p className="text-lg font-semibold">{name}</p>
        {averageRating !== undefined && averageRating > 0 ? (
          <div className="-mt-1 flex items-center gap-1">
            <Rate disabled allowHalf value={averageRating} style={{ fontSize: 13 }} />
            <span className="text-xs text-secondary-text text-gray-500">({averageRating.toFixed(1)})</span>
          </div>
        ) : (
          <div className="-mt-1 flex items-center gap-1">
            <Rate disabled value={0} style={{ fontSize: 13 }} />
            <span className="text-xs text-secondary-text text-gray-400 font-light">(Sin calificar)</span>
          </div>
        )}
        <p className="mt-1 font-thin line-clamp-2 text-sm text-gray-600">{description}</p>
      </div>
      <div className="flex flex-col justify-between pt-2">
        <div className="flex items-start gap-2">
          <TbMapPinFilled size={20} className="text-gray-500 shrink-0" />
          <p className="text-xs text-gray-500">
            {address}, {municipality.name}, {department.name}
          </p>
        </div>
      </div>
    </Card>
  );
};
export default StoreCard;
