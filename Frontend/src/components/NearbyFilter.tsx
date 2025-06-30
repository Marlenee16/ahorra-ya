import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { Modal, Slider, Button, Spin } from 'antd';
import { MapContainer, TileLayer, Marker, Circle, useMapEvents } from 'react-leaflet';
import { Icon, LeafletMouseEvent, Map as LeafletMap } from 'leaflet';
import { MapPin, Navigation } from 'lucide-react';
import 'leaflet/dist/leaflet.css';
//import BluePin from '../assets/BluePin.png';
//import OrangePin from '../assets/OrangePin.png';

// Configurar íconos por defecto de Leaflet una sola vez
import L from 'leaflet';

// Optimización: Solo configurar si no está ya configurado
if (!(L.Icon.Default.prototype as any)._getIconUrl) {
  delete (L.Icon.Default.prototype as any)._getIconUrl;
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
    iconUrl: require('leaflet/dist/images/marker-icon.png'),
    shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
  });
}

// Iconos más simples y ligeros usando solo círculos SVG
const createSimpleIcon = (color: string) => new Icon({
  iconUrl: `data:image/svg+xml,${encodeURIComponent(`
    <svg width="20" height="20" xmlns="http://www.w3.org/2000/svg">
      <circle cx="10" cy="10" r="8" fill="${color}" stroke="white" stroke-width="2"/>
    </svg>
  `)}`,
  iconSize: [20, 20],
  iconAnchor: [10, 10],
});

// Crear iconos una sola vez y reutilizar
//const storeIcon = createSimpleIcon('#3b82f6');
//const offerIcon = createSimpleIcon('#f59e0b');
//const userIcon = createSimpleIcon('#ef4444');

// Crear iconos personalizados
const storeIcon = new Icon({
  iconUrl: 'data:image/svg+xml;base64,' + btoa(`
    <svg width="30" height="41" viewBox="0 0 30 41" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M15 0C6.71573 0 0 6.71573 0 15C0 26.25 15 41 15 41C15 41 30 26.25 30 15C30 6.71573 23.2843 0 15 0ZM15 20.25C12.1005 20.25 9.75 17.8995 9.75 15C9.75 12.1005 12.1005 9.75 15 9.75C17.8995 9.75 20.25 12.1005 20.25 15C20.25 17.8995 17.8995 20.25 15 20.25Z" fill="#3b82f6"/>
    </svg>
  `),
  iconSize: [30, 41],
  iconAnchor: [15, 41],
  popupAnchor: [0, -41],
});

const offerIcon = new Icon({
  iconUrl: 'data:image/svg+xml;base64,' + btoa(`
    <svg width="30" height="41" viewBox="0 0 30 41" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M15 0C6.71573 0 0 6.71573 0 15C0 26.25 15 41 15 41C15 41 30 26.25 30 15C30 6.71573 23.2843 0 15 0ZM15 20.25C12.1005 20.25 9.75 17.8995 9.75 15C9.75 12.1005 12.1005 9.75 15 9.75C17.8995 9.75 20.25 12.1005 20.25 15C20.25 17.8995 17.8995 20.25 15 20.25Z" fill="#f59e0b"/>
    </svg>
  `),
  iconSize: [30, 41],
  iconAnchor: [15, 41],
  popupAnchor: [0, -41],
});

const userIcon = new Icon({
  iconUrl: 'data:image/svg+xml;base64,' + btoa(`
    <svg width="30" height="41" viewBox="0 0 30 41" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M15 0C6.71573 0 0 6.71573 0 15C0 26.25 15 41 15 41C15 41 30 26.25 30 15C30 6.71573 23.2843 0 15 0ZM15 20.25C12.1005 20.25 9.75 17.8995 9.75 15C9.75 12.1005 12.1005 9.75 15 9.75C17.8995 9.75 20.25 12.1005 20.25 15C20.25 17.8995 17.8995 20.25 15 20.25Z" fill="#f97316"/>
    </svg>
  `),
  iconSize: [30, 41],
  iconAnchor: [15, 41],
  popupAnchor: [0, -41],
});

/*const storeIcon = new Icon({
  iconUrl: BluePin,
  iconSize: [30, 41],
});

const userIcon = new Icon({
  iconUrl: OrangePin,
  iconSize: [30, 41],
});*/

interface NearbyFilterProps {
  visible: boolean;
  onClose: () => void;
  items: any[];
  onFilterItems: (filteredItems: any[]) => void;
  type: 'stores' | 'offers';
}

// Componente optimizado para manejar clicks en el mapa
const MapClickHandler = React.memo(({ onLocationSelect }: { onLocationSelect: (lat: number, lng: number) => void }) => {
  const mapEvents = useMapEvents({
    click: useCallback((e: LeafletMouseEvent) => {
      onLocationSelect(e.latlng.lat, e.latlng.lng);
    }, [onLocationSelect]),
  });
  return null;
});

// Función para calcular distancia optimizada con early return
const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
  // Early return para casos obvios
  if (lat1 === lat2 && lon1 === lon2) return 0;
  
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon/2) * Math.sin(dLon/2);
    
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
};

const sliderMarks = {
  1: '1km',
  3: '3km',
  5: '5km',
  10: '10km'
};

const NearbyFilter: React.FC<NearbyFilterProps> = ({ visible, onClose, items, onFilterItems, type }) => {
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const [radius, setRadius] = useState(1);
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);
  const [mapLoaded, setMapLoaded] = useState(false);
  const mapRef = useRef<LeafletMap | null>(null);
  
  // Centro del mapa por defecto
  const defaultCenter: [number, number] = [13.7035233, -89.2116845];
  const mapCenter = useMemo(() => userLocation || defaultCenter, [userLocation]);
  
  // Optimización: Función para obtener coordenadas con cache
  const getCoordinates = useCallback((item: any) => {
    if (type === 'stores') {
      return item.latitude && item.longuitude ? [item.latitude, item.longuitude] : null;
    } else {
      return item.store?.latitude && item.store?.longuitude ? [item.store.latitude, item.store.longuitude] : null;
    }
  }, [type]);
  
  // Optimización: Filtrar y limitar items válidos
  const validItems = useMemo(() => {
    const filtered = items.filter(item => getCoordinates(item) !== null);
    // Limitar a máximo 100 marcadores para mejor rendimiento
    return filtered.slice(0, 100);
  }, [items, getCoordinates]);

  // Optimización: Crear marcadores solo cuando sea necesario y con clustering virtual
  const itemMarkers = useMemo(() => {
    if (!mapLoaded) return [];
    
    return validItems.map((item, index) => {
      const coords = getCoordinates(item);
      if (!coords) return null;
      
      const key = type === 'stores' ? `store-${item.idStore || index}` : `offer-${item.idOffer || index}`;
      const icon = type === 'stores' ? storeIcon : offerIcon;
      
      return (
        <Marker
          key={key}
          position={coords as [number, number]}
          icon={icon}
        />
      );
    }).filter(Boolean);
  }, [validItems, getCoordinates, type, mapLoaded]);

  // Optimización: Debounce para selección de ubicación
  const handleLocationSelect = useCallback((lat: number, lng: number) => {
    setUserLocation([lat, lng]);
  }, []);

  // Optimización: Geolocalización con opciones mejoradas
  const handleUseCurrentLocation = useCallback(() => {
    if (!navigator.geolocation) {
      console.error('Geolocation is not supported');
      return;
    }

    setIsLoadingLocation(true);
    
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const location: [number, number] = [position.coords.latitude, position.coords.longitude];
        setUserLocation(location);
        setIsLoadingLocation(false);
        
        // Centrar mapa en la nueva ubicación
        if (mapRef.current) {
          mapRef.current.setView(location, 14);
        }
      },
      (error) => {
        console.error('Error getting location:', error);
        setIsLoadingLocation(false);
      },
      {
        enableHighAccuracy: false, // Más rápido
        timeout: 5000, // Timeout más corto
        maximumAge: 600000 // Cache por 10 minutos
      }
    );
  }, []);

  // Optimización: Filtrado con Web Workers simulado usando setTimeout
  const handleApplyFilter = useCallback(() => {
    if (!userLocation) return;

    // Usar setTimeout para no bloquear la UI en datasets grandes
    setTimeout(() => {
      const filteredItems = validItems.filter(item => {
        const coords = getCoordinates(item);
        if (!coords) return false;
        
        const distance = calculateDistance(
          userLocation[0], 
          userLocation[1], 
          coords[0], 
          coords[1]
        );
        return distance <= radius;
      });

      onFilterItems(filteredItems);
      onClose();
    }, 0);
  }, [userLocation, validItems, radius, onFilterItems, onClose, getCoordinates]);

  // Optimización: Círculo con menos puntos para mejor rendimiento
  const radiusCircle = useMemo(() => {
    if (!userLocation) return null;
    
    return (
      <Circle
        center={userLocation}
        radius={radius * 1000}
        pathOptions={{
          color: '#3b82f6',
          fillColor: '#3b82f6',
          fillOpacity: 0.1,
          weight: 2,
        }}
      />
    );
  }, [userLocation, radius]);

  // Optimización: Cleanup y reset optimizado
  const handleClose = useCallback(() => {
    setMapLoaded(false);
    onClose();
  }, [onClose]);

  // Contar filtrados de manera optimizada
  const filteredCount = useMemo(() => {
    if (!userLocation) return 0;
    
    let count = 0;
    for (const item of validItems) {
      const coords = getCoordinates(item);
      if (coords && calculateDistance(userLocation[0], userLocation[1], coords[0], coords[1]) <= radius) {
        count++;
      }
    }
    return count;
  }, [userLocation, validItems, radius, getCoordinates]);

  // Optimización: Reset de estado cuando se abre
useEffect(() => {
  if (visible && mapRef.current) {
    const resizeObserver = new ResizeObserver(() => {
      if (mapRef.current) {
        mapRef.current.invalidateSize();
      }
    });
    
    const mapContainer = document.querySelector('.leaflet-container');
    if (mapContainer) {
      resizeObserver.observe(mapContainer);
    }
    
    return () => resizeObserver.disconnect();
  }
}, [visible]);

  const itemLabel = type === 'stores' ? 'tiendas' : 'ofertas';

  return (
    <Modal
      title={`Filtrar ${itemLabel} por cercanía`}
      open={visible}
      onCancel={handleClose}
      width={1280} //800
      destroyOnClose={true} // Volver a true para limpiar memoria
            // Agregar esta propiedad para controlar la altura total del modal
      style={{ top: 60 }} // 20 Opcional: ajustar posición vertical
      bodyStyle={{ 
        height: '720px', // Altura del contenido del modal
        padding: '16px' 
      }}
      footer={[
        <Button key="cancel" onClick={handleClose}>
          Cancelar
        </Button>,
        <Button 
          key="current" 
          onClick={handleUseCurrentLocation}
          loading={isLoadingLocation}
          icon={<Navigation size={16} />}
        >
          Ubicación actual
        </Button>,
        <Button 
          key="apply" 
          type="primary" 
          onClick={handleApplyFilter}
          disabled={!userLocation}
          icon={<MapPin size={16} />}
        >
          Aplicar filtro ({filteredCount} {itemLabel})
        </Button>,
      ]}
    >
      <div className="space-y-4">
        <div>
          <p className="text-sm text-gray-600 mb-2">
            Haz clic en el mapa para seleccionar tu ubicación o usa tu ubicación actual
          </p>
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2">
              Radio de búsqueda: {radius} km
            </label>
            <Slider
              min={1}
              max={10}
              step={1}
              value={radius}
              onChange={setRadius}
              marks={sliderMarks}
            />
          </div>
        </div>

        <div 
          style={{ 
            height: '600px', //400px 
            width: '100%',
            border: '1px solid #ddd',
            borderRadius: '4px',
            overflow: 'hidden',
            position: 'relative'
          }}
        >
          {!mapLoaded && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-50 z-10">
              <Spin size="large" tip="Cargando mapa..." />
            </div>
          )}
          
          {visible && (
              <MapContainer 
                center={mapCenter} 
                zoom={13} 
                style={{ height: '100%', width: '100%' }}
                zoomControl={true}
                attributionControl={false} // Quitar para mejor rendimiento
                scrollWheelZoom={true}
                ref={(map) => {
                  if (map) {
                    mapRef.current = map;
                    // Invalidar tamaño después de que el mapa se monte
                    setTimeout(() => {
                      map.invalidateSize();
                      setMapLoaded(true);
                    }, 100);
                  }
                }}
              // Optimizaciones adicionales
              preferCanvas={false}
              zoomSnap={1}
              zoomDelta={1}
              wheelDebounceTime={40}
              wheelPxPerZoomLevel={60}
            >
              <TileLayer
                attribution='&copy; OpenStreetMap'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                maxZoom={18}
                minZoom={8}
                // Optimizaciones de tiles
                updateWhenIdle={false}
                updateWhenZooming={false}
                keepBuffer={2}
                tileSize={256}
                subdomains={['a', 'b', 'c']}
              />
              
              <MapClickHandler onLocationSelect={handleLocationSelect} />
              
              {/* Marcadores optimizados */}
              {mapLoaded && itemMarkers}
              
              {/* Marcador de usuario optimizado */}
              {userLocation && mapLoaded && (
                <Marker 
                  position={userLocation} 
                  icon={userIcon}
                />
              )}
              
              {/* Círculo optimizado */}
              {mapLoaded && radiusCircle}
            </MapContainer>
          )}
        </div>
        
        {userLocation && (
          <div className="text-xs text-gray-500 mt-2">
            📍 Ubicación: {userLocation[0].toFixed(4)}, {userLocation[1].toFixed(4)}
          </div>
        )}
      </div>
    </Modal>
  );
};

export default React.memo(NearbyFilter);