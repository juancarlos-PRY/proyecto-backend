# Proyecto: Backend de reservas.

API REST construida con Node.js, Express y MongoDB Atlas para gestionar usuarios y reservas de un restaurante. Incluye autenticación con JWT, roles de usuario y administrador, subida de imagenes con cloudinary y una semilla de datos.

## Tecnologia

- Node.js y Express.
- MongoDB Atlas y mongoose.
- Autenticacion: generacion y verificacion de tokens JWT con (jsonwebtoken) y almacenamiento seguro de contraseñas mediante hash con bycript.
- Multer y Cloudinary para subida de imágenes.
- Dotenv para las variables de entorno.
- Nodemon lo utilizo durante el desarollo para que reinicie automaticamente el servidor cada vez   que guardo cambios.

## Modelos

### User 

- `name`: nombre del usuario.
- `email`: correro único.
- `password`: contraseña cifrada con bcrypt.
- `role`: `"user"` o `"admin"`. Al registarse,, el servidor fuerza simepre al rol `"user"`.
- `image`: URL de la imagen subida a cloudinary.
- `imagePublicId`: indentificador de la imagen en Cloudinary, necesario para borrarla.
- `reservas`: array de referncias a reservas. Se añade con `$addToSet` para evitar duplicados y se elimina con `$pull` al borrar una reserva.

### Reserva

- `fecha`: fecha de la reserva.
- `hora`: hora de la reserva.
- `personas`: número de personas, mínimo 1.
- `zona`: `"interior"`, `"terraza"` o `"barra"`.
- `estado`: `"pendiente"`, `"confirmada"` o `"cancelada"`.
- `usuario`: referencia al usuario que hizo la reserva.

## Instalacion y arranque

```bash
npm install
npm run dev
```

El servidor arranca en `http://localhost:3000.`

Para producción:

```bash
npm start
```

## Variable de entorno

Crear un archivo .env en la raiz del proyecto con:

```text
DB_URL=...
JWT_SECRET=...
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_APY_SECRET=...
```

## Semilla

```bash
npm run seed
```

La semilla crea un usuario de ekemplo y tres reservas relacionador con él. Se puede ejecutar varias veces sin duplicar datos, porque primero elimina el usuario semilla anterior y sus reservas.

## Autenticación y roles

El registro y el login son públicos.El resto de rutas requieren token JWT en la cabezera:

```text
Authorization: Bearer TOKEN
```

- El middleware `auth` comprueba el token y guarda el usuario en `req.user`.
- El middleware `isAdmin` comprueba que el usuario tenga rol `"admin"`.
- El primer administrador se crea modificando el campo `role` directamente en MongoDB Atlas.
- Solo un administrador puede  cambiar  el rol de otro usuario.
- Un usuario normal no puede cambiarse su rol a si mismo ni ningun otro.
- Un usuario puede eliminar su propia cuenta y un adminitrador puede eliminar cualquier cuenta. Al eliminar una cuenta tambien se eliminara sus reservas y sus imagenen en Cloudinary.

## Endpoints

### Usuarios

| Métodos | Rutas | Permisos | Descripcion |
| --- | --- | --- | --- | 
| POST | `/api/users/register` | Público | registro usuario con imagen en `form-data` |
| POST | `/api/users/login` | Público | Iniciar sesión y obtener el token JWT |
| GET | `/api/users` | Admin | Listar todos los usuarios |
| GET | `/api/users/:id` | Propio usuario o admin | Ver un usuario !
| PATCH | `/api/users/:id` | Propio usuario o admin | Actualizar nombre, email, o contraseña |
| PATCH | `/api/users/:id/role` | Admin | Cambio de rol de un usuario |
| DELETE | `/api/users/:id` | Propio usuario o admin | Eliminar cuenta, reserva y imagen |

El registro se envia en `form-data` con los campos `name`, `email`, `password`, y `image` como archivo.

### Reserva 

| Método | Rutas | Permisos | Descripcion |
| --- | --- | --- | --- |
| POST | `/api/reservas` | Usuario identificado | Crear una reserva | 
| GET | `/api/reservas` | Usuario identificado | Lista reservas: el admin ve todas y el usuario normal solo las suyas |
| GET | `/api/reservas/:id` | Dueño o admin | Ver una reserva |
| PATCH | `/api/reservas/:id` | Dueño o admin | Actualizar una reserva |
| PATCH | `/api/reservas/:id/cancelar` | Dueño o admin | Cancelar  una reserva sin borrarla | 
| DELETE | `/api/reserva/:id` | Dueño o admin | Eliminar una reserva | 

Ejemplo de creación de reserva:

```json
{
"fecha": "2026-12-28",
"hora": "21:00",
"personas": 2,
"zona": "terraza"
}
```

## Estructura del proyecto

```text
index.js
src/
  config/
    cloudinary.js
    connectDb.js
  controllers/
    reservaControllers.js
    userControllers.js
  middlewares/
    auth.js
    isAdmin.js
    upload.js
  models/
    reserva.js
    users.js
  routes/
    reservaRoutes.js
    userRoutes.js
  utils/
    seed.js
```


## Por qué hice este proyecto y qué aprendí:

- Elegí desarrollar este proyecto de reservas porque dediqué gran parte de mi vida a la hostelería, un sector que significa mucho para mí. Crear esta aplicación ha sido una experiencia muy especial: me llena de ilusión y motivación ver cuánto he avanzado y el gran cambio que estoy logrando con este máster 💓.

- Este proyecto me ha permitido aprender muchísimo y también lo he disfrutado. Aunque supuso un reto por la cantidad de requisitos, eso me motivó a completarlos. Durante el desarrollo aprendí a organizar mejor el código, a estructurar el proyecto y a gestionar las importaciones y exportaciones entre archivos. Además, probé los endpoints y las funcionalidades con Postman, lo que me ayudó a comprobar cada avance y a entender mejor cómo funciona la aplicación.

- Al principio, muchos conceptos me resultaban difíciles de entender, tanto por la cantidad de información como porque no estaba acostumbrado a trabajar con ellos. A medida que fui avanzando y el proyecto fue creciendo, empecé a conectar ideas y a comprender cosas que antes pasaba por alto. Me ha hecho mucha ilusión aprender y entender mejor cómo funcionan estos conceptos. 😳

- Aunque todavía hay algunos métodos que no comprendo del todo, sigo estudiando cada día para entenderlos mejor. ¡Me ha gustado mucho desarrollar este proyecto!


- ¡Un saludo, Santi! Me ha hecho mucha ilusión que hayas sido tú quien revisara mi proyecto. ¡Muchas gracias por tus comentarios y por ayudarme a seguir aprendiendo!