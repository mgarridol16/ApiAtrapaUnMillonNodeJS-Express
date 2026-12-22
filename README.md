# Rumbo al millón

Juego de preguntas y respuestas con diez rondas, cuatro comodines y un premio máximo de **1.000.000 €**. El cliente web permite jugar, pedir ayuda por chat, consultar el ranking y revisar las respuestas falladas. Los administradores pueden ampliar el banco de preguntas.

[Instalación](#instalación-local) · [Configuración](#configuración-de-la-api) · [Credenciales](#cómo-conseguir-las-claves) · [Pruebas](#pruebas-manuales) · [API REST](#rutas-de-la-api) · [Socket.IO](#chat-en-tiempo-real) · [Despliegue](#despliegue-en-un-servidor) · [Ayuda](#problemas-frecuentes)

> **Primera instalación**
>
> Para jugar con correo y contraseña necesitas Node.js, MySQL o MariaDB y Docker Compose. Puedes configurar Google, el envío de correo y Cloudinary más adelante. Si ya tienes el proyecto instalado, ve a [volver a arrancar y apagar](#volver-a-arrancar-y-apagar).

## Cómo se juega

El juego consta de **diez preguntas** de dificultad creciente. Cada acierto aumenta el premio hasta 1.000.000 €. Puedes retirarte y conservar el importe alcanzado. Un fallo sin segunda oportunidad termina la partida. Cada comodín se usa una vez por partida.

- El **50:50** elimina dos respuestas incorrectas.
- El **público** muestra porcentajes de voto simulados según la dificultad.
- La **segunda oportunidad** permite reintentar una respuesta.
- La **llamada** abre un chat privado de 30 segundos con otro jugador conectado.

### Rondas y premios

| Rondas | Dificultad | Premio tras cada acierto |
|---|---|---|
| 1 y 2 | 1 | 100 € · 200 € |
| 3 a 5 | 2 | 500 € · 1.000 € · 2.500 € |
| 6 a 8 | 3 | 5.000 € · 10.000 € · 50.000 € |
| 9 y 10 | 4 | 100.000 € · 1.000.000 € |

Cada jugador puede tener una partida activa. El servidor selecciona las preguntas al azar sin repetirlas dentro de la misma partida. Al recuperar una partida, el jugador vuelve a la pregunta pendiente.

## Tecnologías

| Componente | Tecnología | Uso |
|---|---|---|
| Backend | Node.js y Express | API y lógica de juego |
| Base de datos relacional | MySQL/MariaDB | Usuarios, URL de las fotos, preguntas, partidas y respuestas |
| Base de datos NoSQL | MongoDB | Chat, resultados, ranking y estadísticas |
| Caché | Redis | Solo el ranking, durante 60 segundos |
| Tiempo real | Socket.IO | Chat privado del comodín de llamada |
| Frontend | React y Vite | Cliente web |

### Cómo se guardan los datos

El cliente React envía las jugadas a la API. El servidor valida la sesión, el rol y la propiedad de la partida antes de procesar la respuesta. MySQL conserva el progreso para poder reanudar el juego.

Al terminar la partida, el servidor guarda en MongoDB un resumen con el premio, el estado, los aciertos y las preguntas falladas. El ranking suma los premios por ID de jugador y ordena el total de mayor a menor. En caso de empate, ordena por nombre y después por ID. Las estadísticas personales y los premios acumulados se consultan directamente en MongoDB.

### Estructura del repositorio

| Carpeta | Contenido |
|---|---|
| [app](app/) | Arranque de Express, conexiones y Socket.IO |
| [routes](routes/) y [middlewares](middlewares/) | Rutas, validaciones, autenticación y permisos |
| [controllers](controllers/) | Gestión de las peticiones HTTP y los eventos del chat |
| [services](services/) | Reglas de juego, comodines, llamadas y ranking |
| [database](database/) y [models](models/) | Consultas SQL, conexiones y modelos de datos |
| [migrations](migrations/), [seeders](seeders/) y [factories](factories/) | Esquema SQL y carga inicial de datos |
| [helpers](helpers/) | Firma de tokens, contraseñas, Google y correo |
| [cliente/src](cliente/src/) | Pantallas, componentes y comunicación con la API |

## Instalación local

Clona el repositorio desde **Code → HTTPS** o descarga y descomprime el ZIP de GitHub. Si usas Git, ejecuta estos comandos.

```bash
git clone https://github.com/mgarridol16/ApiAtrapaUnMillonNodeJS-Express.git apiAtrapaMillon
cd apiAtrapaMillon
```

### 1. Preparar el equipo

Necesitas Node.js 24 o 26 con npm, MySQL o MariaDB y Docker con Docker Compose. Si ya tienes MySQL en XAMPP, puedes usarlo. Docker se encarga de MongoDB y Redis.

| Sistema | Terminal | Cómo iniciar los servicios |
|---|---|---|
| Windows | PowerShell o Símbolo del sistema (CMD) | Abre Docker Desktop. Si usas XAMPP, abre su panel y pulsa **Start** junto a MySQL. |
| macOS | Terminal | Abre Docker Desktop. Si usas XAMPP, abre el administrador de XAMPP e inicia **MySQL Database**. Si instalaste MySQL con Homebrew, ejecuta `brew services start mysql`. |
| Linux | Terminal | Si usas Ubuntu o Debian con systemd, ejecuta `sudo systemctl start docker` y `sudo systemctl start mysql`. Si instalaste MariaDB, sustituye el segundo comando por `sudo systemctl start mariadb`. |

Si instalaste MySQL por separado en Windows, pulsa **Win + R**, escribe `services.msc` y comprueba que el servicio de MySQL está iniciado. Usa un solo servidor de MySQL por puerto.

Comprueba las herramientas desde la terminal de tu sistema.

```text
node --version
npm --version
docker compose version
docker info
```

Si PowerShell bloquea `npm.ps1`, usa `npm.cmd` en lugar de `npm` en todos los comandos de esta guía o abre CMD.

### 2. Instalar dependencias y crear los archivos de configuración

Abre la carpeta del proyecto en VS Code y selecciona **Terminal → Nueva terminal**. Debes estar en la raíz, donde están `package.json`, `docker-compose.yml` y la carpeta `cliente`. Si ya estás en esa carpeta, omite la primera línea del bloque. En otro caso, cambia la ruta de ejemplo por la tuya.

Ejecuta **solo el bloque de tu sistema**. El primer `npm i` instala las dependencias del servidor. Con `cd cliente` entras en la carpeta del juego para instalar las suyas y con `cd ..` vuelves a la raíz. Los comandos conservan los archivos `.env` que ya tengas.

#### Windows con PowerShell

```powershell
Set-Location "C:\Proyectos\apiAtrapaMillon"
npm i
cd cliente
npm i
cd ..
if (-not (Test-Path .env)) {
    Copy-Item .env.example .env
}
if (-not (Test-Path .\cliente\.env)) {
    Copy-Item .\cliente\.env.example .\cliente\.env
}
```

#### Windows con CMD

```bat
cd /d "C:\Proyectos\apiAtrapaMillon"
npm i
cd cliente
npm i
cd ..
if not exist .env copy .env.example .env
if not exist cliente\.env copy cliente\.env.example cliente\.env
```

#### macOS y Linux con Terminal

```bash
cd "$HOME/Proyectos/apiAtrapaMillon"
npm i
cd cliente
npm i
cd ..
cp -n .env.example .env
cp -n cliente/.env.example cliente/.env
```

#### Configuración común

Desde aquí los pasos son iguales en los tres sistemas. Abre `.env` y `cliente/.env` en VS Code. En Windows comprueba que los nombres no terminen en `.txt`. En macOS puedes mostrar los archivos ocultos en Finder con **Cmd + Mayús + punto**.

**Para jugar con correo y contraseña**, rellena `DB_USER`, `DB_PASSWORD`, `SECRETORPRIVATEKEY` y `ADMIN_PASSWORD` en el `.env` de la raíz. Si usas los puertos de las plantillas, puedes dejar el resto como está. Consulta [cómo generar la clave de firma](#seguridad) antes de continuar.

Google, Gmail y Cloudinary son opcionales para la partida básica. Configúralos si quieres probar el acceso con Google, el envío de la contraseña inicial y el cambio de foto.

### 3. Crear la base de datos

Con MySQL o MariaDB en marcha, abre una consulta en MySQL Workbench o la pestaña **SQL** de phpMyAdmin. Si usas XAMPP con phpMyAdmin, inicia también Apache para abrir [phpMyAdmin](http://localhost/phpmyadmin/).

También puedes entrar desde la terminal de cualquier sistema con `mysql -u root -p` si tienes el comando disponible. Sustituye `root` por tu usuario e introduce la contraseña cuando te la pida.

Ejecuta la siguiente sentencia dentro del cliente SQL. El nombre debe coincidir con `DB_DEV`.

```sql
CREATE DATABASE IF NOT EXISTS AtrapaMillon_dev CHARACTER SET utf8mb4;
```

### 4. Iniciar el servidor

Si abriste MySQL en la terminal, sal con `exit`. Desde la raíz, levanta MongoDB y Redis con Docker en la primera terminal.

```bash
docker compose up -d
docker compose ps
```

Cuando `mongo` y `redis` estén en marcha, ejecuta en esa misma terminal los comandos de la API. Déjala abierta mientras juegas.

```text
npm run migrate
npm run seed
npm start
```

La instalación parte de una base vacía. Las cinco migraciones crean las tablas `roles`, `preguntas`, `usuarios`, `partidas` y `partida_preguntas`. Las columnas de la foto y los comodines se incluyen desde el principio. Umzug solo ejecuta los archivos pendientes.

En la terminal de la API comprueba que aparecen `Conectado a MongoDB`, `Conectado a Redis` y `Servidor escuchando en el puerto 9090`. Mantén MongoDB activo al terminar las partidas para que se guarden los resultados.

En una instalación nueva, `npm run seed` crea dos roles, diez jugadores de ejemplo, 255 preguntas y un administrador. Para jugar, crea tu propia cuenta desde el cliente.

### 5. Abrir el juego

Abre una segunda terminal en la misma carpeta del proyecto. Si hace falta, repite únicamente el primer comando de tu bloque del paso 2 para volver a la raíz. Después inicia el cliente.

```bash
cd cliente
npm run dev
```

Abre [el juego](http://localhost:5173). La API escucha en `http://localhost:9090/api`. Para comprobar el acceso de administrador usa `admin@atrapamillon.test` y la contraseña elegida en `ADMIN_PASSWORD`.

### Volver a arrancar y apagar

Con MySQL activo, ejecuta `docker compose up -d` y `npm start` en la primera terminal. En la segunda, entra en `cliente` con `cd cliente` y ejecuta `npm run dev`. Durante el desarrollo puedes sustituir `npm start` por `npm run dev` para reiniciar la API al guardar cambios.

Para parar el cliente y la API pulsa `Ctrl+C` en cada terminal. Ejecuta `docker compose stop` para detener MongoDB y Redis conservando sus datos.

## Configuración de la API

Edita el archivo `.env` de la raíz que has creado a partir de [la plantilla del servidor](.env.example). Reinicia Node al cambiarla. Guarda las claves privadas fuera de Git y del cliente.

### Configuración mínima para desarrollo

Edita estas líneas en la plantilla copiada y conserva el resto de las variables. Sustituye los valores entre signos `< >` por los tuyos. Si tu usuario local de MySQL tiene la contraseña vacía, deja `DB_PASSWORD=`.

```dotenv
NODE_ENV=development
DB_HOST=localhost
DB_PORT=3306
DB_DEV=AtrapaMillon_dev
DB_USER=<usuario de MySQL>
DB_PASSWORD=<contraseña de MySQL>
SECRETORPRIVATEKEY=<clave generada con Node.js>
ADMIN_PASSWORD=<contraseña del administrador>
```

### Base de datos

- En `DB_USER` y `DB_PASSWORD` escribe el usuario y la contraseña de MySQL con permisos sobre la base del proyecto.
- Usa `DB_HOST=localhost`, `DB_URL=localhost` y `DB_PORT=3306` si MySQL está en tu equipo con el puerto habitual. Conserva los valores de `DB_DIALECT` y `DB_MAXCONNECTIONS` de la plantilla.
- `DB_DEV`, `DB_TEST` y `DB_PROD` son nombres de bases de datos. Con `NODE_ENV=development` se usa `DB_DEV=AtrapaMillon_dev`. Para pruebas usa `test` y para producción `production`. Crea la base del entorno elegido antes de migrar.

Si usas el entorno de pruebas, asigna también una base distinta en `MONGO_URI`. Cambiar `NODE_ENV` selecciona la base SQL y la clave del ranking en Redis, pero MongoDB siempre usa la dirección indicada en `MONGO_URI`.

### Seguridad

- Elige una contraseña propia para `ADMIN_PASSWORD` antes de ejecutar el seeder. El administrador es `admin@atrapamillon.test`. Cambiar esta variable después del alta no actualiza la contraseña guardada.
- Genera una clave para firmar los tokens JWT con este comando de Node.js. Copia el resultado en `SECRETORPRIVATEKEY` del servidor.

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Servicios

| Variable | Valor local |
|---|---|
| `PORT` | `9090` |
| `WEBSOCKETPORT` | Vacío para compartir el puerto con la API |
| `MONGO_URI` | `mongodb://127.0.0.1:27018/atrapaMillon` |
| `REDIS_HOST` | `127.0.0.1` |
| `REDIS_PORT` | `6380` |

Redis guarda el ranking durante un máximo de 60 segundos. Al cerrar una partida, el servidor borra esa copia para que la siguiente consulta calcule el ranking actualizado con MongoDB.

## Configuración del cliente

En [cliente/.env.example](cliente/.env.example) tienes los valores para `cliente/.env`. Pon `VITE_API=http://localhost:9090` sin añadir `/api`. Para el chat usa `VITE_SOCKET=http://localhost:9090` o el puerto separado que hayas elegido. Reinicia Vite tras editar el archivo. Las variables `VITE_` son públicas.

## Cómo conseguir las claves

### Google

1. Crea un proyecto en [Google Cloud](https://console.cloud.google.com/) y configura la pantalla de consentimiento en Google Auth Platform. Si está en pruebas, añade las cuentas que usarás.
2. En Clientes, crea un ID de cliente OAuth de tipo aplicación web. Añade `http://localhost` y `http://localhost:5173` como orígenes autorizados de JavaScript. Consulta la [guía de Google](https://developers.google.com/identity/gsi/web/guides/get-google-api-clientid).
3. Copia el mismo ID público en `GOOGLE_CLIENT_ID` del servidor y `VITE_GOOGLE_CLIENT_ID` del cliente.

### Gmail y Nodemailer

Activa la verificación en dos pasos de la cuenta remitente y genera una [contraseña de aplicación](https://myaccount.google.com/apppasswords). Si la opción no aparece, revisa los [requisitos de Google](https://support.google.com/accounts/answer/185833?hl=es).

En el servidor usa `MAIL_HOST=smtp.gmail.com`, `MAIL_PORT=587`, tu dirección en `MAIL_USERNAME` y la contraseña de aplicación en `MAIL_PASSWORD`. Cuando alguien crea su cuenta con Google, recibe por correo una contraseña para poder entrar también con correo y contraseña. Si el envío falla, se cancela el alta nueva con Google.

### Cloudinary

Crea una cuenta en [Cloudinary](https://cloudinary.com/) y abre **Settings → API Keys**. Crea una clave si lo necesitas y copia los tres datos en el `.env` de la raíz. Consulta la [guía de credenciales](https://cloudinary.com/documentation/developer_onboarding_faq_find_credentials).

| Dato de Cloudinary | Variable del servidor |
|---|---|
| Cloud name | `CLOUDINARY_CLOUD_NAME` |
| API key | `CLOUDINARY_API_KEY` |
| API secret | `CLOUDINARY_API_SECRET` |

## Pruebas manuales

Usa dos cuentas de jugador y la cuenta de administrador. Abre una ventana privada para que cada jugador tenga su propia sesión.

1. **Administrador.** Entra con la cuenta del administrador. Crea una pregunta con enunciado, categoría, dificultad del 1 al 4 y cuatro opciones distintas. Marca la respuesta correcta y guarda la pregunta.
2. **Jugador.** Cierra sesión, crea una cuenta de jugador y pulsa **Comenzar partida**. Anota el número de partida que aparece junto a la ronda. Puedes recuperarla desde el inicio con ese ID.
3. **Comodines.** Prueba el público y el 50:50 antes de responder. Activa la segunda oportunidad y falla una vez para comprobar que puedes volver a responder. Cada comodín se consume una sola vez.
4. **Llamada.** En otra ventana privada inicia sesión con un segundo jugador. Cuando ambos estén en línea, elige al segundo jugador desde el comodín de llamada. Envía un mensaje desde cada ventana y comprueba que el chat se cierra a los 30 segundos. La conversación queda en MongoDB.
5. **Resultados.** Acierta una pregunta, comprueba el premio y retírate. Abre **Resultados** para ver el ranking, los premios acumulados y tus estadísticas. Para probar las preguntas falladas, juega otra partida y falla sin segunda oportunidad.
6. **Foto de perfil.** Pulsa la cámara sobre la inicial o la foto. Elige un JPG, PNG o GIF. Cierra sesión y vuelve a entrar para comprobar que la foto se conserva.

### Verificar la instalación y la caché

En una base recién inicializada, antes de registrar usuarios o añadir preguntas, ejecuta estas consultas en MySQL. Deben devolver 11 usuarios y 255 preguntas.

```sql
SELECT COUNT(*) AS usuarios FROM usuarios;
SELECT COUNT(*) AS preguntas FROM preguntas;
```

Para comprobar la caché, abre el ranking y ejecuta este comando desde la raíz del proyecto durante el minuto siguiente.

```bash
docker compose exec redis redis-cli TTL ranking:development
```

Un valor entre 0 y 60 indica cuántos segundos quedan. El valor `-2` indica que la clave ya no existe. Al cerrar una partida se elimina la copia anterior y la siguiente consulta vuelve a crearla. Si cambiaste `NODE_ENV`, sustituye `development` por el entorno elegido.

## Rutas de la API

La base local es `http://localhost:9090/api`. Las rutas protegidas reciben el JWT en la cabecera `x-token`. El token dura cuatro horas. El cliente lo envía automáticamente.

| Método | Ruta desde `/api` | Acceso y datos |
|---|---|---|
| POST | `/auth/register` | Registro con `nombre`, `mail` y `clave` |
| POST | `/auth/login` | Acceso con `mail` y `clave` |
| POST | `/auth/google` | Credencial de Google en `id_token` |
| POST | `/usuarios/admin/crearPregunta` | Administrador |
| POST | `/uploads` | Usuario autenticado. Imagen en el campo `archivo` de `multipart/form-data` |
| POST | `/mail` | Administrador. Correo de prueba con `destinatario` opcional |

### Partidas y consultas del jugador

Todas las rutas de esta tabla empiezan por `/api/usuarios/user`. **Para comenzar se usa el ID del usuario**. En las siguientes operaciones se usa el `partidaId` que devuelve el servidor.

| Método | Ruta | Función |
|---|---|---|
| GET | `/comenzarPartida/:id` | Crea la partida y devuelve la primera pregunta |
| GET | `/obtenerPreguntaAleatoria/:id` | Devuelve la pregunta pendiente o elige la siguiente |
| POST | `/enviarRespuesta/:id` | Recibe `respuesta` y, opcionalmente, `preguntaId` |
| GET | `/consultarPuntuacion/:id` | Consulta la ronda, los aciertos, el premio y el estado |
| POST | `/utilizarComodin/:id` | Recibe `tipo` y, para la llamada, `destinatarioId` |
| PUT | `/finalizarPartida/:id` | Termina la partida voluntariamente |
| GET | `/ranking` | Ordena a los jugadores por premio total |
| GET | `/premiosAcumulados` | Suma los premios de todos los jugadores |
| GET | `/misEstadisticas` | Resume las partidas del jugador |
| GET | `/preguntasFalladas` | Muestra las preguntas falladas y su solución |
| GET | `/porcentajeAciertos` | Calcula el porcentaje de aciertos |

Los valores de `tipo` son `50_50`, `PUBLICO`, `SEGUNDA_OPORTUNIDAD` y `LLAMADA`. Para la llamada, los dos jugadores deben estar conectados a Socket.IO.

### Ejemplo de una partida por HTTP

Los siguientes ejemplos usan el formato de peticiones HTTP. Sustituye los identificadores, las credenciales y el token por los de tu sesión.

**1. Iniciar sesión** con una cuenta de jugador registrada.

```http
POST /api/auth/login HTTP/1.1
Host: localhost:9090
Content-Type: application/json

{
  "mail": "jugador@example.com",
  "clave": "<contraseña del jugador>"
}
```

**2. Comenzar la partida** con el valor de `usuario.id` del paso anterior. En este ejemplo el jugador tiene el ID `12`. Copia el campo `token` directamente en la cabecera `x-token`, sin el prefijo `Bearer`.

```http
GET /api/usuarios/user/comenzarPartida/12 HTTP/1.1
Host: localhost:9090
x-token: <token>
```

**3. Responder** con el texto exacto de una de las opciones de `preguntaActual.posibles_respuestas`. En este ejemplo la API ha devuelto `partidaId` igual a `42` y `preguntaActual.id` igual a `7`.

```http
POST /api/usuarios/user/enviarRespuesta/42 HTTP/1.1
Host: localhost:9090
Content-Type: application/json
x-token: <token>

{
  "preguntaId": 7,
  "respuesta": "<texto de la opción elegida>"
}
```

Si recibes `segundaOportunidadActivada: true`, vuelve a responder la misma pregunta. Si la partida sigue activa tras acertar, solicita `GET /api/usuarios/user/obtenerPreguntaAleatoria/42`. Para retirarte usa `PUT /api/usuarios/user/finalizarPartida/42` con el mismo token.

### Crear una pregunta como administrador

Envía este cuerpo JSON a `POST /api/usuarios/admin/crearPregunta` con el token del administrador. La respuesta correcta debe coincidir con una de las cuatro opciones.

```json
{
  "enunciado": "¿Qué protocolo se utiliza para enviar correo electrónico?",
  "categoria": "Redes",
  "dificultad": 2,
  "posiblesRespuestas": ["SMTP", "FTP", "SSH", "DNS"],
  "respuestaCorrecta": "SMTP"
}
```

## Chat en tiempo real

El cliente se conecta a `VITE_SOCKET` mediante Socket.IO y envía el JWT en `auth.token`. El servidor acepta a jugadores autenticados. Para iniciar la llamada, el cliente solicita el comodín por HTTP con `{"tipo":"LLAMADA","destinatarioId":15}`, sustituyendo `15` por el ID de otro jugador conectado.

| Evento | Dirección | Contenido |
|---|---|---|
| `solicitar-clientes` | Cliente → servidor | Devuelve los ID de los demás jugadores conectados |
| `llamada` | Servidor → participantes | Identifica la partida, los participantes y la hora de cierre |
| `mensaje-privado` | Cliente → servidor | Recibe `partidaId` y `texto` de hasta 500 caracteres |
| `recibir-mensaje` | Servidor → participantes | Entrega el mensaje guardado con su autor y fecha |
| `finLlamada` | Servidor → participantes | Cierra el chat al agotarse el tiempo o terminar la partida |

## Problemas frecuentes

| Síntoma | Qué revisar |
|---|---|
| Vite abre otro puerto | Usa la URL que muestra la terminal y actualiza el origen autorizado en Google. |
| La API devuelve 401 | Vuelve a iniciar sesión y comprueba la cabecera `x-token`. |
| La API devuelve 403 | Comprueba el rol de la cuenta. El administrador gestiona preguntas y el jugador participa en las partidas. |
| MySQL rechaza la conexión | Comprueba que está activo, que existe la base elegida y que el usuario tiene permisos. |
| La API devuelve 404 en `/` | Abre el cliente en el puerto 5173. La raíz de la API no sirve la página del juego. |
| Ya hay una partida activa | Recupera la partida por ID y termínala antes de iniciar otra. |
| No aparecen resultados | Comprueba MongoDB con `docker compose ps`. Si estaba apagado al cerrar la partida, el resultado no se importa automáticamente. |
| Redis no está disponible | El ranking se consulta en MongoDB. Arranca Redis y reinicia la API para recuperar la caché. |
| Google rechaza el acceso | Revisa que el ID sea el mismo en ambos archivos y que el origen autorizado incluya el puerto real de Vite. |
| La foto no se guarda | Comprueba las tres claves del servidor, ejecuta las migraciones pendientes y revisa el formato de la imagen. |

## Despliegue en un servidor

El [archivo de Docker Compose](docker-compose.yml) levanta MongoDB y Redis en el equipo local. La API, el cliente y MySQL se despliegan por separado. Para la llamada, mantén una sola instancia de la API porque las llamadas activas se gestionan en memoria.

> **Antes de publicar**
>
> Sube al repositorio las dos plantillas `.env.example` y conserva los archivos `.env` fuera de Git. Las variables del cliente quedan visibles en el navegador. Configura los secretos únicamente en el servidor.

1. Configura las variables del servidor con `NODE_ENV=production`, una base `DB_PROD` propia y las direcciones accesibles de MySQL, MongoDB y Redis. Usa credenciales y bases independientes de desarrollo.
2. Ejecuta `npm i` y después `npm run migrate`. Si el alojamiento omite las dependencias de desarrollo, usa `npm i --include=dev` para instalar también Umzug antes de migrar. En una base nueva ejecuta estos tres comandos para cargar los roles, las preguntas y el administrador sin crear jugadores de prueba.

   ```bash
   npm run seed -- --name 01-roles-seeder.js
   npm run seed -- --name 03-preguntas-seeder.js
   npm run seed -- --name 04-admin-seeder.js
   ```

3. Ejecuta `npm start` en el alojamiento Node. Configura HTTPS y permite las conexiones WebSocket en `/socket.io/` si usas un proxy.
4. Ajusta `VITE_API` y `VITE_SOCKET` a las URLs públicas HTTPS antes de compilar. Añade el origen público del cliente a Google. Desde la raíz, ejecuta `cd cliente`, `npm i` y `npm run build` en ese orden. Publica el contenido de `cliente/dist` en el alojamiento web.
