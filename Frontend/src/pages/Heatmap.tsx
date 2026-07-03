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

const HeatmapLayer = ({ points, isVisible }: { points: Point[]; isVisible: boolean }) => {
  const map = useMap();

  useEffect(() => {
    if (!map || !points || !isVisible) return;

    // 🛠️ ADAPTACIÓN A LAS VARIABLES DE JAIME:
    // Filtramos nulos y mapeamos a la estructura que requiere Leaflet.heat: [lat, lng, intensidad]
    const heatPoints: [number, number, number][] = points
      .filter((p) => p.latitude != null && p.longitude != null)
      .map((p) => [
        p.latitude, 
        p.longitude, 
        p.offerCount * 10 // Multiplicamos el conteo para darle un peso visual ideal en el mapa
      ]);

    // Inicializamos la capa con un gradiente espectral profesional
    const heatLayer = L.heatLayer(heatPoints, {
      radius: 25,
      blur: 15,
      maxZoom: 15,
      gradient: {
        0.4: "blue",
        0.6: "cyan",
        0.7: "lime",
        0.8: "yellow",
        1.0: "red" // Zonas rojas = alta densidad de ofertas activas
      }
    }).addTo(map);

    // Limpieza automática cuando se apaga el botón o se cambia de pestaña
    return () => {
      if (map && heatLayer) {
        map.removeLayer(heatLayer);
      }
    };
  }, [map, points, isVisible]);

  return null;
};

export default HeatmapLayer;