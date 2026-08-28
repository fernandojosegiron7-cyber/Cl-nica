# Clínica Admin

Sistema web administrativo para clínica o consultorio.

## Incluye
- Dashboard con resumen de citas, pacientes, ingresos y servicios.
- Gestión de citas.
- Gestión administrativa de pacientes.
- Catálogo de servicios y precios.
- Registro de cobros.
- Recibo imprimible.
- Configuración de nombre, teléfono, correo, dirección, moneda, color y logo.
- Exportación/importación de respaldo JSON.
- Diseño responsive para PC, tablet y móvil.
- PWA básica.

## Cómo usar
1. Abre `index.html` para probarlo localmente.
2. Para Vercel, sube todos los archivos del proyecto a un repositorio de GitHub o arrástralos al proyecto.
3. Framework Preset: `Other`.
4. No requiere comando de build.
5. Output Directory: dejar vacío.

## Importante para producción
Esta versión usa `localStorage`, por lo que los datos se guardan solo en el navegador actual.
Para usarlo con varios empleados/dispositivos, se recomienda conectar el sistema a Supabase u otra base de datos con autenticación, permisos por usuario y respaldo centralizado.
