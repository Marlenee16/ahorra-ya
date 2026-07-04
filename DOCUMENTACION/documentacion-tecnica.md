# 📘 Documentación Técnica — Ahorra YA

> Portal de Ofertas y Tiendas con mapa interactivo · Grupo 04 · Sistemas de Información Geográfica

Este documento describe la arquitectura, el modelo de datos, la API REST, la seguridad y los módulos del frontend de **Ahorra YA**, así como la guía de instalación y el flujo de trabajo del equipo.

## Índice

1. [Visión general](#1-visión-general)
2. [Arquitectura del sistema](#2-arquitectura-del-sistema)
3. [Backend](#3-backend)
   - [3.1 Arquitectura en capas](#31-arquitectura-en-capas)
   - [3.2 Modelo de datos](#32-modelo-de-datos)
   - [3.3 Seguridad y autenticación](#33-seguridad-y-autenticación)
   - [3.4 Referencia de la API REST](#34-referencia-de-la-api-rest)
   - [3.5 Gestión de imágenes](#35-gestión-de-imágenes)
4. [Frontend](#4-frontend)
   - [4.1 Estructura y rutas](#41-estructura-y-rutas)
   - [4.2 Capa de servicios (API)](#42-capa-de-servicios-api)
   - [4.3 Módulo de mapa (SIG)](#43-módulo-de-mapa-sig)
   - [4.4 Reseñas y calificaciones](#44-reseñas-y-calificaciones)
   - [4.5 Validaciones de formularios](#45-validaciones-de-formularios)
5. [Configuración](#5-configuración)
6. [Instalación y puesta en marcha](#6-instalación-y-puesta-en-marcha)
7. [Flujo de trabajo Git](#7-flujo-de-trabajo-git)
8. [Deudas técnicas y mejoras futuras](#8-deudas-técnicas-y-mejoras-futuras)

---

## 1. Visión general

**Ahorra YA** conecta a consumidores con tiendas locales mediante un mapa interactivo. Sus capacidades principales:

- Registro y gestión de **tiendas** geolocalizadas (latitud/longitud), clasificadas por **categoría**, **departamento** y **municipio**.
- Publicación de **ofertas** con precio anterior/actual y período de vigencia.
- **Mapa de calor** que muestra la concentración de ofertas activas ("zonas de descuento").
- **Ruteo** desde la ubicación del usuario hasta una tienda.
- **Reseñas** con calificación de 1 a 5 estrellas (una por usuario por tienda).
- **Favoritos** por usuario.
- Autenticación por **JWT** con registro tradicional o **Google OAuth**.

| Componente | Tecnología | Versión |
|---|---|---|
| Lenguaje backend | Java | 17 |
| Framework backend | Spring Boot (Web, Data JPA, Security, Validation, Mustache) | 3.3.0 |
| Tokens | JJWT | 0.11.5 |
| Build backend | Gradle (wrapper) | — |
| Base de datos | PostgreSQL | ≥ 13 |
| Frontend | React (Create React App, `react-scripts` 5) | 18.3 |
| Lenguajes frontend | JavaScript + TypeScript (mixto) | TS 4.9 |
| UI | Ant Design 5 · TailwindCSS 3.4 · react-icons · lucide-react | — |
| Mapas | Leaflet 1.9 · react-leaflet 4.2 · leaflet-routing-machine · leaflet.heat · leaflet-geometryutil | — |
| HTTP cliente | Axios | 1.7 |
| Ruteo SPA | React Router DOM | 6.23 |

## 2. Arquitectura del sistema

Aplicación de tres capas: SPA en React, API REST stateless en Spring Boot y PostgreSQL como almacén de datos. Las imágenes se guardan en el sistema de archivos del servidor y sus metadatos en la base.

```mermaid
flowchart TB
    subgraph Navegador
        SPA["SPA React 18<br/>localhost:3000"]
    end
    subgraph "Servidor de aplicación"
        API["API REST Spring Boot<br/>localhost:8080"]
        SEC["JWTTokenFilter<br/>Spring Security"]
        SRV["Servicios<br/>(lógica de negocio)"]
        REPO["Repositorios<br/>Spring Data JPA"]
    end
    subgraph Persistencia
        PG[("PostgreSQL<br/>ahorra_ya")]
        FS["uploadDirectory/<br/>(imágenes)"]
    end
    OSM["OpenStreetMap<br/>tiles + OSRM routing"]

    SPA -- "Axios · Authorization: Bearer &lt;jwt&gt;" --> SEC
    SEC --> API
    API --> SRV --> REPO --> PG
    SRV --> FS
    SPA -. "tiles y rutas" .-> OSM
```

**Decisiones clave:**

- **Sesiones stateless**: el backend no guarda sesión HTTP; cada petición se autentica con el JWT del encabezado `Authorization`.
- **Tokens persistidos**: cada JWT emitido se registra en la tabla `Token` con bandera `activo`, lo que permite invalidar sesiones en el logout.
- **El frontend consume OpenStreetMap directamente** para tiles del mapa y cálculo de rutas (leaflet-routing-machine); el backend solo entrega los datos geográficos de negocio (coordenadas de tiendas, conteo de ofertas).

## 3. Backend

Código en `Backend/ahorraya/`, paquete raíz `com.grupo04.ahorraya`.

### 3.1 Arquitectura en capas

```
controllers/   →  Reciben HTTP, validan DTOs (@Valid), devuelven ResponseEntity
services/      →  Interfaces de negocio
  servicesImpl/→  Implementaciones (reglas de negocio, usuario autenticado)
Repository/    →  Interfaces Spring Data JPA
models/
  entities/    →  Entidades JPA (tablas en español)
  dtos/        →  Objetos de transferencia (entrada/salida)
configs/       →  WebSecurityConfiguration (filtros, CORS, rutas públicas)
utils/         →  JWTTools (firma/validación), JWTTokenFilter, RequestErrorHandler
```

Convenciones:

- Los controladores devuelven `MessageDTO` para mensajes simples y DTOs específicos para datos.
- Los errores de validación se estandarizan con `RequestErrorHandler`.
- Lombok (`@Data`, `@NoArgsConstructor`, …) genera getters/setters/constructores.

### 3.2 Modelo de datos

Las tablas usan nombres en español. Todas las claves primarias son `UUID`.

```mermaid
erDiagram
    Usuario ||--o{ Token : "emite"
    Usuario ||--o{ Favorito : "marca"
    Usuario ||--o{ Resena : "escribe"
    Tienda ||--o{ Favorito : "es marcada"
    Tienda ||--o{ Resena : "recibe"
    Tienda ||--o{ Oferta : "publica"
    Tienda ||--o{ Imagen : "tiene"
    Oferta ||--o{ Imagen : "tiene"
    Categoria ||--o{ Oferta : "clasifica"
    Departamento ||--o{ Municipio : "contiene"
    Departamento ||--o{ Tienda : "ubica"
    Municipio ||--o{ Tienda : "ubica"

    Usuario {
        UUID id_user PK
        string email
        string password "BCrypt"
        boolean state
    }
    Tienda {
        UUID id_tienda PK
        string nombre
        string descripcion
        double latitud
        double longuitud
        string direccion
        string nombre_propietario
        string sitio_web
        string telefono
        string correo_electronico
    }
    Oferta {
        UUID id_oferta PK
        string nombre
        string descripcion
        float precio_anterior
        float precio_actual
        string fecha_inicio
        string fecha_fin
        boolean activo
    }
    Resena {
        UUID id_resena PK
        int calificacion "1-5"
        string comentario "max 500"
        datetime fecha_creacion
        boolean activo
    }
    Favorito {
        UUID id_favorito PK
    }
    Imagen {
        UUID id_imagen PK
        string nombre
        string url
    }
    Categoria {
        UUID id_categoria PK
        string nombre
    }
    Departamento {
        UUID id_departamento PK
        string nombre
    }
    Municipio {
        UUID id_municipio PK
        string nombre
    }
    Token {
        UUID id_token PK
        string token
        date fecha_creacion
        boolean activo
    }
```

Notas del modelo:

- **`Resena`** tiene restricción única sobre (`id_user`, `id_tienda`): un usuario solo puede reseñar una vez cada tienda.
- **`Imagen`** es polimórfica "a mano": apunta opcionalmente a una tienda (`id_tienda`) o a una oferta (`id_oferta`).
- **`Oferta.activo`** marca la vigencia lógica; el heatmap solo cuenta ofertas activas.
- Las fechas de oferta (`fecha_inicio`, `fecha_fin`) se almacenan como `String`; la validación de rango se hace en el frontend (ver [§4.5](#45-validaciones-de-formularios)).

### 3.3 Seguridad y autenticación

Configurada en `configs/WebSecurityConfiguration.java` y `utils/`:

- **Rutas públicas:** `/auth/**` (login, login con Google, registro, cambio de contraseña, consulta de usuario por email). **Todo lo demás requiere JWT.**
- **Contraseñas:** BCrypt (factor 5).
- **JWT:** firmado con el secreto de `application.properties`; expira en **15 días** (`jwt.exptime=1296000000` ms).
- **Registro de tokens:** al iniciar sesión, el token se persiste en la tabla `Token`; `POST /user/logout` lo desactiva, invalidando la sesión aunque el JWT siga vigente.
- **CORS:** abierto para todos los orígenes con métodos `GET, POST, PUT, DELETE, PATCH`.
- **CSRF:** deshabilitado (API stateless).

```mermaid
sequenceDiagram
    participant U as Usuario (SPA)
    participant A as AuthController
    participant F as JWTTokenFilter
    participant S as Servicios

    U->>A: POST /auth/login {email, password}
    A->>A: AuthenticationManager + BCrypt
    A->>A: JWTTools.generateToken() y guarda en tabla Token
    A-->>U: TokenDTO {token}
    Note over U: Guarda el token en localStorage

    U->>F: GET /store/ (Authorization: Bearer jwt)
    F->>F: Valida firma, expiración y que el token esté activo
    F->>S: Usuario autenticado en SecurityContext
    S-->>U: 200 OK (datos)

    U->>A: POST /user/logout
    A->>A: Desactiva el token en BD
    A-->>U: 200 OK
```

**Login con Google:** el frontend obtiene el email verificado mediante `@react-oauth/google` y lo envía a `POST /auth/login-google`; si el usuario existe se emite el JWT directamente. Los usuarios nuevos pasan por `/signin` (SetPassword) para completar el registro.

### 3.4 Referencia de la API REST

Base URL: `http://localhost:8080`. Salvo `/auth/**`, todos los endpoints requieren `Authorization: Bearer <token>`.

#### 🔑 Autenticación — `/auth` (público)

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/auth/{email}` | Verifica si existe un usuario con ese email |
| `POST` | `/auth/login` | Login con email y contraseña → `TokenDTO` |
| `POST` | `/auth/login-google` | Login con email de Google → `TokenDTO` |
| `POST` | `/auth/signup` | Registra un usuario (`RegisterDTO`) |
| `POST` | `/auth/change-password` | Cambia la contraseña (`ChangePasswordDTO`) |

#### 👤 Usuario — `/user`

| Método | Ruta | Descripción |
|---|---|---|
| `POST` | `/user/logout` | Desactiva el token actual (cierra sesión) |
| `GET` | `/user/profile` | Perfil del usuario autenticado (`UserProfileDTO`) |

#### 🏪 Tiendas — `/store`

| Método | Ruta | Descripción |
|---|---|---|
| `POST` | `/store/` | Crea una tienda (`StoreDTO`) |
| `PUT` | `/store/` | Actualiza una tienda (`StoreUpdateDTO`) |
| `DELETE` | `/store/{id}` | Elimina una tienda |
| `GET` | `/store/` | Lista todas las tiendas |
| `GET` | `/store/{id}` | Tienda por id |
| `GET` | `/store/name/{name}` | Búsqueda por nombre |
| `GET` | `/store/department/{department}` | Tiendas por departamento |
| `GET` | `/store/municipality/{municipality}` | Tiendas por municipio |
| `GET` | `/store/offers/{id}` | Ofertas de una tienda |
| `GET` | `/store/offers/active/{id}` | Ofertas **activas** de una tienda |
| `GET` | `/store/map` | Datos ligeros para el mapa (`StoreMapDTO`) |
| `GET` | `/store/heatmap` | Puntos del mapa de calor (`StoreHeatmapDTO[]`: `latitude`, `longitude`, `offerCount`) |

#### 🏷️ Ofertas — `/offer`

| Método | Ruta | Descripción |
|---|---|---|
| `POST` | `/offer/` | Crea una oferta (`OfferDTO`) |
| `PUT` | `/offer/` | Actualiza una oferta (`OfferUpdateDTO`) |
| `DELETE` | `/offer/{id}` | Elimina una oferta |
| `GET` | `/offer/` | Lista todas las ofertas |
| `GET` | `/offer/{id}` | Oferta por id |
| `GET` | `/offer/name/{name}` | Búsqueda por nombre |
| `GET` | `/offer/active/{active}` | Ofertas por estado (`true`/`false`) |

#### ⭐ Reseñas — `/review`

| Método | Ruta | Descripción |
|---|---|---|
| `POST` | `/review/` | Crea una reseña (`ReviewDTO`: tienda, calificación 1–5, comentario) |
| `GET` | `/review/store/{storeId}` | Reseñas de una tienda (`ReviewResponseDTO[]`) |
| `PUT` | `/review/{reviewId}` | Edita la reseña propia (`ReviewUpdateDTO`) |
| `DELETE` | `/review/{reviewId}` | Elimina la reseña propia |

#### ❤️ Favoritos — `/favorite`

| Método | Ruta | Descripción |
|---|---|---|
| `POST` | `/favorite/` | Marca una tienda como favorita (`FavoriteDTO`) |
| `DELETE` | `/favorite/{storeId}` | Quita la tienda de favoritos |
| `GET` | `/favorite/` | Favoritos del usuario autenticado |
| `GET` | `/favorite/{storeId}` | Verifica si una tienda es favorita |

#### 🖼️ Imágenes — `/image`

| Método | Ruta | Descripción |
|---|---|---|
| `POST` | `/image/` | Sube una imagen (multipart, `AddImageDTO`; asociada a tienda u oferta) |
| `PUT` | `/image/` | Reemplaza una imagen (`ImageUpdateDTO`) |
| `DELETE` | `/image/{id}` | Elimina una imagen |
| `DELETE` | `/image/offer/{id}` | Elimina todas las imágenes de una oferta |
| `GET` | `/image/{id}` | Devuelve el archivo por id |
| `GET` | `/image/name/{name}` | Devuelve el archivo por nombre |
| `GET` | `/image/info/id/{id}` · `/info/name/{name}` | Metadatos de la imagen |
| `GET` | `/image/info/store/{id}` · `/info/offer/{id}` | Metadatos por tienda / oferta |
| `GET` | `/image/store/{id}` · `/image/offer/{id}` | Todas las imágenes de una tienda / oferta |

#### 🗂️ Catálogos — `/category`, `/departament`, `/municipality`

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/category/` · `/category/{id}` | Lista / detalle de categorías |
| `GET` | `/category/offer/{id}` | Ofertas de una categoría |
| `GET` | `/category/offer/active/{id}` | Ofertas activas de una categoría |
| `POST` | `/category/` · `/category/update` | Crea / actualiza categoría |
| `DELETE` | `/category/` | Elimina categoría |
| `GET` | `/departament/` · `/departament/{name}` | Lista / detalle de departamentos |
| `GET` | `/departament/municipalities/{name}` | Municipios de un departamento |
| `GET` | `/departament/stores/{id}` | Tiendas de un departamento |
| `POST` / `DELETE` | `/departament/` · `/departament/{name}` | Crea / elimina departamento |
| `GET` | `/municipality/` · `/municipality/{name}` | Lista / detalle de municipios |
| `GET` | `/municipality/stores/{name}` | Tiendas de un municipio |
| `POST` / `DELETE` | `/municipality/` · `/municipality/{name}` | Crea / elimina municipio |

### 3.5 Gestión de imágenes

- Subida vía **multipart/form-data** con límite de **10 MB** por archivo y por petición.
- Los archivos se guardan en el directorio configurado por `app.upload.directory` (por defecto `uploadDirectory/`, relativo al directorio de ejecución del backend).
- La tabla `Imagen` guarda nombre y URL, con FK opcional a tienda u oferta.
- El frontend fuerza el refresco de imágenes editadas agregando un query param de tiempo (`?t=<timestamp>`) para evadir la caché del navegador.

## 4. Frontend

Código en `Frontend/`, bootstrapped con Create React App. Convive código **JavaScript (`.jsx`)** y **TypeScript (`.tsx`)**: las páginas y formularios más nuevos están tipados; los componentes del mapa heredados están en JSX.

### 4.1 Estructura y rutas

```
src/
├── App.tsx            # Definición de rutas (React Router 6)
├── pages/             # Vistas principales
│   ├── Login.tsx      #   /          → login (password o Google)
│   ├── SetPassword.tsx#   /signin    → registro / establecer contraseña
│   ├── Map.jsx        #   /map       → mapa interactivo (núcleo SIG)
│   ├── Heatmap.tsx    #   HeatmapLayer (capa de calor usada por Map)
│   ├── Stores.tsx     #   /stores    → listado y búsqueda de tiendas
│   ├── Offers.tsx     #   /offers    → listado y búsqueda de ofertas
│   └── Favorites.tsx  #   /favorites → tiendas favoritas
├── components/        # Menu, StoreOffers (drawer), StoreReviews,
│                      # Add/EditStoreForm, Add/EditOfferForm,
│                      # StoreCard, OfferCard(Store), NearbyFilter
├── api/               # Un módulo Axios por recurso backend
├── interfaces/        # Tipos TS (Stores, Offers, Categories, …)
└── assets/            # Logo, pines de mapa, estilos Ant custom
```

| Ruta | Página | Protección |
|---|---|---|
| `/` | Login | pública |
| `/signin` | SetPassword (registro) | pública |
| `/map` | Mapa interactivo | requiere token |
| `/stores` | Módulo de tiendas | requiere token |
| `/offers` | Módulo de ofertas | requiere token |
| `/favorites` | Favoritos | requiere token |

> La "protección" es funcional: las páginas leen el token de `localStorage` y las llamadas al backend fallan con 401 sin él (no hay guard de ruta formal — ver [§8](#8-deudas-técnicas-y-mejoras-futuras)).

### 4.2 Capa de servicios (API)

Cada recurso tiene su módulo en `src/api/` (`auth.js`, `stores.js`, `offer.js`, `reviews.js`, `favorites.js`, `images.js`, `heatmap.js`, `categories.js`, `departments.js`, `municipalities.js`) siguiendo el mismo patrón:

```js
const baseURL = "http://localhost:8080";
// cada función recibe el token y arma el header Authorization
export const getAllStores = async (token) =>
  axios.get(baseURL + "/store/", { headers: { Authorization: `Bearer ${token}` } });
```

El token se lee de `localStorage` en cada página/componente. No hay estado global (Redux/Context); los datos se recargan con `useEffect` + banderas de actualización que los componentes padres pasan a los formularios (`handleUpdateStores`, `setUpdateOffers`, `onImageUpdated`).

### 4.3 Módulo de mapa (SIG)

`Map.jsx` es el núcleo geográfico de la aplicación, construido sobre **react-leaflet** con tiles de OpenStreetMap.

**Marcadores dinámicos** — las tiendas se obtienen de `GET /store/map` y se pintan como marcadores; el pin cambia (azul/naranja, `BluePin.png`/`OrangePin.png`) según si la tienda tiene ofertas activas. Al hacer clic se abre el drawer `StoreOffers` con la información, imágenes, ofertas y reseñas de la tienda.

**Mapa de calor (zonas de descuento)** — el botón *"Ver Zonas de Descuento 🔥"* alterna la capa `HeatmapLayer` (`pages/Heatmap.tsx`):

- Datos: `GET /store/heatmap` → `[{ latitude, longitude, offerCount }]`.
- Intensidad: `offerCount * 15`, radio 35 px, blur 15, gradiente azul → cian → lima → amarillo → rojo (leaflet.heat).
- Con el heatmap activo se ocultan los marcadores individuales; los puntos calientes siguen siendo clicables y abren la tienda correspondiente.

**Ruteo a tiendas** — con **leaflet-routing-machine** (OSRM):

- Dentro del mapa: `setDestination([lat, lng])` traza la ruta desde la ubicación del usuario.
- Desde otras páginas (Tiendas/Favoritos): `navigate("/map", { state: { lat, lng } })`; `Map.jsx` consume `location.state` y traza la ruta al montar.

**Filtro de proximidad** — `NearbyFilter.tsx`: modal con mini-mapa donde el usuario fija un punto (clic o geolocalización) y un radio con slider; filtra tiendas/ofertas dentro del círculo (cálculo de distancia con leaflet-geometryutil).

**Búsqueda de ubicación** — barra de búsqueda con geocodificación para centrar el mapa en una dirección.

### 4.4 Reseñas y calificaciones

- `StoreReviews.jsx` lista las reseñas de la tienda (`GET /review/store/{id}`), permite crear, editar y borrar la reseña propia, y calcula promedio y conteo.
- El promedio se propaga al encabezado del drawer vía callback `onReviewsChange(average, count)` (estado `ratingInfo` en `StoreOffers`).
- El backend garantiza **una reseña por usuario por tienda** (constraint única) y limita el comentario a 500 caracteres.
- En el mapa, los tooltips de tienda muestran la calificación en vivo.

### 4.5 Validaciones de formularios

Los formularios de ofertas (`AddOfferForm`, `EditOfferForm`) validan en el cliente lo que el backend exige con `@NotNull`/`@Positive` (que de otro modo falla sin mensaje claro):

- `initDate` y `endDate` obligatorias, con validador **fin ≥ inicio**.
- Precio anterior y categoría obligatorios; precios **> 0**.
- Los formularios de tienda validan campos requeridos y refrescan imagen y datos del drawer al editar **sin recargar la página**.

## 5. Configuración

`Backend/ahorraya/src/main/resources/application.properties`:

| Propiedad | Valor por defecto | Descripción |
|---|---|---|
| `spring.datasource.url` | `jdbc:postgresql://localhost:5432/ahorra_ya` | Conexión a PostgreSQL |
| `spring.datasource.username` / `password` | `admin` / `admin123` | Credenciales de BD |
| `spring.jpa.show-sql` | `true` | Log de SQL en consola |
| `spring.jpa.hibernate.ddl-auto` | *(comentada)* `update` | Descomentar en la primera ejecución para crear el esquema |
| `spring.servlet.multipart.max-file-size` / `max-request-size` | `10MB` | Límite de subida de imágenes |
| `app.upload.directory` | `uploadDirectory` | Carpeta de imágenes en disco |
| `jwt.secret` | *(cadena fija)* | Secreto de firma JWT |
| `jwt.exptime` | `1296000000` (15 días) | Expiración del token en ms |

> ⚠️ Las credenciales y el secreto JWT están en texto plano por simplicidad académica. En producción deben externalizarse (variables de entorno / vault) — ver [§8](#8-deudas-técnicas-y-mejoras-futuras).

En el frontend, la URL del backend está fija como `const baseURL = "http://localhost:8080"` en cada módulo de `src/api/`.

## 6. Instalación y puesta en marcha

### Requisitos

- **Java 17** (JDK)
- **Node.js 18+** con npm (o pnpm)
- **PostgreSQL** en `localhost:5432`

### 1) Base de datos

```sql
CREATE DATABASE ahorra_ya;
CREATE USER admin WITH PASSWORD 'admin123';
GRANT ALL PRIVILEGES ON DATABASE ahorra_ya TO admin;
```

En la **primera ejecución**, descomentar en `application.properties`:

```properties
spring.jpa.hibernate.ddl-auto=update
```

para que Hibernate cree las tablas. Luego cargar los catálogos (categorías, departamentos y municipios) con los endpoints `POST /category/`, `POST /departament/` y `POST /municipality/`.

### 2) Backend

```bash
cd Backend/ahorraya
./gradlew bootRun        # levanta la API en http://localhost:8080
```

Para empaquetar: `./gradlew build` → `build/libs/ahorraya-0.0.1-SNAPSHOT.jar`.

### 3) Frontend

```bash
cd Frontend
npm install
npm start                # abre http://localhost:3000
```

Build de producción: `npm run build` → carpeta `Frontend/build/`.

### Verificación rápida

1. `POST /auth/signup` (o registro desde la UI) y login.
2. En `/map` deben cargar los tiles de OpenStreetMap y las tiendas registradas.
3. El botón *"Ver Zonas de Descuento 🔥"* debe alternar el mapa de calor.

## 7. Flujo de trabajo Git

Repositorio en **Codeberg**: `Marlene_Hz/ahorra-ya` (fork de trabajo del equipo).

```mermaid
gitGraph
    commit id: "main"
    branch develop
    commit id: "integración"
    branch feature/x
    commit id: "feat ..."
    checkout develop
    merge feature/x
    branch fix/y
    commit id: "fix ..."
    checkout develop
    merge fix/y
    checkout main
    merge develop id: "release"
```

| Rama | Uso |
|---|---|
| `main` | Versión estable / entregas |
| `develop` | Integración continua del equipo (esta documentación vive aquí) |
| `feature/<nombre>` | Funcionalidades (p. ej. `feature/heatmap-user-profile`, `feature/issue-8-api-resenas`) |
| `fix/<nombre>` | Correcciones (p. ej. `fix/mejoras-tienda-ofertas`) |

Convención de commits: `tipo(ámbito): descripción` en español — `feat`, `fix`, `docs`, `merge`. Ejemplos reales del historial:

```
feat(frontend): implementacion del frontend para reseñas y calificaciones de tiendas
fix(frontend): validaciones completas en formularios de ofertas
```

## 8. Deudas técnicas y mejoras futuras

Registro honesto de lo pendiente, para priorizar en próximas iteraciones:

| # | Deuda / mejora | Impacto |
|---|---|---|
| 1 | **Secretos en el repositorio** (`jwt.secret`, credenciales de BD) | Seguridad — externalizar a variables de entorno |
| 2 | **`baseURL` hardcodeada** en cada módulo de `src/api/` | Configuración — centralizar en un cliente Axios único con `.env` |
| 3 | **Sin guard de rutas** en el frontend (solo fallo 401 del backend) | UX/Seguridad — agregar `ProtectedRoute` |
| 4 | `Map.jsx` renderiza un `StoreReviews` oculto por tienda para calcular ratings en vivo (N llamadas API) | Rendimiento — mover el promedio a un endpoint agregado |
| 5 | Blob URLs de imágenes del drawer `StoreOffers` sin `revokeObjectURL` | Fuga de memoria menor |
| 6 | Fechas de `Oferta` como `String` en la BD | Integridad — migrar a `DATE` y validar en backend |
| 7 | `browserslist` desactualizado (warning en build) | Tooling |
| 8 | CORS abierto a todos los orígenes | Seguridad — restringir al dominio del frontend en producción |
| 9 | Sin pruebas automatizadas (solo el test de contexto de Spring) | Calidad — agregar tests de servicios y componentes |
| 10 | Coordenadas como columnas `latitud`/`longuitud` simples | SIG — evaluar PostGIS (`geometry(Point)`) para consultas espaciales reales |

---

<div align="center">

**Ahorra YA** · Grupo 04 · Sistemas de Información Geográfica · 2026

[⬆ Volver al README](../README.md) · [Manual de Usuario](readme.md)

</div>
