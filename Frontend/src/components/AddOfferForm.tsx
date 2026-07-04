import React, { useEffect, useState } from "react";
import { Button, DatePicker, Form, Input, Modal, Select, Upload} from "antd";
import { getAllCategoriesService } from "../api/categories";
import { Category } from "../interfaces/Categories";
import { createOfferService } from "../api/offer";
import { createImageService } from "../api/images";
import { BsUpload } from "react-icons/bs";

type AddOfferFormProps = {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  handleUpdateOffers: React.Dispatch<React.SetStateAction<boolean>>;
  idStore: string;
};

const AddOfferForm = ({
  open,
  setOpen,
  handleUpdateOffers,
  idStore,
}: AddOfferFormProps) => {
  const token = localStorage.getItem("token");

  const [categories, setCategories] = useState<Category[]>([]);
  const [image, setImage] = useState<File | null>(null);
  const [form] = Form.useForm();

  const handleGetAllCategories = async () => {
    try {
      const data = await getAllCategoriesService(token);
      setCategories(data);
    } catch (error) {}
  };

  useEffect(() => {
    handleGetAllCategories();
    // eslint-disable-next-line
  }, []);

  //Filter select options
  const filterOption = (
    input: string,
    option?: { label: string; value: string }
  ) => (option?.label ?? "").toLowerCase().includes(input.toLowerCase());

  const handleSubmit = async (values: any) => {
    if (!values.initDate || !values.priceNow) {
      return;
    }
    values.store = idStore;
    values.active = true;
    values.initDate = values.initDate.format("YYYY-MM-DD");
    values.endDate = values.priceNow.format("YYYY-MM-DD");
    values.priceNow = values.priceAfter;
    delete values.priceAfter;
try {
      // 1. Guardamos la oferta (gracias a nuestro cambio en offer.js, esto ahora devuelve el objeto completo)
      const response = await createOfferService(token, values);
      
      // 2. Extraemos el ID numérico limpio
      const cleanId = response?.idOffer || response?.id || response;

      // 3. Empaquetamos y enviamos la foto en el formato correcto (FormData)
      if (image && cleanId) {
        const formData = new FormData();
        formData.append("file", image);
        formData.append("offer", cleanId.toString());
        
        await createImageService(token, formData);
      }
      
      setOpen(false);
      handleUpdateOffers(true);
      form.resetFields();
      setImage(null);
    } catch (error) {
      console.error("Error al guardar la oferta:", error);
    }
  };

  return (
    <Modal
      title="Agregar oferta"
      style={{ top: 5 }}
      open={open}
      closable={false}
      footer={[]}
    >
      <Form
        onFinish={handleSubmit}
        className="flex flex-col gap-3"
        layout="vertical"
        form={form}
      >
        <div className="flex flex-col justify-between">
          <Form.Item
            label="Nombre"
            name="name"
            rules={[{ required: true, message: "Por favor ingrese un nombre" }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            label="Descripción"
            name="description"
            rules={[
              {
                required: true,
                message: "Por favor ingrese una descripción",
              },
            ]}
          >
            <Input.TextArea autoSize={{ minRows: 3, maxRows: 5 }} />
          </Form.Item>
          <span className="flex justify-between gap-4">
            <Form.Item
              label="Precio anterior"
              name="priceBefore"
              className="w-1/2"
              rules={[
                {
                  required: true,
                  message: "Por favor ingrese el precio anterior",
                },
                {
                  validator: (_, value) =>
                    !value || Number(value) > 0
                      ? Promise.resolve()
                      : Promise.reject(
                          new Error("El precio debe ser mayor a 0")
                        ),
                },
              ]}
            >
              <Input type="number" />
            </Form.Item>
            <Form.Item
              label="Precio actual"
              name="priceAfter"
              className="w-1/2"
              rules={[
                {
                  required: true,
                  message: "Por favor ingrese el precio actual",
                },
                {
                  validator: (_, value) =>
                    !value || Number(value) > 0
                      ? Promise.resolve()
                      : Promise.reject(
                          new Error("El precio debe ser mayor a 0")
                        ),
                },
              ]}
            >
              <Input type="number" />
            </Form.Item>
          </span>
          <span className="flex justify-between gap-4">
            <Form.Item
              label="Inicio de la oferta"
              name="initDate"
              className="w-1/2"
              rules={[
                {
                  required: true,
                  message: "Por favor seleccione la fecha de inicio",
                },
              ]}
            >
              <DatePicker
                style={{ width: "100%" }}
                placeholder="Seleccione una fecha"
              />
            </Form.Item>
            <Form.Item
              label="Fin de la oferta"
              name="priceNow"
              className="w-1/2"
              dependencies={["initDate"]}
              rules={[
                {
                  required: true,
                  message: "Por favor seleccione la fecha de fin",
                },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    const init = getFieldValue("initDate");
                    if (!value || !init || !value.isBefore(init, "day")) {
                      return Promise.resolve();
                    }
                    return Promise.reject(
                      new Error(
                        "La fecha de fin no puede ser anterior a la de inicio"
                      )
                    );
                  },
                }),
              ]}
            >
              <DatePicker
                style={{ width: "100%" }}
                placeholder="Seleccione una fecha"
              />
            </Form.Item>
          </span>
          <Form.Item
            label="Categoría"
            name="category"
            rules={[
              { required: true, message: "Por favor seleccione una categoría" },
            ]}
          >
            <Select
              showSearch
              placeholder="Seleccione una categoría"
              optionFilterProp="children"
              filterOption={filterOption}
              options={categories.map((category) => ({
                value: category.idCategory,
                label: category.name,
              }))}
            />
          </Form.Item>
          <Upload
              beforeUpload={(file) => {
                setImage(file);
                return false;
              }}
              listType="picture"
              maxCount={1}
              accept="image/*"
            >
              <Button icon={<BsUpload />}>Agregar imagen</Button>
            </Upload>
        </div>
        <div className="flex justify-between">
          <button
            type="reset"
            onClick={() => setOpen(false)}
            className="py-2 px-4 rounded-md border-2"
          >
            Regresar
          </button>
          <button
            type="submit"
            className="bg-gradient-to-br from-orange to-pink py-2 px-4 text-white rounded-md"
          >
            Guardar
          </button>
        </div>
      </Form>
    </Modal>
  );
};

export default AddOfferForm;
