/* =========================================================
   Árbol de regalos: cada quien crea su árbol, comparte el link
   y sus amigos le dejan regalos (mensajes) que solo la dueña
   puede abrir a partir del 25 de diciembre (hora de México).
   ========================================================= */
(function () {
    'use strict';

    const DIA = 86400000;
    const ZONA_UTC_OFFSET_H = 6;            // 00:00 en Ciudad de México = 06:00 UTC
    const MAX_VISIBLES = 18;
    const NOMBRE = 'Mariana';
    const ARBOL_FIJO = '79ys2u';          // el árbol de la historia, con sus regalos

    // Papeles de regalo: [papel, listón]
    const PAPELES = {
        a: { nombre: 'Rojo', papel: '#C8102E', liston: '#F2C76E' },
        b: { nombre: 'Verde', papel: '#2E6B3A', liston: '#F4F1E6' },
        c: { nombre: 'Dorado', papel: '#E0A93B', liston: '#9E1023' },
        d: { nombre: 'Azul', papel: '#2F5D8A', liston: '#F2C76E' },
        e: { nombre: 'Crema', papel: '#EFE6D2', liston: '#C8102E' },
        f: { nombre: 'Rosa', papel: '#E58FA8', liston: '#F4F1E6' }
    };

    const $ = (id) => document.getElementById(id);
    const params = new URLSearchParams(location.search);
    const cfg = window.ARBOL_FIREBASE || {};
    const DEMO = !(cfg.apiKey && cfg.projectId) || params.has('demo');

    /* ---------------- Fechas ---------------- */
    function proximo25(ahora) {
        const y = new Date(ahora).getUTCFullYear();
        let t = Date.UTC(y, 11, 25, ZONA_UTC_OFFSET_H);
        if (ahora >= t + DIA) t = Date.UTC(y + 1, 11, 25, ZONA_UTC_OFFSET_H);
        return t;
    }
    function diasPara(abre) {
        return Math.max(0, Math.ceil((abre - Date.now()) / DIA));
    }

    /* =========================================================
       Backend: Firebase (REST) o modo de prueba (localStorage)
       ========================================================= */
    function nuevoId(n) {
        const abc = 'abcdefghjkmnpqrstuvwxyz23456789';
        const r = crypto.getRandomValues(new Uint8Array(n));
        return Array.from(r, (b) => abc[b % abc.length]).join('');
    }

    const demo = {
        _mem: {},
        _leer() { try { return JSON.parse(localStorage.getItem('arbol-demo')) || {}; } catch (e) { return this._mem; } },
        _guardar(d) { this._mem = d; try { localStorage.setItem('arbol-demo', JSON.stringify(d)); } catch (e) { /* sin almacenamiento */ } },
        _vista() { return window.ARBOL_VISTA || {}; },
        async crear(nombre) {
            const d = this._leer(); const id = nuevoId(6);
            d[id] = { nombre, envolturas: '', abre: proximo25(Date.now()), regalos: [] };
            this._guardar(d); this._mio = id; try { localStorage.setItem('arbol-demo-mio', id); } catch (e) { /* nada */ }
            return id;
        },
        async arbol(id) {
            const a = this._leer()[id];
            if (!a) return null;
            return { id, nombre: a.nombre, envolturas: a.envolturas, abre: (params.has('abierto') || this._vista().abierto) ? Date.now() - 1000 : a.abre };
        },
        async esDueno(id) {
            const v = this._vista();
            if ('dueno' in v) return v.dueno;
            let mio = this._mio; try { mio = localStorage.getItem('arbol-demo-mio') || mio; } catch (e) { /* nada */ }
            return mio === id || params.has('dueno');
        },
        async dejarRegalo(id, r) {
            const d = this._leer(); const a = d[id];
            a.regalos.push(r); a.envolturas += r.envoltura; this._guardar(d);
        },
        async regalos(id) { return (this._leer()[id] || { regalos: [] }).regalos.map((r, i) => ({ ...r, id: String(i) })); },
        async borrarRegalo(id, gid, restantes) {
            const d = this._leer(); const a = d[id];
            a.regalos = a.regalos.filter((r, i) => String(i) !== gid);
            a.envolturas = restantes; this._guardar(d);
        },
        async llave() { return 'modo-de-prueba'; }
    };

    const firebase = (function () {
        // cfg.emulador = true solo para pruebas locales con el emulador de Firebase
        const FS = cfg.emulador ? 'http://localhost:8080' : 'https://firestore.googleapis.com';
        const AUTH = cfg.emulador ? 'http://localhost:9099/' : 'https://';
        const BASE = `${FS}/v1/projects/${cfg.projectId}/databases/(default)/documents`;
        const DOC = `projects/${cfg.projectId}/databases/(default)/documents`;
        const SESION = 'arbol-sesion';

        // --- sesión anónima (solo la usa la dueña) ---
        function sesion() { try { return JSON.parse(localStorage.getItem(SESION)); } catch (e) { return null; } }
        function guardarSesion(s) { localStorage.setItem(SESION, JSON.stringify(s)); }

        async function refrescar(refresh) {
            const r = await fetch(`${AUTH}securetoken.googleapis.com/v1/token?key=${cfg.apiKey}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: refresh })
            });
            if (!r.ok) { const e = new Error('llave'); e.status = r.status; throw e; }
            const j = await r.json();
            const s = { uid: j.user_id, token: j.id_token, refresh: j.refresh_token, vence: Date.now() + (+j.expires_in - 120) * 1000 };
            guardarSesion(s); return s;
        }
        async function registrarse() {
            const r = await fetch(`${AUTH}identitytoolkit.googleapis.com/v1/accounts:signUp?key=${cfg.apiKey}`, {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ returnSecureToken: true })
            });
            if (!r.ok) throw new Error('No se pudo iniciar sesión');
            const j = await r.json();
            const s = { uid: j.localId, token: j.idToken, refresh: j.refreshToken, vence: Date.now() + (+j.expiresIn - 120) * 1000 };
            guardarSesion(s); return s;
        }
        async function usuario(crearSiNo) {
            const s = sesion();
            if (s && s.vence > Date.now()) return s;
            // solo se descarta la sesión si Firebase dice que la llave ya no sirve (400), no por falta de internet
            if (s && s.refresh) { try { return await refrescar(s.refresh); } catch (e) { if (e.status !== 400) throw e; } }
            return crearSiNo ? registrarse() : null;
        }

        // --- Firestore ---
        const val = {
            s: (v) => ({ stringValue: v }),
            t: (ms) => ({ timestampValue: new Date(ms).toISOString() })
        };
        async function pedir(url, opt = {}, auth) {
            const headers = { 'Content-Type': 'application/json' };
            if (auth) headers.Authorization = `Bearer ${auth.token}`;
            const sep = url.includes('?') ? '&' : '?';
            const r = await fetch(`${url}${sep}key=${cfg.apiKey}`, { ...opt, headers });
            const j = await r.json().catch(() => ({}));
            if (!r.ok) { const e = new Error((j.error && j.error.message) || r.statusText); e.status = r.status; throw e; }
            return j;
        }
        async function leerArbol(id) {
            try { return await pedir(`${BASE}/arboles/${id}`); }
            catch (e) { if (e.status === 404 || e.status === 403) return null; throw e; }
        }

        return {
            async crear(nombre) {
                const u = await usuario(true);
                for (let intento = 0; intento < 4; intento++) {
                    const id = nuevoId(6);
                    try {
                        await pedir(`${BASE}:commit`, {
                            method: 'POST',
                            body: JSON.stringify({ writes: [{
                                update: { name: `${DOC}/arboles/${id}`, fields: {
                                    nombre: val.s(nombre), dueno: val.s(u.uid), envolturas: val.s(''), abre: val.t(proximo25(Date.now()))
                                } },
                                updateTransforms: [{ fieldPath: 'creado', setToServerValue: 'REQUEST_TIME' }],
                                currentDocument: { exists: false }
                            }] })
                        }, u);
                        return id;
                    } catch (e) { if (e.status !== 409 && e.status !== 400) throw e; }
                }
                throw new Error('No se pudo crear el árbol');
            },
            async arbol(id) {
                const d = await leerArbol(id);
                if (!d) return null;
                const f = d.fields;
                return { id, nombre: f.nombre.stringValue, envolturas: f.envolturas.stringValue || '',
                         abre: Date.parse(f.abre.timestampValue), dueno: f.dueno.stringValue, _rev: d.updateTime };
            },
            async esDueno(id, a) {
                const u = await usuario(false);
                return !!(u && a && a.dueno === u.uid);
            },
            async dejarRegalo(id, r) {
                for (let intento = 0; intento < 5; intento++) {
                    const a = await this.arbol(id);
                    try {
                        await pedir(`${BASE}:commit`, {
                            method: 'POST',
                            body: JSON.stringify({ writes: [
                                {
                                    update: { name: `${DOC}/arboles/${id}/regalos/${nuevoId(16)}`, fields: {
                                        de: val.s(r.de), mensaje: val.s(r.mensaje), envoltura: val.s(r.envoltura)
                                    } },
                                    updateTransforms: [{ fieldPath: 'creado', setToServerValue: 'REQUEST_TIME' }],
                                    currentDocument: { exists: false }
                                },
                                {
                                    update: { name: `${DOC}/arboles/${id}`, fields: { envolturas: val.s(a.envolturas + r.envoltura) } },
                                    updateMask: { fieldPaths: ['envolturas'] },
                                    currentDocument: { updateTime: a._rev }
                                }
                            ] })
                        });
                        return;
                    } catch (e) {
                        if (e.status === 403) throw e;
                        await new Promise((ok) => setTimeout(ok, 300 + Math.random() * 600));
                    }
                }
                throw new Error('No se pudo dejar el regalo');
            },
            async regalos(id) {
                const u = await usuario(false);
                if (!u) { const e = new Error('este celular no tiene la llave'); e.status = 401; throw e; }
                const j = await pedir(`${BASE}/arboles/${id}/regalos?pageSize=300`, {}, u);
                const docs = (j.documents || []).slice().sort((x, y) => Date.parse(x.createTime) - Date.parse(y.createTime));
                return docs.map((d) => ({
                    id: d.name.split('/').pop(),
                    de: d.fields.de.stringValue, mensaje: d.fields.mensaje.stringValue, envoltura: d.fields.envoltura.stringValue
                }));
            },
            async borrarRegalo(id, gid, restantes) {
                const u = await usuario(false);
                await pedir(`${BASE}:commit`, {
                    method: 'POST',
                    body: JSON.stringify({ writes: [
                        { delete: `${DOC}/arboles/${id}/regalos/${gid}` },
                        { update: { name: `${DOC}/arboles/${id}`, fields: { envolturas: val.s(restantes) } }, updateMask: { fieldPaths: ['envolturas'] } }
                    ] })
                }, u);
            },
            async llave() { const s = sesion(); return s && s.refresh; },
            async miCodigo() { const u = await usuario(true); return u.uid; },
            async usarLlave(llave) { try { await refrescar(llave); return true; } catch (e) { return false; } }
        };
    })();

    const api = DEMO ? demo : firebase;

    /* =========================================================
       Dibujo del árbol (SVG)
       ========================================================= */
    function svgRegalo(x, y, w, h, k, i) {
        const p = PAPELES[k] || PAPELES.a;
        const lid = h * 0.24, cx = x + w / 2;
        return `<g class="gift" data-i="${i}" tabindex="-1">
            <ellipse cx="${cx}" cy="${y + h}" rx="${w * 0.62}" ry="${h * 0.1}" fill="rgba(0,0,0,.28)"/>
            <rect x="${x}" y="${y + lid * 0.6}" width="${w}" height="${h - lid * 0.6}" rx="${w * 0.05}" fill="${p.papel}"/>
            <rect x="${x}" y="${y + lid * 0.6}" width="${w}" height="${h - lid * 0.6}" rx="${w * 0.05}" fill="url(#sombraCaja)"/>
            <rect x="${cx - w * 0.07}" y="${y + lid * 0.6}" width="${w * 0.14}" height="${h - lid * 0.6}" fill="${p.liston}"/>
            <rect x="${x - w * 0.05}" y="${y}" width="${w * 1.1}" height="${lid}" rx="${w * 0.04}" fill="${p.papel}"/>
            <rect x="${x - w * 0.05}" y="${y}" width="${w * 1.1}" height="${lid}" rx="${w * 0.04}" fill="url(#brilloTapa)"/>
            <rect x="${cx - w * 0.07}" y="${y}" width="${w * 0.14}" height="${lid}" fill="${p.liston}"/>
            <path d="M${cx} ${y + 1} C${cx - w * 0.36} ${y - h * 0.38} ${cx - w * 0.42} ${y + h * 0.02} ${cx} ${y + 1} Z
                     M${cx} ${y + 1} C${cx + w * 0.36} ${y - h * 0.38} ${cx + w * 0.42} ${y + h * 0.02} ${cx} ${y + 1} Z" fill="${p.liston}" stroke="rgba(0,0,0,.15)" stroke-width="1"/>
            <circle cx="${cx}" cy="${y + 1}" r="${w * 0.07}" fill="${p.liston}"/>
        </g>`;
    }

    // Lugares para los regalos alrededor del tronco: [x, y, ancho, alto] (de atrás hacia adelante)
    const HUECOS = [
        [150, 384, 44, 36], [212, 380, 48, 40], [104, 392, 46, 38], [258, 390, 46, 38],
        [178, 398, 52, 44], [58, 404, 44, 36], [300, 402, 44, 36], [126, 410, 54, 44],
        [236, 408, 54, 46], [20, 420, 42, 34], [338, 418, 42, 34], [82, 428, 50, 40],
        [282, 428, 50, 42], [180, 426, 58, 46], [36, 446, 44, 32], [320, 446, 46, 34],
        [130, 444, 48, 36], [232, 446, 50, 36]
    ];

    /* ---- Decoración que gira alrededor del árbol (falso 3D) ---- */
    const CAPAS = [[52, 66, 120], [100, 104, 190], [160, 140, 262], [222, 176, 334]]; // [arriba, medio ancho, abajo]
    function radio(y) {
        let r = 0;
        CAPAS.forEach(([top, half, bottom]) => { if (y >= top && y <= bottom + 4) r = Math.max(r, half * (y - top) / (bottom - top)); });
        return r * 0.86;
    }
    const ESFERAS = [[118, 0.3, '#C8102E'], [132, 2.4, '#E0A93B'], [150, 4.4, '#E58FA8'], [176, 1.1, '#EFE6D2'],
                     [196, 3.2, '#C8102E'], [206, 5.3, '#E0A93B'], [236, 0.2, '#2F5D8A'], [250, 2.1, '#E58FA8'],
                     [262, 4.1, '#C8102E'], [290, 1.0, '#E0A93B'], [300, 3.0, '#EFE6D2'], [312, 5.1, '#C8102E'],
                     [326, 0.5, '#E58FA8'], [334, 2.6, '#2F5D8A'], [330, 4.6, '#E0A93B']];
    const COLORES_LUZ = ['#FFE7A8', '#F7D774', '#FFC9A8'];
    let giro = 0;
    function decoraciones(t) {
        const cosas = [];
        // guirnalda: espiral de 3 vueltas
        const N = 54, cable = [];
        for (let k = 0; k < N; k++) {
            const f = k / (N - 1), y = 78 + f * 262, a = f * Math.PI * 6 + t, z = Math.cos(a);
            const x = 200 + radio(y) * Math.sin(a), yy = y + 6 * z;
            cable.push(z > -0.1 ? [x, yy] : null);
            const brillo = (0.55 + 0.45 * Math.sin(Date.now() / 380 + k * 1.7)).toFixed(2);
            if (z > -0.1) cosas.push({ z, s: `<circle opacity="${brillo}" cx="${x.toFixed(1)}" cy="${(yy + 3).toFixed(1)}" r="${(2.6 + z).toFixed(2)}" fill="${COLORES_LUZ[k % 3]}"/>` });
        }
        let d = '';
        cable.forEach((pt, i) => { if (pt) d += `${cable[i - 1] ? 'L' : 'M'}${pt[0].toFixed(1)} ${pt[1].toFixed(1)}`; });
        ESFERAS.forEach(([y, fase, c]) => {
            const a = fase + t, z = Math.cos(a);
            if (z < -0.2) return;
            const x = 200 + radio(y) * Math.sin(a), r = 6.5 + 2 * z;
            cosas.push({ z, s: `<g opacity="${(0.55 + 0.45 * Math.max(z, 0)).toFixed(2)}"><line x1="${x.toFixed(1)}" y1="${(y - r - 5).toFixed(1)}" x2="${x.toFixed(1)}" y2="${(y - r + 1).toFixed(1)}" stroke="#8C6A3B"/>
                <circle cx="${x.toFixed(1)}" cy="${y}" r="${r.toFixed(2)}" fill="${c}"/><circle cx="${(x - r * 0.3).toFixed(1)}" cy="${(y - r * 0.3).toFixed(1)}" r="${(r * 0.3).toFixed(2)}" fill="#fff" opacity=".55"/></g>` });
        });
        cosas.sort((p, q) => p.z - q.z);
        return `<path d="${d}" stroke="#2B2015" stroke-width="1.3" fill="none" opacity=".75"/>` + cosas.map((c) => c.s).join('');
    }

    function svgArbol(envolturas) {
        let pino = '';
        CAPAS.map(([top, half, bottom]) => [200, top, half, bottom]).reverse().forEach(([cx, top, half, bottom]) => {
            pino += `<path d="M${cx} ${top} Q${cx + half * 0.5} ${(top + bottom) / 2 - 10} ${cx + half} ${bottom - 6}
                     Q${cx + half * 0.55} ${bottom + 14} ${cx} ${bottom + 8} Q${cx - half * 0.55} ${bottom + 14} ${cx - half} ${bottom - 6}
                     Q${cx - half * 0.5} ${(top + bottom) / 2 - 10} ${cx} ${top} Z" fill="url(#pinoGrad)"/>
                     <path d="M${cx - half + 6} ${bottom - 4} Q${cx} ${bottom + 18} ${cx + half - 6} ${bottom - 4}"
                     stroke="rgba(244,241,230,.55)" stroke-width="5" stroke-linecap="round" fill="none"/>`;
        });

        const lista = envolturas.slice(0, MAX_VISIBLES).split('');
        const regalos = lista.map((k, i) => {
            const [x, y, w, h] = HUECOS[i];
            return { y, s: svgRegalo(x, y, w, h, k, i) };
        }).sort((p, q) => p.y - q.y).map((r) => r.s).join('');

        return `<defs>
                <linearGradient id="pinoGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stop-color="#1C5A3E"/><stop offset="1" stop-color="#0B2A1F"/>
                </linearGradient>
                <radialGradient id="nieveBase" cx="50%" cy="40%" r="60%">
                    <stop offset="0" stop-color="#F4F1E6"/><stop offset="1" stop-color="#B9C9D6"/>
                </radialGradient>
                <radialGradient id="halo" cx="50%" cy="50%" r="50%">
                    <stop offset="0" stop-color="rgba(255,214,140,.35)"/><stop offset="1" stop-color="rgba(255,214,140,0)"/>
                </radialGradient>
                <linearGradient id="sombraCaja" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0" stop-color="rgba(255,255,255,.12)"/><stop offset=".55" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.22)"/>
                </linearGradient>
                <linearGradient id="brilloTapa" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stop-color="rgba(255,255,255,.2)"/><stop offset="1" stop-color="rgba(0,0,0,.12)"/>
                </linearGradient>
            </defs>
            <ellipse cx="200" cy="230" rx="200" ry="230" fill="url(#halo)"/>
            <ellipse cx="200" cy="420" rx="196" ry="46" fill="url(#nieveBase)" opacity=".95"/>
            <rect x="188" y="330" width="24" height="56" rx="3" fill="#3A2117"/>
            ${pino}<g id="deco">${decoraciones(giro)}</g>
            <path class="star" d="M200 18 L208 38 L230 39 L213 52 L219 74 L200 61 L181 74 L187 52 L170 39 L192 38 Z" fill="#F7D774"/>
            ${regalos}`;
    }

    function svgRegaloSuelto(k) {
        return `<svg viewBox="-10 -24 100 104" xmlns="http://www.w3.org/2000/svg">
            <defs>
                <linearGradient id="sombraCaja" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0" stop-color="rgba(255,255,255,.12)"/><stop offset=".55" stop-color="rgba(0,0,0,0)"/><stop offset="1" stop-color="rgba(0,0,0,.22)"/>
                </linearGradient>
                <linearGradient id="brilloTapa" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stop-color="rgba(255,255,255,.2)"/><stop offset="1" stop-color="rgba(0,0,0,.12)"/>
                </linearGradient>
            </defs>${svgRegalo(8, 6, 64, 66, k, 0)}</svg>`;
    }

    /* =========================================================
       Interfaz
       ========================================================= */
    let arbolActual = null, soyDueno = false, listaRegalos = null, regaloAbierto = -1;

    function toast(msg) {
        const t = $('toast'); t.textContent = msg; t.classList.add('show');
        clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 2600);
    }
    function mostrar(vista) {
        ['view-create', 'view-tree', 'view-missing'].forEach((v) => { $(v).hidden = v !== vista; });
    }
    function linkPublico(id) {
        if (window.ARBOL_BASE_URL) return `${window.ARBOL_BASE_URL}arbol?a=${id}`;
        const base = location.origin + location.pathname.replace(/arbol(\.html)?$/, '');
        return `${base}arbol?a=${id}${DEMO ? '&demo' : ''}`;
    }
    function linkCorto(id) { return linkPublico(id).replace(/^https?:\/\//, ''); }
    function abrirModal(id) { $(id).hidden = false; }
    function cerrarModales() { document.querySelectorAll('.modal').forEach((m) => { m.hidden = true; }); }

    function textoRegalos(n) {
        if (n === 0) return 'Todavía no hay regalos.';
        return n === 1 ? 'Ya hay 1 regalo.' : `Ya hay ${n} regalos.`;
    }

    function pintar(nuevo) {
        const a = arbolActual;
        if (listaRegalos && listaRegalos.length) a.envolturas = listaRegalos.map((r) => r.envoltura).join('');
        const n = a.envolturas.length;
        const abierto = Date.now() >= a.abre;
        const dias = diasPara(a.abre);
        document.title = `El árbol de ${a.nombre}`;
        $('tree-name').textContent = a.nombre;
        $('countdown').textContent = abierto ? '¡Feliz Navidad!' : dias === 1 ? 'Falta 1 día' : `Faltan ${dias} días`;

        const svg = $('tree-svg');
        svg.innerHTML = svgArbol(a.envolturas);
        svg.classList.toggle('can-open', soyDueno && abierto);
        if (nuevo) {
            const g = svg.querySelector(`.gift[data-i="${Math.min(n, MAX_VISIBLES) - 1}"]`);
            if (g) g.classList.add('new');
        }
        if (listaRegalos) {
            listaRegalos.forEach((r, i) => {
                if (r.leido) { const g = svg.querySelector(`.gift[data-i="${i}"]`); if (g) g.classList.add('opened'); }
            });
        }

        const extra = n > MAX_VISIBLES ? ` (${n - MAX_VISIBLES} más no caben en la foto)` : '';
        if (!abierto) {
            $('status-main').textContent = textoRegalos(n) + extra;
            $('status-sub').textContent = 'Se abren el 25 de diciembre.';
        } else if (soyDueno) {
            $('status-main').textContent = n ? `Tienes ${n} ${n === 1 ? 'regalo' : 'regalos'}${extra}.` : 'Nadie dejó regalos esta vez.';
            $('status-sub').textContent = n ? 'Toca cada uno para abrirlo.' : '';
        } else {
            $('status-main').textContent = n ? `Le dejaron ${n} ${n === 1 ? 'regalo' : 'regalos'}.` : 'Ya es Navidad.';
            $('status-sub').textContent = 'Los regalos ya se abrieron.';
        }

        const lista = $('gift-list');
        if (soyDueno && abierto && listaRegalos && listaRegalos.length) {
            lista.innerHTML = listaRegalos.map((r, i) => `<button type="button" data-i="${i}" class="${r.leido ? 'opened' : ''}">
                <i style="background:${(PAPELES[r.envoltura] || PAPELES.a).papel}"></i><span></span></button>`).join('');
            lista.querySelectorAll('span').forEach((sp, i) => { sp.textContent = `De ${listaRegalos[i].de}`; });
            lista.hidden = false;
        } else lista.hidden = true;
        $('btn-reintentar').hidden = true;

        $('visitor-actions').hidden = soyDueno;
        $('btn-leave').hidden = abierto;
        $('btn-reclamar').hidden = !(abierto && !soyDueno && !DEMO);
        $('owner-actions').hidden = !soyDueno;
        $('share-link').textContent = linkCorto(a.id);
    }

    async function cargarArbol(id) {
        let a;
        try { a = await api.arbol(id); } catch (e) { toast('No se pudo cargar el árbol, revisa tu internet'); return; }
        if (!a) { mostrar('view-missing'); return; }
        arbolActual = a;
        try { soyDueno = await api.esDueno(id, a); }
        catch (e) { soyDueno = false; toast('No se pudo comprobar si es tu árbol, revisa tu internet y recarga'); }
        mostrar('view-tree');
        pintar(false);
        if (soyDueno && Date.now() >= a.abre && a.envolturas.length) await traerRegalos();
    }

    async function traerRegalos() {
        try {
            const lista = await api.regalos(arbolActual.id);
            if (!lista.length && arbolActual.envolturas.length) throw new Error('la lista llegó vacía');
            listaRegalos = lista;
            pintar(false);
            return true;
        } catch (e) {
            $('status-sub').textContent = `No se pudieron traer tus regalos (${e.message || 'error'}).`;
            $('btn-reintentar').hidden = false;
            return false;
        }
    }

    /* ----- Crear ----- */
    $('create-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const nombre = NOMBRE;
        const b = e.submitter || e.target.querySelector('button'); b.disabled = true;
        try {
            const id = await api.crear(nombre);
            try { localStorage.setItem('arbol-mio', id); } catch (err) { /* nada */ }
            try { history.replaceState(null, '', `?a=${id}${DEMO ? '&demo' : ''}`); } catch (e) { /* vista previa */ }
            await cargarArbol(id);
            toast('¡Tu árbol está listo! Comparte el link 🎄');
        } catch (err) {
            $('create-error').textContent = 'No se pudo crear el árbol. Intenta de nuevo.';
        } finally { b.disabled = false; }
    });

    /* ----- Dejar regalo ----- */
    let papelElegido = 'a';
    const picker = $('wrap-picker');
    Object.entries(PAPELES).forEach(([k, p], i) => {
        picker.insertAdjacentHTML('beforeend', `<label title="${p.nombre}"><input type="radio" name="papel" value="${k}" ${i ? '' : 'checked'}>
            <span class="swatch" style="background:linear-gradient(90deg, ${p.papel} 0 42%, ${p.liston} 42% 58%, ${p.papel} 58%)"></span>
            <span class="sr" hidden>${p.nombre}</span></label>`);
    });
    function pintarPreview() { $('preview-gift').innerHTML = svgRegaloSuelto(papelElegido); }
    picker.addEventListener('change', (e) => { papelElegido = e.target.value; pintarPreview(); });
    $('leave-msg').addEventListener('input', (e) => { $('msg-count').textContent = `${e.target.value.length} / 600`; });

    $('btn-leave').addEventListener('click', () => { pintarPreview(); abrirModal('modal-leave'); $('leave-msg').focus(); });
    $('leave-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const r = { de: $('leave-from').value.trim(), mensaje: $('leave-msg').value.trim(), envoltura: papelElegido };
        if (!r.de || !r.mensaje) return;
        const b = e.target.querySelector('button[type=submit]'); b.disabled = true;
        $('leave-error').textContent = '';
        try {
            await api.dejarRegalo(arbolActual.id, r);
            arbolActual.envolturas += r.envoltura;
            cerrarModales(); e.target.reset(); papelElegido = 'a';
            $('msg-count').textContent = '0 / 600';
            pintar(true);
            toast('¡Tu regalo ya está bajo el árbol! 🎁');
        } catch (err) {
            $('leave-error').textContent = 'No se pudo dejar el regalo. Intenta de nuevo.';
        } finally { b.disabled = false; }
    });

    /* ----- El árbol gira solito y con el dedo ----- */
    (function giratorio() {
        const svg = $('tree-svg');
        const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
        const AUTO = quieto ? 0 : 0.45;          // radianes por segundo
        let vel = AUTO, antes = 0, arrastre = null, ultimo = 0;
        function cuadro(ahora) {
            const dt = Math.min(0.05, (ahora - antes) / 1000 || 0); antes = ahora;
            if (!arrastre) {
                giro += vel * dt;
                vel += (AUTO - vel) * Math.min(1, dt * 1.5);   // vuelve poco a poco a su velocidad
            }
            if (ahora - ultimo > 30) {
                const g = document.getElementById('deco');
                if (g && !$('view-tree').hidden) g.innerHTML = decoraciones(giro);
                ultimo = ahora;
            }
            requestAnimationFrame(cuadro);
        }
        requestAnimationFrame(cuadro);

        svg.addEventListener('pointerdown', (e) => {
            arrastre = { x: e.clientX, t: performance.now(), movido: false };
        });
        svg.addEventListener('pointermove', (e) => {
            if (!arrastre) return;
            const dx = e.clientX - arrastre.x, ahora = performance.now();
            if (Math.abs(dx) > 4) arrastre.movido = true;
            const d = dx / (svg.clientWidth * 0.35);
            giro += d;
            vel = d / Math.max(0.016, (ahora - arrastre.t) / 1000);
            arrastre.x = e.clientX; arrastre.t = ahora;
        });
        const soltar = () => {
            if (!arrastre) return;
            if (arrastre.movido) { svg.dataset.arrastre = '1'; setTimeout(() => { svg.dataset.arrastre = ''; }, 50); }
            else vel = AUTO;
            vel = Math.max(-8, Math.min(8, vel));
            arrastre = null;
        };
        svg.addEventListener('pointerup', soltar);
        svg.addEventListener('pointercancel', soltar);
        svg.addEventListener('pointerleave', soltar);
    })();

    /* ----- Abrir regalos (dueña, desde el 25) ----- */
    function abrirRegalo(i) {
        const r = listaRegalos && listaRegalos[i];
        if (!r) return;
        r.leido = true;
        regaloAbierto = i;
        $('btn-delete').textContent = 'Borrar este regalo';
        $('open-from').textContent = `De parte de ${r.de}`;
        $('open-msg').textContent = r.mensaje;
        abrirModal('modal-open');
        const g = $('tree-svg').querySelector(`.gift[data-i="${i}"]`); if (g) g.classList.add('opened');
        const b = $('gift-list').querySelector(`[data-i="${i}"]`); if (b) b.classList.add('opened');
    }
    $('gift-list').addEventListener('click', (e) => {
        const b = e.target.closest('button'); if (b) abrirRegalo(+b.dataset.i);
    });
    $('btn-reintentar').addEventListener('click', async () => {
        $('btn-reintentar').hidden = true; toast('Trayendo tus regalos…'); await traerRegalos();
    });
    $('tree-svg').addEventListener('click', async (e) => {
        const g = e.target.closest('.gift');
        if (!g || !arbolActual || $('tree-svg').dataset.arrastre === '1') return;
        if (!soyDueno) {
            if (Date.now() >= arbolActual.abre) toast('Solo la dueña del árbol puede abrir los regalos');
            return;
        }
        if (Date.now() < arbolActual.abre) { toast('Todavía no, se abren el 25 de diciembre 🎄'); return; }
        if (!listaRegalos) { toast('Trayendo tus regalos…'); if (!(await traerRegalos())) return; }
        abrirRegalo(+g.dataset.i);
    });

    // Borrar un regalo feo (toca dos veces para confirmar)
    $('btn-delete').addEventListener('click', async () => {
        const b = $('btn-delete'), r = listaRegalos && listaRegalos[regaloAbierto];
        if (!r) return;
        if (b.dataset.confirmar !== '1') { b.dataset.confirmar = '1'; b.textContent = '¿Seguro? Toca otra vez para borrarlo'; return; }
        b.dataset.confirmar = ''; b.disabled = true;
        const resto = listaRegalos.filter((x, i) => i !== regaloAbierto);
        try {
            await api.borrarRegalo(arbolActual.id, r.id, resto.map((x) => x.envoltura).join(''));
            listaRegalos = resto; cerrarModales(); pintar(false); toast('Regalo borrado');
        } catch (e) { toast('No se pudo borrar, intenta de nuevo'); }
        finally { b.disabled = false; }
    });

    // Recuperar el árbol si este celular perdió la sesión (Safari borra datos de sitios poco visitados)
    $('btn-reclamar').addEventListener('click', async () => {
        const b = $('btn-reclamar'); b.disabled = true;
        try {
            const uid = await api.miCodigo();
            $('codigo').textContent = uid;
            $('reclamo').hidden = false; b.hidden = true;
        } catch (e) { toast('No se pudo generar el código, revisa tu internet'); }
        finally { b.disabled = false; }
    });
    $('btn-codigo').addEventListener('click', () => copiar($('codigo').textContent, 'Código copiado'));
    $('btn-recargar').addEventListener('click', () => location.reload());

    /* ----- Compartir ----- */
    async function copiar(txt, msg) {
        try { await navigator.clipboard.writeText(txt); toast(msg); }
        catch (e) { toast(txt); }
    }
    $('btn-copy').addEventListener('click', () => copiar(linkPublico(arbolActual.id), 'Link copiado'));
    $('btn-share').addEventListener('click', async () => {
        const url = linkPublico(arbolActual.id);
        if (navigator.share) {
            try { await navigator.share({ title: `El árbol de ${arbolActual.nombre}`, text: 'Déjame un regalo bajo mi árbol 🎄', url }); } catch (e) { /* cancelado */ }
        } else copiar(url, 'Link copiado');
    });
    $('btn-key').addEventListener('click', async () => {
        const llave = await api.llave();
        copiar(`${linkPublico(arbolActual.id)}#llave=${llave}`, 'Llave copiada. Guárdala en tus notas 🔑');
    });

    /* ----- Imagen para la historia (1080×1920) ----- */
    function envolverTexto(ctx, texto, x, y, max, alto) {
        const palabras = texto.split(' '); let linea = '';
        palabras.forEach((p) => {
            const prueba = linea ? `${linea} ${p}` : p;
            if (ctx.measureText(prueba).width > max && linea) { ctx.fillText(linea, x, y); linea = p; y += alto; }
            else linea = prueba;
        });
        ctx.fillText(linea, x, y);
        return y;
    }
    async function imagenHistoria() {
        await document.fonts.ready;
        const c = $('story-canvas'), ctx = c.getContext('2d'), a = arbolActual;
        const g = ctx.createLinearGradient(0, 0, 0, 1920);
        g.addColorStop(0, '#07141F'); g.addColorStop(0.6, '#0C2230'); g.addColorStop(1, '#10293A');
        ctx.fillStyle = g; ctx.fillRect(0, 0, 1080, 1920);
        const halo = ctx.createRadialGradient(540, 980, 40, 540, 980, 620);
        halo.addColorStop(0, 'rgba(242,199,110,0.22)'); halo.addColorStop(1, 'rgba(242,199,110,0)');
        ctx.fillStyle = halo; ctx.fillRect(0, 0, 1080, 1920);
        // copos
        ctx.fillStyle = 'rgba(255,255,255,0.55)';
        for (let i = 0; i < 90; i++) { ctx.beginPath(); ctx.arc((i * 397) % 1080, (i * 761) % 1920, 1.5 + (i % 4), 0, 7); ctx.fill(); }

        const dias = diasPara(a.abre), pad = 96;
        ctx.textBaseline = 'alphabetic';
        ctx.fillStyle = '#F4F1E6';
        ctx.font = 'italic 500 52px "Cormorant Garamond"';
        ctx.fillText('Nuestra Navidad', pad, 250);
        ctx.font = '400 38px Outfit'; ctx.textAlign = 'right';
        ctx.fillStyle = 'rgba(244,241,230,0.75)';
        ctx.fillText(dias === 1 ? 'Falta 1 día' : `Faltan ${dias} días`, 1080 - pad, 250);
        ctx.textAlign = 'left';
        ctx.fillStyle = '#F4F1E6'; ctx.font = '500 140px "Cormorant Garamond"';
        ctx.fillText('El árbol de', pad, 420);
        ctx.fillStyle = '#F7D774'; ctx.font = 'italic 500 140px "Cormorant Garamond"';
        ctx.fillText(a.nombre, pad, 550, 1080 - pad * 2);

        const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 480" width="700" height="840">${svgArbol(a.envolturas)}</svg>`;
        const img = new Image();
        await new Promise((ok, mal) => { img.onload = ok; img.onerror = mal; img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); });
        ctx.drawImage(img, 190, 600, 700, 840);

        const n = a.envolturas.length;
        ctx.fillStyle = '#F4F1E6'; ctx.font = '500 74px "Cormorant Garamond"';
        ctx.fillText(textoRegalos(n), pad, 1535);
        ctx.fillStyle = '#F7D774'; ctx.font = 'italic 500 70px "Cormorant Garamond"';
        ctx.fillText('Se abren el 25 de diciembre.', pad, 1610);
        ctx.fillStyle = 'rgba(244,241,230,0.75)'; ctx.font = '400 36px Outfit';
        ctx.fillText('Déjame uno aquí:', pad, 1680);
        const link = linkCorto(a.id);
        ctx.font = '500 38px Outfit';
        const w = Math.min(ctx.measureText(link).width + 64, 1080 - pad * 2);
        ctx.beginPath(); ctx.roundRect(pad, 1705, w, 76, 38);
        ctx.fillStyle = 'rgba(244,241,230,0.08)'; ctx.fill();
        ctx.setLineDash([10, 8]); ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(244,241,230,0.55)'; ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = '#F4F1E6'; ctx.fillText(link, pad + 32, 1756, w - 64);
        return new Promise((ok) => c.toBlob(ok, 'image/png'));
    }
    $('btn-story').addEventListener('click', async () => {
        const b = $('btn-story'); b.disabled = true;
        try {
            const blob = await imagenHistoria();
            if (window.ARBOL_MOSTRAR_IMAGEN) { window.ARBOL_MOSTRAR_IMAGEN(blob); return; }
            const file = new File([blob], `arbol-de-${arbolActual.nombre.toLowerCase().replace(/\W+/g, '-')}.png`, { type: 'image/png' });
            if (navigator.canShare && navigator.canShare({ files: [file] })) {
                await copiar(linkPublico(arbolActual.id), 'Link copiado: pégalo en el sticker de enlace 🔗');
                try { await navigator.share({ files: [file] }); } catch (e) { /* cancelado */ }
            } else {
                const u = URL.createObjectURL(blob), l = document.createElement('a');
                l.href = u; l.download = file.name; l.click();
                setTimeout(() => URL.revokeObjectURL(u), 4000);
                toast('Imagen descargada. Súbela a tu historia con el sticker de enlace 🔗');
            }
        } finally { b.disabled = false; }
    });

    /* ----- Modales ----- */
    document.querySelectorAll('.modal').forEach((m) => {
        m.addEventListener('click', (e) => { if (e.target === m || e.target.closest('[data-close]')) cerrarModales(); });
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') cerrarModales(); });

    /* ----- Nieve ----- */
    (function nieve() {
        const s = $('snow'); if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        for (let i = 0; i < 40; i++) {
            const f = document.createElement('i'), t = 2 + Math.random() * 4;
            f.style.cssText = `left:${Math.random() * 100}%;width:${t}px;height:${t}px;opacity:${0.3 + Math.random() * 0.6};` +
                `animation-duration:${8 + Math.random() * 10}s;animation-delay:${-Math.random() * 18}s;--dx:${Math.random() * 60 - 30}px`;
            s.appendChild(f);
        }
    })();

    window.ArbolApp = { cargar: cargarArbol, demo, mostrar };

    /* ----- Inicio ----- */
    (async function inicio() {
        $('demo-banner').hidden = !DEMO;
        const llave = new URLSearchParams(location.hash.slice(1)).get('llave');
        if (llave && !DEMO) {
            history.replaceState(null, '', location.pathname + location.search);
            if (await api.usarLlave(llave)) toast('Llave guardada: este celular ya puede abrir tus regalos 🔑');
        }
        // El árbol de Mariana ya está plantado: todos ven ese, venga el link que venga
        if (!DEMO && ARBOL_FIJO) { cargarArbol(ARBOL_FIJO); return; }
        try {
            // ?reiniciar borra lo guardado en este celular (árbol recordado, sesión y pruebas)
            if (params.has('reiniciar')) ['arbol-mio', 'arbol-sesion', 'arbol-demo', 'arbol-demo-mio'].forEach((k) => localStorage.removeItem(k));
            if (!DEMO) { localStorage.removeItem('arbol-demo'); localStorage.removeItem('arbol-demo-mio'); }
        } catch (e) { /* sin almacenamiento */ }
        let id = params.get('a'), recordado = false;
        if (!id) { try { id = localStorage.getItem('arbol-mio'); recordado = !!id; } catch (e) { /* nada */ } }
        if (recordado) {
            // si el árbol recordado ya no existe (lo borraron), se vuelve a la pantalla de plantar
            let a = null;
            try { a = await api.arbol(id); } catch (e) { a = undefined; }
            if (a === null) {
                try { localStorage.removeItem('arbol-mio'); } catch (e) { /* nada */ }
                id = null;
            }
        }
        if (id && /^[a-z0-9]{4,12}$/.test(id)) cargarArbol(id);
        else {
            mostrar('view-create');
            const d = diasPara(proximo25(Date.now()));
            $('countdown').textContent = d ? `Faltan ${d} días` : '¡Feliz Navidad!';
        }
    })();
})();
