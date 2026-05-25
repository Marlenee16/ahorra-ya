import { useEffect, useState } from "react";
import { Input, Layout } from "antd";
import SideMenu from "../components/Menu";
import { Offer } from "../interfaces/Offers";
import { Content } from "antd/es/layout/layout";
import OfferCard from "../components/OfferCard";
import { getOfferAll, getOffersByName } from "../api/offer";
import { Search, MapPin } from "lucide-react";
import NearbyFilter from "../components/NearbyFilter";

const Offers = () => {
  const token = localStorage.getItem("token");
  const [recentOffers, setRecentOffers] = useState<Offer[]>([]);
  const [allOffers, setAllOffers] = useState<Offer[]>([]); // Guardar todas las ofertas
  const [search, setSearch] = useState("");
  const [nearbyFilterVisible, setNearbyFilterVisible] = useState(false);
  const [isNearbyFiltered, setIsNearbyFiltered] = useState(false);

  const handleGetAllOffers = async () => {
    try {
      const response = await getOfferAll(token);
      setRecentOffers(response);
      setAllOffers(response); // Guardar copia completa
      setIsNearbyFiltered(false);
    } catch (error) {}
  };

  //Search offers by name
  const onSearch = async () => {
    if (search === "") {
      return;
    }
    try {
      const response = await getOffersByName(token, search);
      setRecentOffers(response);
      setIsNearbyFiltered(false);
    } catch (error) {}
  };

  // Manejar filtro por cercanía
  const handleNearbyFilter = (filteredOffers: Offer[]) => {
    setRecentOffers(filteredOffers);
    setIsNearbyFiltered(true);
  };

  // Limpiar todos los filtros
  const handleClearFilters = () => {
    setRecentOffers(allOffers);
    setSearch("");
    setIsNearbyFiltered(false);
  };

  useEffect(() => {
    handleGetAllOffers();
    // eslint-disable-next-line
  }, []);

  return (
    <Layout className="min-h-screen w-full flex flex-col md:flex-row text-bg-dark-blue dark:text-white">
      <SideMenu />
      <Layout className="w-full pl-0 md:pl-64">
        <div className="bg-white dark:bg-gray-800 p-6 pl-20 md:pl-6">
          <p className="text-xl">Ofertas</p>
        </div>
        <Content className="flex flex-col gap-4 p-8">
          <div className="flex items-center gap-4">
            <Input
              placeholder="Ingrese un parámetro de búsqueda"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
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
                📍 Mostrando {recentOffers.length} oferta(s) filtrada(s) por cercanía
              </p>
            </div>
          )}

          <div className="flex gap-5 flex-wrap">
            {recentOffers.map((offer) => (
              <OfferCard
                key={offer.idOffer}
                id={offer.idOffer}
                productName={offer.name}
                storeName={offer.store.name}
                actualPrice={offer.priceNow}
                previousPrice={offer.priceBefore}
                endDate={offer.endDate}
              />
            )).reverse()}
          </div>
        </Content>

        <NearbyFilter
          visible={nearbyFilterVisible}
          onClose={() => setNearbyFilterVisible(false)}
          items={allOffers}
          onFilterItems={handleNearbyFilter}
          type="offers"
        />
      </Layout>
    </Layout>
  );
};

export default Offers;