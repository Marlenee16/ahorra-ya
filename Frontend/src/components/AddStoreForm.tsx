import React, { useEffect, useState } from "react";
import { Store } from "../interfaces/Stores";
import { Button, Form, Input, Modal, Select, Upload } from "antd";
import { IoIosLink } from "react-icons/io";
import { FiPhone, FiUser } from "react-icons/fi";
import { BsUpload } from "react-icons/bs";
import { AiOutlineMail } from "react-icons/ai";
import { getAllDepartmentsService } from "../api/departments";
import { getAllMunicipalitiesByDepartmentService } from "../api/municipalities";
import { Department } from "../interfaces/Departments";
import { createStoreService } from "../api/stores";
import { createImageService } from "../api/images";

type AddStoreFormProps = {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  handleUpdateStores: React.Dispatch<React.SetStateAction<boolean>>;
  latitude: number;
  longitude: number;
};

const AddStoreForm = ({
  open,
  setOpen,
  handleUpdateStores,
  latitude,
  longitude,
}: AddStoreFormProps) => {
  const token = localStorage.getItem("token");

  const [departments, setDepartments] = useState<Department[]>([]);
  const [selectedDepartment, setSelectedDepartment] = useState<String>("null");
  const [municipalities, setMunicipalities] = useState<any[]>([]);
  const [image, setImage] = useState<File | null>(null);

  const [form] = Form.useForm();

  const handleGetAllDepartments = async () => {
    try {
      const data = await getAllDepartmentsService(token);
      setDepartments(data);
    } catch (error) {}
  };

  //Get municipalities by selected department
  const handleGetAllMunicipalities = async () => {
    try {
      const data = await getAllMunicipalitiesByDepartmentService(
        token,
        selectedDepartment
      );
      setMunicipalities(data);
    } catch (error) {}
  };

  useEffect(() => {
    handleGetAllDepartments();
    // eslint-disable-next-line
  }, []);

  useEffect(() => {
    handleGetAllMunicipalities();

    // eslint-disable-next-line
  }, [selectedDepartment]);

  //Filter select options
  const filterOption = (
    input: string,
    option?: { label: string; value: string }
  ) => (option?.label ?? "").toLowerCase().includes(input.toLowerCase());

  const handleSubmit = async (values: Store) => {
    // Agregamos latitud y longitud
    values.latitude = latitude;
    values.longitude = longitude;
    
   try {
      const response = await createStoreService(token, values);
      
      // 1. REVISIÓN: Vamos a ver exactamente qué te responde Spring Boot
      console.log("1. Respuesta cruda del servidor al crear tienda:", response);

      // 2. Extracción del ID probando todas las formas posibles en que venga estructurado
      let cleanId = null;
      if (response) {
        if (response.idStore) cleanId = response.idStore;
        else if (response.data && response.data.idStore) cleanId = response.data.idStore;
        else if (response.id) cleanId = response.id;
        else if (response.data && response.data.id) cleanId = response.data.id;
        else cleanId = response; // Si ya era el número puro
      }

      // 3. Verificamos si logramos purificar el ID antes de mandar la foto
      console.log("2. ID purificado que se le enviará a la foto:", cleanId);

      if (image && cleanId) {
        const formData = new FormData();
        formData.append("file", image); // Adjuntamos el archivo físico
        formData.append("store", cleanId.toString()); // Adjuntamos el ID como texto
        
        // Enviamos el formData en lugar de un objeto normal
        await createImageService(token, formData);
        console.log("3. ¡Foto enviada con éxito!");
      } else {
        console.log("3. No se mandó la foto. ¿Había imagen?:", !!image, "| ¿Había ID?:", !!cleanId);
      }
      // Cerrar y limpiar formulario
      setOpen(false);
      handleUpdateStores(true);
      form.resetFields();
      setImage(null);
      
    } catch (error) {
      console.error("¡Error en el flujo de creación!", error);
      
      // Cierre seguro por si la tienda de texto sí se guardó en la BD
      setOpen(false);
      handleUpdateStores(true);
      form.resetFields();
      setImage(null);
    }
  };

  return (
    <Modal
      title="Agregar tienda"
      style={{ top: 40 }}
      width={800}
      open={open}
      closable={false}
      footer={[]}
    >
      <Form
        form={form}
        onFinish={handleSubmit}
        className="flex flex-col gap-3"
        layout="vertical"
      >
        <div className="flex justify-between gap-8">
          <div className="w-1/2">
            <Form.Item
              label="Nombre"
              name="name"
              rules={[
                { required: true, message: "Por favor ingrese un nombre" },
              ]}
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
                label="Departamento"
                name="departament"
                className="w-1/2"
                rules={[
                  {
                    required: true,
                    message: "Por favor seleccione un departamento",
                  },
                ]}
              >
                <Select
                  showSearch
                  placeholder="Seleccione un departamento"
                  optionFilterProp="children"
                  onChange={(value) => {
                    setSelectedDepartment(value);
                  }}
                  filterOption={filterOption}
                  options={departments.map((department) => ({
                    value: department.name,
                    label: department.name,
                  }))}
                />
              </Form.Item>
              <Form.Item
                label="Municipio"
                name="municipality"
                className="w-1/2"
                rules={[
                  {
                    required: true,
                    message: "Por favor seleccione un municipio",
                  },
                ]}
              >
                <Select
                  showSearch
                  placeholder="Seleccione un municipio"
                  optionFilterProp="children"
                  filterOption={filterOption}
                  options={municipalities.map((municipality) => ({
                    value: municipality.name,
                    label: municipality.name,
                  }))}
                />
              </Form.Item>
            </span>
            <Form.Item
              label="Dirección"
              name="direction"
              rules={[
                { required: true, message: "Por favor ingrese una dirección" },
              ]}
            >
              <Input.TextArea autoSize={{ minRows: 3, maxRows: 5 }} />
            </Form.Item>
          </div>
          <div className="w-1/2">
            <Form.Item label="Nombre del contacto" name="ownerName">
              <Input
                type="text"
                name="ownerName"
                className="border border-secondary-text border-opacity-25 p-2 mt-2 rounded-md "
                prefix={<FiUser size={20} color="#808080" />}
              />
            </Form.Item>
            <Form.Item label="Número de teléfono" name="phone">
              <Input
                type="text"
                name="phone"
                className="border border-secondary-text border-opacity-25 p-2 mt-2 rounded-md "
                prefix={<FiPhone size={20} color="#808080" />}
              />
            </Form.Item>
            <Form.Item label="Correo electrónico" name="email">
              <Input
                type="text"
                name="email"
                className="border border-secondary-text border-opacity-25 p-2 mt-2 rounded-md "
                prefix={<AiOutlineMail size={20} color="#808080" />}
              />
            </Form.Item>
            <Form.Item label="Sitio web" name="webSite">
              <Input
                type="text"
                name="webSite"
                className="border border-secondary-text border-opacity-25 p-2 mt-2 rounded-md "
                prefix={<IoIosLink size={20} color="#808080" />}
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

export default AddStoreForm;
