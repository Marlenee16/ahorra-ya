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
    // Validación de entrada: si el switch está apagado o no hay datos, se frena el efecto
    if (!map || !points || points.length === 0 || !isVisible) return;

    // 1. FILTRADO DEFENSIVO: Limpieza estricta de coordenadas nulas o vacías
    const validPoints = points.filter((p) => p.latitude != null && p.longitude != null);
    
    if (validPoints.length === 0) return;

    // Generamos la matriz espectral para Leaflet aplicando tu ponderación visual real (* 15)
    const heatPoints: [number, number, number][] = validPoints.map((p) => [
      p.latitude, 
      p.longitude, 
      p.offerCount * 15 // Multiplicador exclusivo para la intensidad del Canvas de Leaflet
    ]);

    // 2. INICIALIZACIÓN DE LA CAPA RASTER DE CALOR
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

    // 🌟 3. CÁLCULO DEL VOLUMEN TOTAL REAL DE OFERTAS
    // Sumamos el valor real de 'offerCount' de todos los puntos para tener el total global del mapa
    const totalRealOffers = validPoints.reduce((sum, p) => sum + p.offerCount, 0);

    // 🌟 4. BUSCAR EL CLÚSTER CON MAYOR DENSIDAD INDIVIDUAL
    // Comparamos el valor puro del DTO de Jaime (sin el * 15) para hallar la coordenada máxima real
    const maxConcentrationPoint = validPoints.reduce((max, p) => 
      p.offerCount > max.offerCount ? p : max, 
      validPoints[0]
    );

    let maxInfoMarker: L.Marker | null = null;

    if (maxConcentrationPoint) {
      // Redirección animada de la cámara hacia la coordenada con la concentración más alta
      map.flyTo(
        [maxConcentrationPoint.latitude, maxConcentrationPoint.longitude], 
        16, // Zoom urbano óptimo
        { animate: true, duration: 1.5 }
      );

      // Creamos el marcador invisible para abrir el Popup con los datos reales del negocio
      maxInfoMarker = L.marker([maxConcentrationPoint.latitude, maxConcentrationPoint.longitude], {
        opacity: 0.0 
      })
      .addTo(map)
      .bindPopup(`
        <div style="font-family: sans-serif; text-align: center; min-width: 140px; padding: 4px;">
          <strong style="color: #ef4444; font-size: 13px; display: block; margin-bottom: 4px;">🔥 Máxima Concentración</strong>
          <span style="font-size: 11px; color: #6b7280;">Ofertas en este foco:</span><br/>
          <span style="font-size: 20px; font-weight: 800; color: #1f2937; display: block; margin: 2px 0;">
            ${maxConcentrationPoint.offerCount} 
          </span>
          <hr style="border: 0; border-top: 1px solid #e5e7eb; margin: 6px 0;"/>
          <span style="font-size: 10px; color: #9ca3af;">Total en el mapa de calor: ${totalRealOffers}</span>
        </div>
      `, { closeButton: false, autoClose: false })
      .openPopup();
    }

    // 5. LIMPIEZA DE CAPAS EN MEMORIA (Evita duplicados y Memory Leaks)
    return () => {
      if (map) {
        if (heatLayer) map.removeLayer(heatLayer);
        if (maxInfoMarker) map.removeLayer(maxInfoMarker);
      }
    };
  }, [map, points, isVisible]);

  return null;
};

export default HeatmapLayer;