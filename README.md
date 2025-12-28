# Frontend - Sistema de Gestión de Inventario

Aplicación web desarrollada con React + TypeScript + Vite para demostrar la implementación de la Tríada CIA (Confidencialidad, Integridad, Disponibilidad).

## 🚀 Tecnologías

- **React 18** con TypeScript
- **Vite** - Build tool
- **TailwindCSS** - Estilos
- **React Router** - Navegación
- **Zustand** - Estado global
- **Axios** - Peticiones HTTP

## ⚙️ Instalación

```bash
npm install
```

## 🏃 Ejecución

```bash
# Desarrollo
npm run dev

# Build para producción
npm run build

# Preview de producción
npm run preview
```

## 🔐 Demostración de Seguridad (Tríada CIA)

### ✅ Confidencialidad
- **JWT Authentication**: Tokens almacenados en localStorage
- **MFA (Multi-Factor)**: Soporte para TOTP
- **RBAC**: Control de acceso basado en roles
- **Rutas Protegidas**: Middleware de autenticación
- **Interceptores**: Token en todas las peticiones

### ✅ Integridad
- **Validación de Formularios**: En login y futuros CRUDs
- **Manejo de Errores**: Respuestas claras del backend
- **Type Safety**: TypeScript en todo el código
- **Estado Consistente**: Zustand para gestión global

### ✅ Disponibilidad
- **Manejo de Errores 401/403**: Redirección automática
- **Loading States**: Feedback visual al usuario
- **Logout Seguro**: Revocación de tokens
- **Auto-logout**: En caso de token expirado

## 📱 Estructura de Pantallas

### `/login`
- Login con usuario/contraseña
- Soporte MFA (código de 6 dígitos)
- Manejo de errores
- Información de la Tríada CIA

### `/dashboard`
- Vista principal post-login
- Tarjetas de módulos según permisos
- Información del usuario y rol
- Resumen de seguridad implementada

### `/[modulo]`
- Vista individual de cada módulo
- Solo accesible con permisos
- Mensaje de "Sin permisos" si no cumple
- Información de características de seguridad

## 👥 Usuarios de Prueba

Según los roles de la base de datos:

- **super_admin**: Acceso total a todos los módulos
- **encargado_tienda**: Gestión de tienda y ventas
- **encargado_almacen**: Gestión de almacén y compras
- **vendedor**: Solo ventas y consulta
- **auditor**: Solo lectura de todo

## 🎯 Módulos Implementados

1. Productos
2. Categorías
3. Inventario Tienda
4. Inventario Almacén
5. Ventas
6. Compras
7. Transferencias
8. Movimientos
9. Clientes
10. Proveedores
11. Empleados
12. Tiendas
13. Almacenes
14. Usuarios
15. Roles

## 🔗 API Backend

Asegúrate de que el backend esté corriendo en: `http://localhost:3000/api/v1`

## 📝 Notas

- Este frontend es una **demostración** de seguridad
- Los módulos muestran solo títulos (sin CRUD completo)
- El foco está en autenticación, autorización y RBAC
- Ideal para presentaciones académicas de seguridad

---

**Estado**: ✅ Funcional para demostración
**Tiempo de desarrollo**: ~2 horas
