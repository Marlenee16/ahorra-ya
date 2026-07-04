<div align="center">

<img src="Frontend/src/assets/img/logo-no-background.png" alt="Ahorra YA" width="220"/>

# Ahorra YA — Portal de Ofertas y Tiendas

**Descubre tiendas locales y sus mejores ofertas en un mapa interactivo.**

![Java](https://img.shields.io/badge/Java-17-orange?logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.3-6DB33F?logo=springboot&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white)
![Leaflet](https://img.shields.io/badge/Leaflet-1.9-199900?logo=leaflet&logoColor=white)
![License](https://img.shields.io/badge/Licencia-MIT-blue)

[Documentación Técnica](DOCUMENTACION/documentacion-tecnica.md) ·
[Manual de Usuario](DOCUMENTACION/readme.md) ·
[Instalación](#-instalación-rápida)

</div>

---

## 📖 Descripción

**Ahorra YA** es una aplicación web que conecta a consumidores con tiendas locales de El Salvador a través de un **mapa interactivo**. Los usuarios pueden registrar tiendas, publicar ofertas, marcar favoritos, calificar con reseñas y descubrir **zonas de descuento** mediante un mapa de calor.

Proyecto desarrollado por el **Grupo 04** para la cátedra de **Sistemas de Información Geográfica (SIG)**.

## ✨ Funcionalidades

| | Funcionalidad | Descripción |
|---|---|---|
| 🗺️ | **Mapa interactivo** | Tiendas y ofertas geolocalizadas sobre OpenStreetMap (Leaflet) |
| 🔥 | **Mapa de calor** | Visualiza las *zonas de descuento* según la concentración de ofertas activas |
| 🧭 | **Ruteo a tiendas** | Traza la ruta desde tu ubicación hasta la tienda seleccionada |
| 📍 | **Filtro de proximidad** | Encuentra tiendas y ofertas dentro de un radio configurable |
| 🏪 | **Gestión de tiendas** | CRUD completo con imágenes, categoría, departamento y municipio |
| 🏷️ | **Ofertas** | Publica promociones con precio anterior/actual y vigencia validada |
| ⭐ | **Reseñas y calificaciones** | Califica tiendas (1–5) con comentarios; promedio en vivo |
| ❤️ | **Favoritos** | Guarda tus tiendas preferidas y accede a ellas de un clic |
| 🔐 | **Autenticación JWT** | Registro, login con contraseña o **Google OAuth**, sesiones stateless |

## 🏗️ Arquitectura

```mermaid
flowchart LR
    subgraph Cliente
        A["React 18 SPA<br/>Ant Design + Tailwind<br/>Leaflet"]
    end
    subgraph Servidor
        B["Spring Boot 3.3<br/>API REST + JWT"]
    end
    subgraph Datos
        C[("PostgreSQL<br/>ahorra_ya")]
        D["/uploadDirectory<br/>imágenes/"]
    end
    A -- "HTTP + Bearer Token" --> B
    B -- "JPA / Hibernate" --> C
    B -- "archivos" --> D
```

| Capa | Tecnologías |
|---|---|
| **Frontend** | React 18 (CRA), TypeScript + JavaScript, Ant Design 5, TailwindCSS 3, Leaflet (react-leaflet, leaflet-routing-machine, leaflet.heat), Axios, React Router 6 |
| **Backend** | Java 17, Spring Boot 3.3 (Web, Data JPA, Security, Validation), JJWT, Lombok, Gradle |
| **Base de datos** | PostgreSQL (esquema `ahorra_ya`) |

## 🚀 Instalación rápida

> Requisitos: **Java 17**, **Node.js 18+**, **PostgreSQL** corriendo en `localhost:5432`.

**1. Base de datos**

```sql
CREATE DATABASE ahorra_ya;
CREATE USER admin WITH PASSWORD 'admin123';
GRANT ALL PRIVILEGES ON DATABASE ahorra_ya TO admin;
```

**2. Backend** (puerto `8080`)

```bash
cd Backend/ahorraya
./gradlew bootRun
```

**3. Frontend** (puerto `3000`)

```bash
cd Frontend
npm install
npm start
```

Abre [http://localhost:3000](http://localhost:3000) y ¡a ahorrar! 💸

La guía completa de configuración está en la [Documentación Técnica](DOCUMENTACION/documentacion-tecnica.md#6-instalación-y-puesta-en-marcha).

## 📂 Estructura del repositorio

```
ahorra-ya/
├── Backend/ahorraya/       # API REST Spring Boot (Java 17, Gradle)
│   └── src/main/java/com/grupo04/ahorraya/
│       ├── controllers/    # Endpoints REST
│       ├── services/       # Lógica de negocio
│       ├── Repository/     # Acceso a datos (Spring Data JPA)
│       ├── models/         # Entidades y DTOs
│       ├── configs/        # Seguridad (Spring Security + CORS)
│       └── utils/          # JWT (filtro y herramientas)
├── Frontend/               # SPA React (CRA)
│   └── src/
│       ├── pages/          # Login, Map, Stores, Offers, Favorites…
│       ├── components/     # Formularios, tarjetas, reseñas, heatmap…
│       ├── api/            # Servicios Axios por recurso
│       └── interfaces/     # Tipos TypeScript
└── DOCUMENTACION/          # Documentación técnica y manual de usuario
```

## 📚 Documentación

- 📘 **[Documentación Técnica](DOCUMENTACION/documentacion-tecnica.md)** — arquitectura, modelo de datos, referencia completa de la API, seguridad, módulos del frontend y guía de despliegue.
- 📗 **[Manual de Usuario](DOCUMENTACION/readme.md)** — guía paso a paso con capturas de cada módulo.

## 🌿 Flujo de trabajo

| Rama | Propósito |
|---|---|
| `main` | Versión estable |
| `develop` | Rama de integración del equipo |
| `feature/*` | Nuevas funcionalidades |
| `fix/*` | Correcciones |

Los commits siguen la convención `tipo(ámbito): descripción` — p. ej. `feat(frontend): integracion de mapa de calor`.

## 📄 Licencia

Distribuido bajo la licencia **MIT**. Consulta [`Frontend/LICENSE`](Frontend/LICENSE) para más información.
