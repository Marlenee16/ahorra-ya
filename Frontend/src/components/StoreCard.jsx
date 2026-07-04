import React, { useEffect, useState } from "react";
import { Card } from "antd";
import { TbMapPinFilled } from "react-icons/tb";
import { getStoreImage } from "../api/images";

const StoreCard = ({
  id,
  name,
  description,
  department,
  municipality,
  address,
  store,
}) => {
  const token = localStorage.getItem("token");
  const [image, setImage] = useState();

  // "store" cambia de referencia cuando la lista se refresca (ej. tras editar),
  // así la card vuelve a descargar la imagen sin recargar la página
  useEffect(() => {
    const fetchImage = async () => {
      try {
        const imageURL = await getStoreImage(token, id);
        setImage((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return imageURL;
        });
      } catch (error) {}
    };
    fetchImage();
  }, [id, token, store]);

  return (
    <Card
      id={id}
      hoverable
      style={{
        width: 300,
        height: 345,
      }}
      className="shadow-md flex flex-col justify-between"
      cover={
        <img className="object-scale-down h-48 w-24" alt={name} src={image} />
      }
    >
      <p className="text-lg ">{name}</p>
      <p className="-mt-2 font-thin">{description}</p>
      <div className="flex flex-col justify-between pt-2">
        <div className="flex items-start gap-2">
          <TbMapPinFilled size={20} />
          <p>
            {address}, {municipality.name}, {department.name}
          </p>
        </div>
      </div>
    </Card>
  );
};
export default StoreCard;
