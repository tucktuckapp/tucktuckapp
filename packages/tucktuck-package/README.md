# TuckTuck App - Package

## @tucktuck/auth

Librería compartida para la autenticación y autorización de los microservicios de **TuckTuck**.

Su objetivo es centralizar toda la lógica relacionada con la generación y validación de JWT, autenticación de solicitudes HTTP y autorización basada en roles, evitando duplicar código entre los diferentes microservicios.

---

# Características

- Generación de JSON Web Tokens (JWT).
- Validación de JWT.
- Middleware de autenticación para Express.
- Middleware de autorización basado en roles.
- Código reutilizable entre todos los microservicios.
- Compatible con Node.js y CommonJS.

---

# Estructura

```
@tucktuck/auth

├── middleware
│   ├── authenticate.js
│   └── authorize.js
│
├── services
│   └── jwt.service.js
│
├── index.js
└── package.json
```

---

# Instalación

## Desde Git

Instalar directamente desde el repositorio Git.

```bash
npm install git+https://github.com/<empresa>/<repositorio>.git
```

También es posible instalar una rama específica.

```bash
npm install git+https://github.com/<empresa>/<repositorio>.git#develop
```

O una versión etiquetada.

```bash
npm install git+https://github.com/<empresa>/<repositorio>.git#v1.0.0
```

Una vez instalado aparecerá en el `package.json`.

```json
{
    "dependencies": {
        "@tucktuck/auth": "git+https://github.com/<empresa>/<repositorio>.git"
    }
}
```

---

# Variables de entorno

La librería utiliza la siguiente variable.

```text
JWT_SECRET=mi_clave_super_secreta
```

Todos los microservicios deben utilizar exactamente la misma clave para poder verificar los tokens generados por el servicio de autenticación.

---

# Uso

```javascript
const {
    authenticate,
    authorize,
    jwt
} = require("@tucktuck/auth");
```

---

# API

## jwt.generate(payload)

Genera un JWT firmado.

### Parámetros

| Nombre | Tipo | Descripción |
|---------|------|-------------|
| payload | Object | Información que contendrá el token |

### Ejemplo

```javascript
const token = jwt.generate({
    id: user.id,
    email: user.email,
    role: user.role
});
```

---

## jwt.verify(token)

Valida un JWT y devuelve la información almacenada.

### Parámetros

| Nombre | Tipo |
|---------|------|
| token | String |

### Retorna

```javascript
{
    id,
    email,
    role,
    iat,
    exp
}
```

### Ejemplo

```javascript
const user = jwt.verify(token);
```

---

# Middleware authenticate()

Valida que la solicitud HTTP contenga un JWT válido.

## Flujo

1. Lee la cabecera Authorization.
2. Comprueba que tenga el formato Bearer.
3. Verifica el JWT.
4. Agrega la información del usuario en `req.user`.
5. Continúa con el siguiente middleware.

Si el token no existe o es inválido devuelve:

```http
401 Unauthorized
```

### Uso

```javascript
router.get(
    "/users",
    authenticate,
    usersController
);
```

Después de ejecutarse:

```javascript
req.user
```

contendrá:

```javascript
{
    id: "123",
    email: "admin@empresa.com",
    role: "ADMIN"
}
```

---

# Middleware authorize()

Comprueba que el usuario tenga uno de los roles permitidos.

### Ejemplo

```javascript
router.delete(
    "/users/:id",
    authenticate,
    authorize("ADMIN"),
    deleteUser
);
```

También puede aceptar múltiples roles.

```javascript
authorize(
    "ADMIN",
    "SUPERVISOR",
    "MANAGER"
)
```

Si el usuario no posee alguno de esos roles responderá con:

```http
403 Forbidden
```

---

# Arquitectura

```
                 React

                   │

Authorization: Bearer <JWT>

                   │

             API Gateway

                   │

      ┌────────────┼────────────┐

      ▼            ▼            ▼

 User MS      Ticket MS    Order MS

      │            │            │

authenticate() authenticate() authenticate()

      │            │            │

 authorize()  authorize()  authorize()
```

Cada microservicio valida el JWT de forma independiente.

De esta manera ningún servicio depende de otro para garantizar la autenticación.

---

# Beneficios

- No se duplica código.
- Todos los microservicios implementan la misma política de seguridad.
- Un cambio en la autenticación se realiza en un único proyecto.
- Fácil mantenimiento.
- Fácil versionado.
- Reutilizable en nuevos microservicios.

---

# Actualización

Después de publicar una nueva versión de la librería basta con actualizar la dependencia.

```bash
npm update @tucktuck/auth
```

o, si se instala desde Git:

```bash
npm install git+https://github.com/<empresa>/<repositorio>.git
```

---

# Recomendaciones

- No almacenar información sensible dentro del JWT.
- Utilizar siempre HTTPS.
- Configurar un tiempo de expiración adecuado.
- Implementar Refresh Tokens si se requieren sesiones prolongadas.
- Utilizar variables de entorno para la clave secreta (`JWT_SECRET`).