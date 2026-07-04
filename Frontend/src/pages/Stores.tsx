import { useEffect, useState } from "react";
import { Input, Layout, Select } from "antd";
import SideMenu from "../components/Menu";
import { Content } from "antd/es/layout/layout";
import {
  getAllStoresService,
  getStoresByDepartmentService,
  getStoresByMunicipalityService,
  getStoresByNameService,
} from "../api/stores";
import { Store } from "../interfaces/Stores";
import StoreCard from "../components/StoreCard";
import { Search, MapPin } from "lucide-react";
import StoreOffers from "../components/StoreOffers";
import NearbyFilter from "../components/NearbyFilter";
import { useNavigate } from "react-router-dom";

const items = [
  {
    value: "1",
    label: "Nombre",
  },
  {
    value: "2",
    label: "Departamento",
  },
  {
    value: "3",
    label: "Municipio",
  },
];

const Stores = () => {
  const token = localStorage.getItem("token");
  const navigate = useNavigate();
  const [stores, setStores] = useState<Store[]>([]);
  const [allStores, setAllStores] = useState<Store[]>([]); // Guardar todas las tiendas
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("1");

  const [drawerVisible, setDrawerVisible] = useState(false);
  const [selectedStore, setSelectedStore] = useState(null);
  const [nearbyFilterVisible, setNearbyFilterVisible] = useState(false);
  
  const [updateStores, setUpdateStores] = useState(false);
  const [isNearbyFiltered, setIsNearbyFiltered] = useState(false);

  //Select store and open drawer
  const handleMarkerClick = (store: any) => {
    setSelectedStore(store);
    setDrawerVisible(true);
  };

  const closeDrawer = () => {
    setDrawerVisible(false);

  };

  //Navigate to the map and trace the route to the selected store
  const handleRouteToStore = ([lat, lng]: [number, number]) => {
    navigate("/map", { state: { lat, lng } });
  };

  const handleGetAllStores = async () => {
    try {
      const response = await getAllStoresService(token);
      setStores(response);
      setAllStores(response); // Guardar copia completa
      setIsNearbyFiltered(false);
      // Sincronizar el drawer con los datos frescos de la tienda seleccionada
      setSelectedStore((prev: any) =>
        prev
          ? response.find((s: Store) => s.idStore === prev.idStore) ?? prev
          : prev
      );
    } catch (error) {}
  };

  //Change filter type by name, department or municipality
  const handleChangeFilter = (key: string) => {
    setFilter(key);
  };

  //Search by name, department or municipality
  const onSearch = async () => {
    if (search === "") {
      return;
    }
    switch (filter) {
      case "1":
        try {
          const storesByName = await getStoresByNameService(token, search);
          setStores(storesByName);
          setIsNearbyFiltered(false);
        } catch (error) {}
        break;
      case "2":
        try {
          const storesByDepartment = await getStoresByDepartmentService(
            token,
            search
          );
          setStores(storesByDepartment);
          setIsNearbyFiltered(false);
        } catch (error) {}
        break;
      case "3":
        try {
          const storesByMunicipality = await getStoresByMunicipalityService(
            token,
            search
          );
          setStores(storesByMunicipality);
          setIsNearbyFiltered(false);
        } catch (error) {}
        break;
      default:
        break;
    }
  };

  // Manejar filtro por cercanía
  const handleNearbyFilter = (filteredStores: Store[]) => {
    setStores(filteredStores);
    setIsNearbyFiltered(true);
  };

  // Limpiar todos los filtros
  const handleClearFilters = () => {
    setStores(allStores);
    setSearch("");
    setIsNearbyFiltered(false);
  };

  useEffect(() => {
    handleGetAllStores();
    setUpdateStores(false);
    // eslint-disable-next-line
  }, [updateStores]);

  return (
    <Layout className="min-h-screen w-full flex flex-col md:flex-row text-bg-dark-blue dark:text-white">
      <SideMenu />
      <Layout className="w-full pl-0 md:pl-64">
        <div className="bg-white dark:bg-gray-800 p-6 pl-20 md:pl-6">
          <p className="text-xl">Tiendas</p>
        </div>
        <Content className="flex flex-col gap-4 p-8">
          <div className="flex items-center gap-4">
            <Input
              placeholder="Ingrese un parámetro de búsqueda"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <Select
              placeholder="Filtrar por"
              value={filter}
              onChange={handleChangeFilter}
              options={items}
            />
            <button
              className="rounded-full dark:from-gray-800 dark:to-gray-800 bg-gradient-to-br from-orange to-pink text-white p-2 shadow-md"
              onClick={onSearch}
            >
              <Search size={25} />
            </button>
          </div>
          
          <div className="flex gap-4">
            <button
              className="rounded-full w-max dark:from-gray-800 dark:to-gray-800 bg-gradient-to-br from-blue-500 to-blue-600 text-white p-2 px-4 shadow-md flex items-center gap-2"
              onClick={() => setNearbyFilterVisible(true)}
            >
              <MapPin size={16} />
              Filtrar por cercanía
            </button>
            
            <button
              className="rounded-full w-max dark:from-gray-800 dark:to-gray-800 bg-gradient-to-br from-orange to-pink text-white p-2 px-4 shadow-md"
              onClick={handleClearFilters}
            >
              Limpiar filtros
            </button>
          </div>

          {isNearbyFiltered && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <p className="text-blue-800 text-sm">
                📍 Mostrando {stores.length} tienda(s) filtrada(s) por cercanía
              </p>
            </div>
          )}

          <div className="flex gap-5 flex-wrap">
            {stores.map((store) => (
              <div key={store.idStore} onClick={() => handleMarkerClick(store)}>
                <StoreCard
                  key={store.idStore}
                  id={store.idStore}
                  name={store.name}
                  description={store.description}
                  department={store.departament}
                  municipality={store.municipality}
                  address={store.direction}
                  store={store}
                />
              </div>
            ))}
          </div>
        </Content>
        
        <StoreOffers
          visible={drawerVisible}
          onClose={closeDrawer}
          store={selectedStore}
          handleUpdateStores={setUpdateStores}
          showMapButton={true}
          setDestination={handleRouteToStore}
        />

        <NearbyFilter
          visible={nearbyFilterVisible}
          onClose={() => setNearbyFilterVisible(false)}
          items={allStores}
          onFilterItems={handleNearbyFilter}
          type="stores"
        />
      </Layout>
    </Layout>
  );
};

export default Stores;