import "leaflet/dist/leaflet.css";
import "../assets/style/AntDesignCustom.css";
import { Input, Layout } from "antd";
import SideMenu from "../components/Menu";
import {
  MapContainer,
  Marker,
  Popup,
  TileLayer,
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

  // Nueva función para fijar la ubicación del usuario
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
      // 1. Si el trazador de rutas AÚN NO existe, lo creamos desde cero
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

        // Eventos para evitar bloqueos al hacer scroll en las instrucciones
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
        // 2. ¡EL TRUCO MAGISTRAL! Si ya existe, NO lo destruimos, solo cambiamos los puntos.
        // Esto evita el choque con el servidor externo (XMLHttpRequest)
        routingControl.current.setWaypoints([
          L.latLng(position[0], position[1]),
          L.latLng(destination[0], destination[1]),
        ]);
      }
    } else {
      // 3. Si se limpia el destino (ej. le diste al botón "Limpiar Ruta"), lo borramos de forma segura
      if (routingControl.current) {
        map.removeControl(routingControl.current);
        routingControl.current = null;
      }
    }
    
    // Eliminamos el return de limpieza agresiva que causaba el fallo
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

  const [position, setPosition] = useState([13.7035233, -89.2116845]); // Posición inicial
  const [userPosition, setUserPosition] = useState(null); // Posición del usuario en tiempo real
  const [destination, setDestination] = useState(null); // Coordenadas del destino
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

  useEffect(() => {
    if (state && state.lat && state.lng) {
      setDestination([state.lat, state.lng]);
    }
  }, [state]);

  const handleGetAllStores = async () => {
    try {
      const data = await getAllStoresService(token);
      setStores(data);
    } catch (error) {}
  };

  // 🌟 FUNCIÓN ENCAPSULADA PARA ACTUALIZACIÓN SÍNCRONA DE MAPAS DE CALOR
  const fetchHeatmapData = async () => {
    if (!token) return;
    try {
      const response = await getHeatmapDataService(token);
      setHeatmapData(response); 
    } catch (error) {
      console.error("Error cargando densidad comercial real:", error);
    }
  };

  // 🌟 CONFIGURACIÓN DEL POLLING: Sincronización automática de fondo cada 15 segundos
  useEffect(() => {
    if (token) {
      fetchHeatmapData(); // Consulta inmediata al montar

      const interval = setInterval(() => {
        fetchHeatmapData(); // Consulta en segundo plano para capturar nuevas ofertas
      }, 15000); // 15000 ms = 15 segundos

      return () => clearInterval(interval); // Limpieza reactiva al salir del mapa
    }
    // eslint-disable-next-line
  }, [token]);

  // 🌟 DISPARADOR REACITVO DIRECTO AL PRESIONAR EL SWITCH DE CALOR
  const handleToggleHeatmap = () => {
    if (!showHeatmap) {
      fetchHeatmapData(); // Si se va a encender, fuerza la sincronización inmediata con PostgreSQL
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

  // Obtener la posición inicial y rastrear la posición en tiempo real
  useEffect(() => {
    if (state?.location) {
      const [lat, lng] = state.location.split(",");
      setPosition([lat, lng]);
      setZoom(16);
    } else {
      // Obtener la posición inicial con alta precisión
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setPosition([latitude, longitude]); // Actualiza la posición inicial
          setUserPosition([latitude, longitude]); // Actualiza la posición del usuario
        },
        (error) => {
          console.error("Error obtuvo la posición:", error);
          alert(
            "No se pudo obtener tu ubicación. Por favor, verifica los permisos."
          );
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 } // Configuración para mayor precisión
      );

      // Rastrear la posición en tiempo real con alta precisión
      const watcher = navigator.geolocation.watchPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setUserPosition([latitude, longitude]); // Actualiza la posición en tiempo real
        },
        (error) => {
          console.error("Error rastreando la posición:", error);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 } // Configuración para mayor precisión
      );

      // Limpia el watcher al desmontar el componente
      return () => {
        navigator.geolocation.clearWatch(watcher);
      };
    }
    // eslint-disable-next-line
  }, []);

  //Select store and open drawer
  const handleMarkerClick = (store) => {
    setSelectedStore(store);
    setDrawerVisible(true);
  };

  const closeDrawer = () => {
    setDrawerVisible(false);
  };

  //Search address in map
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

  // Limpia la ruta seleccionada
  const clearRoute = () => {
    setDestination(null); // Elimina la ruta seleccionada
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
          {/* Se ocultan los marcadores vectoriales cuando el heatmap está encendido para limpiar la UI */}
          {!showHeatmap && stores.map((store) => (
            <Marker
              key={store.storeId}
              position={[store.latitude, store.longuitude]}
              icon={storeIcon}
              eventHandlers={{
                click: () => handleMarkerClick(store),
              }}
            />
          ))}
          
          <HeatmapLayer points={heatmapData} isVisible={showHeatmap} />
          
          <MapComponent
            position={userPosition || position} 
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
          {/* Marker para la posición del usuario */}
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
            
            {/* 🏁 CONTROLADOR ASOCIADO AL EVENTO REACTIVO DE ACTUALIZACIÓN */}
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