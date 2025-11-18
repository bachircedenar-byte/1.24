# 🚀 INSTRUCCIONES PARA EJECUTAR LA APP EN TU COMPUTADORA

## ❌ ¿POR QUÉ NO FUNCIONA localhost:8017?

El problema es que **localhost:8017 está corriendo en mi entorno sandbox**, no en tu computadora. Por eso nunca puedes acceder desde tu navegador.

## ✅ SOLUCIÓN: EJECUTAR EN TU COMPUTADORA

### 📁 PASO 1: DESCARGAR LOS ARCHIVOS

Descarga todos los archivos de la carpeta `pwa_app_package` a una carpeta en tu computadora, por ejemplo:
```
C:\Users\TuNombre\Documents\PWA_App\
```

### 🖥️ PASO 2: INSTALAR PYTHON (si no lo tienes)

1. Ve a https://www.python.org/downloads/
2. Descarga Python 3.x
3. Durante la instalación, **marca "Add Python to PATH"**

### 🔧 PASO 3: EJECUTAR EL SERVIDOR LOCAL

**Opción A - Con Python (Windows):**
1. Abre la carpeta donde descargaste los archivos
2. **Haz clic derecho** → "Abrir en Terminal" (o "Abrir PowerShell")
3. Ejecuta:
   ```cmd
   python -m http.server 8080
   ```
4. Si no funciona, prueba:
   ```cmd
   python3 -m http.server 8080
   ```

**Opción B - Con Node.js:**
1. Instala Node.js desde https://nodejs.org
2. Abre terminal en la carpeta de archivos
3. Ejecuta:
   ```cmd
   npx http-server -p 8080
   ```

### 🌐 PASO 4: ACCEDER A LA APP

1. Abre tu navegador web
2. Ve a: **http://localhost:8080**
3. ¡Ya debería funcionar la aplicación!

## 🛠️ COMANDOS ALTERNATIVOS

Si tienes problemas, prueba estos comandos en la carpeta de archivos:

**Windows (PowerShell):**
```powershell
python -m http.server 8080
```

**Windows (CMD):**
```cmd
python -m http.server 8080
```

**Mac/Linux:**
```bash
python3 -m http.server 8080
```

## 📋 VERIFICACIÓN

Si todo funciona, deberías ver:
- La aplicación carga en http://localhost:8080
- Las pestañas "Nueva Orden", "Historial", etc.
- Puedes crear órdenes, ver historial, generar PDFs

## 🆘 SI AÚN NO FUNCIONA

1. **Verifica que todos los archivos estén en la carpeta**:
   - index.html
   - app.js
   - styles.css
   - manifest.json
   - sw.js
   - icons/

2. **Prueba diferente puerto**:
   ```cmd
   python -m http.server 3000
   ```
   Y luego ve a: http://localhost:3000

3. **Verifica la instalación de Python**:
   ```cmd
   python --version
   ```

## 📞 RESULTADO ESPERADO

Una vez que funcione, podrás:
✅ Crear nuevas órdenes de trabajo
✅ Ver el historial de órdenes guardadas
✅ Generar PDFs con materiales en formato de 2 líneas
✅ Usar todos los botones del historial (Ver, PDF, Datos, Editar)
✅ Ver fotos más grandes en los PDFs

**¡La aplicación estará 100% funcional en tu computadora!** 🎯