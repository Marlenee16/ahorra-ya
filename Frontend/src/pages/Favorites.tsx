import { useEffect, useState } from "react";
import { Layout } from "antd";
import SideMenu from "../components/Menu";
import { Content } from "antd/es/layout/layout";
import { getAllFavoritesService } from "../api/favorites";
import { Store } from "../interfaces/Stores";
import StoreCard from "../components/StoreCard";
import StoreOffers from "../components/StoreOffers";
import { useNavigate } from "react-router-dom";

const Favorites = () => {
  const token = localStorage.getItem("token");
  const navigate = useNavigate();
  const [stores, setStores] = useState<Store[]>([]);

  const [drawerVisible, setDrawerVisible] = useState(false);
  const [selectedStore, setSelectedStore] = useState(null);
  const [updateStores, setUpdateStores] = useState(false);

  //Navigate to the map and trace the route to the selected store
  const handleRouteToStore = ([lat, lng]: [number, number]) => {
    navigate("/map", { state: { lat, lng } });
  };

  //Set selected store and open drawer
  const handleMarkerClick = (store: any) => {
    setSelectedStore(store);
    setDrawerVisible(true);
  };

  const closeDrawer = () => {
    setDrawerVisible(false);
  };

  const handleGetAllStores = async () => {
    try {
      const response = await getAllFavoritesService(token);
      setStores(response);
      // Sincronizar el drawer con los datos frescos de la tienda seleccionada
      setSelectedStore((prev: any) =>
        prev
          ? response.find((s: any) => s && s.idStore === prev.idStore) ?? prev
          : prev
      );
    } catch (error) {}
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
          <p className="text-xl">Tiendas favoritas</p>
        </div>
        <Content className="flex gap-8 p-8 flex-wrap">
          {stores
          .filter((store) => store !== null)
          .map((store) => (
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
        </Content>
        <StoreOffers
          visible={drawerVisible}
          onClose={closeDrawer}
          store={selectedStore}
          handleUpdateStores={setUpdateStores}
          showMapButton={true}
          setDestination={handleRouteToStore}
        />
      </Layout>
    </Layout>
  );
};

export default Favorites;