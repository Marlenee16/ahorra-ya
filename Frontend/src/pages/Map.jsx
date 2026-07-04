import "leaflet/dist/leaflet.css";
import "../assets/style/AntDesignCustom.css";
import { Input, Layout } from "antd";
import SideMenu from "../components/Menu";
import {
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  Tooltip, 
  useMap,
  useMapEvents,
} from "react-leaflet";
import { Icon } from "leaflet";
import OrangePin from "../assets/OrangePin.png";
import BluePin from "../assets/BluePin.png";
import { useState, useEffect, useRef } from "react";
import AddStoreForm from "../components/AddStoreForm";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { getAllStoresService } from "../api/stores";
import StoreOffers from "../components/StoreOffers";
import { FaSearch } from "react-icons/fa";
import { useLocation } from "react-router-dom";
import L from "leaflet";
import "leaflet-routing-machine";
import "./Map.css";
import { getHeatmapDataService } from "../api/heatmap";
import HeatmapLayer from "../pages/Heatmap";
import StoreReviews from "../components/StoreReviews"; 

//Selected location icon
const icon = new Icon({
  iconUrl: OrangePin,
  iconSize: [30, 41],
});

//Store icon
const storeIcon = new Icon({
  iconUrl: BluePin,
  iconSize: [30, 41],
});

//Select spot in map to add store
function AddStore({ setOpen, position, setPosition, setUserPosition }) {
  useMapEvents({
    click(e) {
      setPosition(e.latlng);
    },
  });

  const fixUserLocation = () => {
    if (position) {
      setUserPosition([position.lat, position.lng]);
    }
  };

  return position === null ? null : (
    <Marker position={position} icon={icon}>
      <Popup>
        <div className="flex flex-col gap-2">
          <button
            onClick={() => setOpen(true)}
            className="bg-green-500 p-3 rounded-md text-white shadow-md border-2 border-green-400"
          >
            Agregar tienda
          </button>
          <button
            onClick={fixUserLocation}
            className="bg-red-500 p-3 rounded-md text-white shadow-md border-2 border-red-400"
          >
            Fijar ubicación
          </button>
        </div>
      </Popup>
    </Marker>
  );
}

const MapComponent = ({ position, zoom, destination }) => {
  const map = useMap();
  const [, setRoutes] = useState([]);
  const routingControl = useRef(null);

  useEffect(() => {
    if (!map) return;

    if (destination && position) {
      if (!routingControl.current) {
        routingControl.current = L.Routing.control({
          waypoints: [
            L.latLng(position[0], position[1]), 
            L.latLng(destination[0], destination[1]),
          ],
          routeWhileDragging: true,
          createMarker: () => null,
        }).addTo(map);

        routingControl.current.on("routesfound", (e) => {
          setRoutes(e.routes);
        });

        const itineraryContainer = routingControl.current.getContainer();
        if (itineraryContainer) {
          itineraryContainer.addEventListener("scroll", (e) => {
            e.stopPropagation();
            return false;
          });
          itineraryContainer.addEventListener("wheel", (e) => {
            e.stopPropagation();
            return false;
          });
        }
      } else {
        routingControl.current.setWaypoints([
          L.latLng(position[0], position[1]),
          L.latLng(destination[0], destination[1]),
        ]);
      }
    } else {
      if (routingControl.current) {
        map.removeControl(routingControl.current);
        routingControl.current = null;
      }
    }
  }, [position, destination, map]);

  useEffect(() => {
    if (position) {
      map.flyTo(position, zoom);
    }
  }, [position, zoom, map]);

  return null;
};

const Map = () => {
  const state = useLocation().state;
  const token = localStorage.getItem("token");

  const [position, setPosition] = useState([13.7035233, -89.2116845]); 
  const [userPosition, setUserPosition] = useState(null); 
  const [destination, setDestination] = useState(null); 
  const [openStoreForm, setOpenStoreForm] = useState(false);
  const [selectedPosition, setSelectedPosition] = useState(position);
  const [stores, setStores] = useState([]);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [selectedStore, setSelectedStore] = useState(null);
  const [address, setAddress] = useState("");
  const [zoom, setZoom] = useState(13);

  const [updateStores, setUpdateStores] = useState(false);

  const [heatmapData, setHeatmapData] = useState([]); 
  const [showHeatmap, setShowHeatmap] = useState(false); 

  const [storesLiveRatings, setStoresLiveRatings] = useState({});

  useEffect(() => {
    if (state && state.lat && state.lng) {
      setDestination([state.lat, state.lng]);
    }
  }, [state]);

  const handleGetAllStores = async () => {
    try {
      const data = await getAllStoresService(token);
      setStores(data);
      // Sincronizar el drawer con los datos frescos de la tienda seleccionada
      setSelectedStore((prev) =>
        prev ? data.find((s) => s.idStore === prev.idStore) ?? prev : prev
      );
    } catch (error) {}
  };

  const fetchHeatmapData = async () => {
    if (!token) return;
    try {
      const response = await getHeatmapDataService(token);
      setHeatmapData(response); 
    } catch (error) {
      console.error("Error cargando densidad comercial real:", error);
    }
  };

  useEffect(() => {
    if (token) {
      fetchHeatmapData(); 

      const interval = setInterval(() => {
        fetchHeatmapData(); 
      }, 15000); 

      return () => clearInterval(interval); 
    }
    // eslint-disable-next-line
  }, [token]);

  const handleToggleHeatmap = () => {
    if (!showHeatmap) {
      fetchHeatmapData(); 
    }
    setShowHeatmap(!showHeatmap);
  };

  useEffect(() => {
    if (stores) {
      handleGetAllStores();
      setUpdateStores(false);
    }
    // eslint-disable-next-line
  }, [updateStores]);

  useEffect(() => {
    if (state?.location) {
      const [lat, lng] = state.location.split(",");
      setPosition([lat, lng]);
      setZoom(16);
    } else {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setPosition([latitude, longitude]); 
          setUserPosition([latitude, longitude]); 
        },
        (error) => {
          console.error("Error obtuvo la posición:", error);
          alert(
            "No se pudo obtener tu ubicación. Por favor, verifica los permisos."
          );
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 } 
      );

      const watcher = navigator.geolocation.watchPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setUserPosition([latitude, longitude]); // 🌟 Sigue actualizando el pin en background sin afectar la cámara
        },
        (error) => {
          console.error("Error rastreando la posición:", error);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 } 
      );

      return () => {
        navigator.geolocation.clearWatch(watcher);
      };
    }
    // eslint-disable-next-line
  }, []);

  const handleMarkerClick = (store) => {
    setSelectedStore(store);
    setDrawerVisible(true);
  };

  const closeDrawer = () => {
    setDrawerVisible(false);
  };

  const handleLiveReviewsUpdate = (storeId, average, count) => {
    setStoresLiveRatings((prev) => {
      if (prev[storeId]?.average === average && prev[storeId]?.count === count) return prev;
      return {
        ...prev,
        [storeId]: { average, count }
      };
    });
  };

  const onSearch = async () => {
    const result = await fetch(
      `https://nominatim.openstreetmap.org/search?q=${address}&format=json&limit=1`
    );
    const data = await result.json();
    if (data.length > 0) {
      setPosition([data[0].lat, data[0].lon]);
      setZoom(16);
    }
  };

  const clearRoute = () => {
    setDestination(null); 
  };

  return (
    <Layout className="min-h-screen flex w-full flex-col md:flex-row text-bg-dark-blue dark:text-white">
      <ToastContainer />
      <AddStoreForm
        open={openStoreForm}
        setOpen={setOpenStoreForm}
        handleUpdateStores={setUpdateStores}
        latitude={selectedPosition.lat}
        longitude={selectedPosition.lng}
      />
      <SideMenu />
      <Layout className="w-full pl-0 md:pl-64">
        <MapContainer center={position} zoom={zoom} style={{ height: "100vh" }}>
          <div className="absolute z-[500] mt-5 ml-20 w-10/12 flex gap-4">
            <Input
              placeholder="Ingrese una dirección"
              onChange={(e) => setAddress(e.target.value)}
            />
            <button
              className="rounded-full dark:from-gray-800 dark:to-gray-800 bg-gradient-to-br from-orange to-pink text-white p-2 shadow-md"
              onClick={onSearch}
            >
              <FaSearch size={25} />
            </button>
          </div>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          
          {!showHeatmap && stores.map((store) => {
            const liveRating = storesLiveRatings[store.idStore] || { 
              average: store.rating ? String(store.rating) : "0.0", 
              count: store.reviewCount || 0 
            };
            
            const numericAverage = parseFloat(liveRating.average) || 0.0;

            return (
              <Marker
                key={store.storeId || store.idStore}
                position={[store.latitude, store.longuitude]}
                icon={storeIcon}
                eventHandlers={{
                  click: () => handleMarkerClick(store),
                }}
              >
                <Tooltip 
                  direction="top" 
                  offset={[0, -20]} 
                  sticky={true}
                  opacity={0.96}
                >
                  <div style={{ fontFamily: "sans-serif", padding: "4px", minWidth: "150px", maxWidth: "220px" }}>
                    <strong style={{ color: "#2563eb", fontSize: "13px", display: "block", marginBottom: "2px" }}>
                      🏪 {store.name}
                    </strong>

                    <div style={{ display: "flex", alignItems: "center", gap: "4px", marginBottom: "5px" }}>
                      <span style={{ color: numericAverage > 0 ? "#f59e0b" : "#9ca3af", fontSize: "14px" }}>
                        {numericAverage > 0 
                          ? "★".repeat(Math.round(numericAverage)) + "☆".repeat(5 - Math.round(numericAverage))
                          : "☆☆☆☆☆"
                        }
                      </span>
                      <span style={{ fontSize: "11px", fontWeight: "bold", color: "#4b5563" }}>
                        {numericAverage > 0 ? numericAverage.toFixed(1) : "Sin notas"}
                      </span>
                      {liveRating.count > 0 && (
                        <span style={{ fontSize: "10px", color: "#9ca3af" }}>
                          ({liveRating.count})
                        </span>
                      )}
                    </div>

                    <p style={{ margin: 0, fontSize: "11px", color: "#4b5563", lineHeight: "1.3", wordBreak: "break-word" }}>
                      {store.description || store.address || "Explora las ofertas disponibles haciendo clic."}
                    </p>
                    <span style={{ fontSize: "9px", color: "#9ca3af", display: "block", marginTop: "5px", fontStyle: "italic" }}>
                      ... ver ofertas y opiniones
                    </span>
                  </div>
                </Tooltip>
              </Marker>
            );
          })}
          
          <HeatmapLayer 
            points={heatmapData} 
            isVisible={showHeatmap} 
            stores={stores} 
            onStoreClick={handleMarkerClick} 
          />
          
          {/* 🌟 LA CORRECCIÓN CLAVE AQUÍ: Pasamos estrictamente 'position', no 'userPosition || position' */}
          <MapComponent
            position={position} 
            zoom={zoom}
            destination={destination}
          />
          
          <AddStore
            setOpen={setOpenStoreForm}
            setPosition={setSelectedPosition}
            position={selectedPosition}
            setUserPosition={setUserPosition} 
          />
          
          <StoreOffers
            visible={drawerVisible}
            onClose={closeDrawer}
            store={selectedStore}
            handleUpdateStores={setUpdateStores}
            showMapButton={true} 
            setDestination={setDestination} 
          />
          
          {stores.map((s) => (
            <div key={`tracker-${s.idStore}-${updateStores}`} style={{ display: "none" }}>
              <StoreReviews 
                storeId={s.idStore} 
                token={token} 
                onReviewsChange={(avg, cnt) => handleLiveReviewsUpdate(s.idStore, avg, cnt)} 
              />
            </div>
          ))}
          
          {userPosition && (
            <Marker position={userPosition} icon={icon}>
              <Popup>Tu posición actual</Popup>
            </Marker>
          )}

          <div className="absolute bottom-5 left-5 z-[500] flex flex-wrap gap-3">
            <button
              className="bg-red-500 text-white p-3 rounded-md shadow-md hover:bg-red-600 transition-colors font-medium"
              onClick={clearRoute}
            >
              Limpiar Ruta
            </button>
            
            <button
              onClick={handleToggleHeatmap}
              className={`p-3 rounded-md shadow-md text-white font-medium transition-all ${
                showHeatmap 
                  ? "bg-gradient-to-br from-red-600 to-orange hover:opacity-95" 
                  : "bg-slate-700 hover:bg-slate-600"
              }`}
            >
              {showHeatmap ? "Ver Tiendas 📍" : "Ver Zonas de Descuento 🔥"}
            </button>
          </div>
        </MapContainer>
      </Layout>
    </Layout>
  );
};

export default Map;