# Árbol de regalos: conectar Firebase

La página `arbol.html` guarda los árboles y los regalos en Firebase (Firestore).
El plan gratuito alcanza de sobra. Si `js/arbol-config.js` se queda vacío, la página corre en modo de prueba.

1. Entra a https://console.firebase.google.com y crea un proyecto (sin Google Analytics).
2. **Authentication > Comenzar > Método de acceso > Anónimo**: actívalo.
3. **Firestore Database > Crear base de datos**, ubicación `nam5`, modo de producción.
4. En **Firestore Database > Reglas**, borra todo, pega el contenido de `firestore.rules` y toca **Publicar**.
5. **Configuración del proyecto > Tus apps > `</>`**: registra una app web y copia `apiKey` y `projectId` en `js/arbol-config.js`.

Esos dos valores son públicos; lo que protege los mensajes son las reglas del paso 4:
- Cualquiera con el link ve el árbol y deja regalos (máx. 600 caracteres), solo antes del 25 de diciembre.
- Solo la dueña lee los regalos, y a partir del 25 (hora de Ciudad de México).
- La dueña puede borrar un regalo.

La "llave secreta" es la sesión anónima de la dueña. Sirve para abrir los regalos desde otro celular.
