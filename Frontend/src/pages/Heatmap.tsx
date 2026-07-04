import { useEffect } from "react";
import { useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet.heat";

// Extend Leaflet's module to include heatLayer
declare module "leaflet" {
  function heatLayer(latlngs: [number, number, number][], options?: any): any;
}

interface Point {
  latitude: number;
  longitude: number;
  offerCount: number;
}

interface Store {
  storeId: number;
  name: string;
  latitude: number;
  longuitude: number;
}

interface HeatmapLayerProps {
  points: Point[];
  isVisible: boolean;
  stores: Store[];
  onStoreClick: (store: Store) => void; // 🌟 Nueva prop para comunicar el clic al Map.jsx
}

const HeatmapLayer = ({ points, isVisible, stores, onStoreClick }: HeatmapLayerProps) => {
  const map = useMap();

  useEffect(() => {
    if (!map || !points || points.length === 0 || !isVisible) return;

    // 1. FILTRADO DEFENSIVO
    const validPoints = points.filter((p) => p.latitude != null && p.longitude != null);
    if (validPoints.length === 0) return;

    const heatPoints: [number, number, number][] = validPoints.map((p) => [
      p.latitude, 
      p.longitude, 
      p.offerCount * 15 
    ]);

    // 2. INICIALIZACIÓN DE LA CAPA DE CALOR
    const heatLayer = L.heatLayer(heatPoints, {
      radius: 35,
      blur: 15,
      maxZoom: 15,
      gradient: {
        0.4: "blue",
        0.6: "cyan",
        0.7: "lime",
        0.8: "yellow",
        1.0: "red"
      }
    }).addTo(map);

    const interactiveMarkers: L.CircleMarker[] = [];

    // 3. CREACIÓN DE ÁREAS INTERACTIVAS
    validPoints.forEach((p) => {
      // Buscamos qué tiendas coinciden con esta coordenada aproximada
      const matchingStores = stores.filter(
        (store) =>
          Math.abs(store.latitude - p.latitude) < 0.0001 &&
          Math.abs(store.longuitude - p.longitude) < 0.0001
      );

      let storesTitle = "Tienda Desconocida";
      if (matchingStores.length === 1) {
        storesTitle = matchingStores[0].name;
      } else if (matchingStores.length > 1) {
        storesTitle = matchingStores.map(s => s.name).join(" + ");
      }

      // Creamos el marcador circular invisible para capturar interacciones de la UX
      const hoverMarker = L.circleMarker([p.latitude, p.longitude], {
        radius: 25,
        stroke: false,
        fillColor: "transparent", 
        fillOpacity: 0.0     
      }).addTo(map);

      // Tooltip dinámico al pasar el mouse (hover)
      hoverMarker.bindTooltip(`
        <div style="font-family: sans-serif; text-align: center; padding: 6px; min-width: 150px; max-width: 220px;">
          <strong style="color: #1e3a8a; font-size: 13px; display: block; margin-bottom: 4px; border-bottom: 1px solid #e5e7eb; padding-bottom: 2px; word-break: break-word;">
            🏪 ${storesTitle}
          </strong>
          <span style="font-size: 11px; color: #6b7280; display: block; margin-top: 2px;">Ofertas disponibles:</span>
          <span style="font-size: 16px; font-weight: 800; color: #ef4444; display: block; margin-top: 1px;">
            ${p.offerCount} activas
          </span>
          <span style="font-size: 9px; color: #9ca3af; display: block; margin-top: 4px; font-style: italic;">
            🖱️ Clic para ver ofertas
          </span>
        </div>
      `, {
        direction: "top",    
        sticky: true,        
        opacity: 0.98        
      });

      // 🌟 NUEVO EVENTO: Capturar el clic en la zona de calor
      hoverMarker.on("click", () => {
        // Si encontramos una tienda válida en esa coordenada, disparamos el panel
        if (matchingStores.length > 0) {
          onStoreClick(matchingStores[0]); // Abre la primera tienda asociada al foco
        }
      });

      interactiveMarkers.push(hoverMarker);
    });

    // 4. DESPLAZAMIENTO INICIAL AL PUNTO MÁXIMO
    const maxConcentrationPoint = validPoints.reduce((max, p) => 
      p.offerCount > max.offerCount ? p : max, 
      validPoints[0]
    );

    if (maxConcentrationPoint) {
      map.flyTo([maxConcentrationPoint.latitude, maxConcentrationPoint.longitude], 15, {
        animate: true,
        duration: 1.2
      });
    }

    return () => {
      if (map) {
        if (heatLayer) map.removeLayer(heatLayer);
        interactiveMarkers.forEach((marker) => map.removeLayer(marker));
      }
    };
  }, [map, points, isVisible, stores]);

  return null;
};

export default HeatmapLayer;