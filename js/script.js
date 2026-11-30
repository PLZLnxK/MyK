// =========================================================
// FOTOS: para agregar una foto nueva, súbela a img/ y añade
// una línea aquí con su archivo y su frase.
// =========================================================
const FOTOS = [
    { src: 'img/foto 1.jpg',  texto: '1er Jaripeo Plazuela juntos' },
    { src: 'img/foto 2.jpg',  texto: 'Lo mejor no es Galvan Grill, lo mejor eres tú!' },
    { src: 'img/foto 3.jpg',  texto: 'El sol solo ilumina mas tu belleza' },
    { src: 'img/foto 4.jpg',  texto: 'Si tengo los ojos chiquitos es porque me haces feliz' },
    { src: 'img/foto 5.jpg',  texto: 'Coleccionando momentos (y comida)' },
    { src: 'img/foto 6.jpg',  texto: 'Hay amor en los tacos de Beto' },
    { src: 'img/foto 7.jpg',  texto: 'Fererio y collares del amor' },
    { src: 'img/foto 8.jpg',  texto: 'El arte de coincidir contigo' },
    { src: 'img/foto 9.jpg',  texto: 'Aventuras de dos locos sueltos' },
    { src: 'img/foto 10.jpg', texto: 'Simplemente nosotros' },
    { src: 'img/foto 11.jpg', texto: 'Capítulo: Tú y Yo' },
    { src: 'img/foto 12.jpg', texto: 'Nuestra primer Posada juntos' },
    { src: 'img/foto 13.jpg', texto: 'Un año en 13 suspiros' },
    { src: 'img/foto 14.jpg', texto: 'Ninguna lucecita brilla como tú' },
    { src: 'img/foto 15.jpg', texto: 'Dando vueltas, pero siempre de regreso a ti' },
    { src: 'img/foto 16.jpg', texto: 'Mi lugar favorito: a tu lado' },
];

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isNarrow = window.innerWidth < 700;

// --- 1. NIEVE ---
(function nevar() {
    const snow = document.getElementById('snow');
    if (!snow || reduceMotion) return;
    const count = isNarrow ? 40 : 80;
    for (let i = 0; i < count; i++) {
        const f = document.createElement('span');
        f.className = 'flake';
        const size = 2 + Math.random() * 5;
        f.style.width = f.style.height = `${size}px`;
        f.style.left = `${Math.random() * 100}vw`;
        f.style.opacity = `${0.35 + Math.random() * 0.6}`;
        f.style.animationDuration = `${9 + Math.random() * 12}s, ${3 + Math.random() * 4}s`;
        f.style.animationDelay = `${-Math.random() * 20}s, ${-Math.random() * 5}s`;
        snow.appendChild(f);
    }
})();

// --- 2. ESFERA: DÍAS JUNTOS Y CUENTA REGRESIVA ---
(function contador() {
    const hoy = new Date();
    const dia = 1000 * 60 * 60 * 24;
    const inicio = new Date('2024-07-21T00:00:00');
    document.getElementById('counter-value').innerText = Math.floor((hoy - inicio) / dia);

    const el = document.getElementById('countdown');
    const medianoche = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
    let navidad = new Date(hoy.getFullYear(), 11, 25);
    if (hoy.getMonth() === 11 && hoy.getDate() === 25) {
        el.innerHTML = '🎄 ¡Hoy es Navidad! 🎄';
        return;
    }
    if (hoy.getMonth() === 11 && hoy.getDate() === 24) {
        el.innerHTML = '✨ Hoy es Nochebuena: esta noche es nuestra ✨';
        return;
    }
    if (medianoche > navidad) navidad = new Date(hoy.getFullYear() + 1, 11, 25);
    const faltan = Math.round((navidad - medianoche) / dia);
    el.innerHTML = `Faltan <strong>${faltan}</strong> ${faltan === 1 ? 'día' : 'días'} para nuestra Navidad`;
})();

// --- 3. FOTOS COLGADAS ---
(function colgarFotos() {
    const cont = document.getElementById('polaroids');
    if (!cont) return;
    FOTOS.forEach((foto, i) => {
        const fig = document.createElement('figure');
        fig.className = 'polaroid reveal';
        fig.style.setProperty('--d', `${(i % 4) * 0.08}s`);
        const num = String(i + 1).padStart(2, '0');
        fig.innerHTML = `
            <span class="wire" aria-hidden="true"></span>
            <span class="bulb l${(i % 4) + 1}" aria-hidden="true"></span>
            <span class="clip" aria-hidden="true"></span>
            <img src="${foto.src}" alt="${foto.texto}" loading="lazy">
            <figcaption><span class="num">Nº ${num}</span>${foto.texto}</figcaption>`;
        cont.appendChild(fig);
    });
    const contador = document.getElementById('photo-count');
    if (contador) contador.innerText = FOTOS.length;
})();

// --- 4. APARICIÓN AL HACER SCROLL ---
const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

// En pantallas angostas, encuadra el paisaje sobre la cabaña y el árbol
const landscape = document.querySelector('.landscape');
if (landscape && isNarrow) landscape.setAttribute('preserveAspectRatio', 'xMaxYMax slice');

// --- 5. MÚSICA ---
const musica = document.getElementById('miMusica');
const player = document.getElementById('music-player');

function toggleMusica() {
    const icono = document.getElementById('music-icon');
    if (musica.paused) {
        musica.play().then(() => {
            icono.innerText = 'Sonando';
            player.classList.add('playing');
            player.setAttribute('aria-label', 'Pausar música');
        }).catch(() => console.log('Esperando interacción del usuario...'));
    } else {
        musica.pause();
        icono.innerText = 'Pausa';
        player.classList.remove('playing');
        player.setAttribute('aria-label', 'Reproducir música');
    }
}
player.addEventListener('click', toggleMusica);

// "Abre tu regalo" también enciende la música
document.getElementById('enter-btn').addEventListener('click', () => {
    if (musica.paused) toggleMusica();
});

// =========================================================
// EASTER EGGS DE NAVIDAD
// =========================================================
const secretOverlay = document.getElementById('secret-overlay');
const secretContent = document.getElementById('secret-content');

function abrirSecreto(html) {
    secretContent.innerHTML = html;
    secretOverlay.hidden = false;
}
function cerrarSecreto() {
    secretOverlay.hidden = true;
    secretContent.innerHTML = '';
}
document.getElementById('secret-close').addEventListener('click', cerrarSecreto);
secretOverlay.addEventListener('click', (e) => { if (e.target === secretOverlay) cerrarSecreto(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !secretOverlay.hidden) cerrarSecreto(); });

// Permite activar con Enter/Espacio los elementos SVG con role="button"
function alActivar(el, fn) {
    el.addEventListener('click', fn);
    el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(); }
    });
}

// --- 6. EL REGALO BAJO EL ÁRBOL ---
// 5 toques: se sacude, y al quinto se abre. Dentro estamos nosotros.
(function regalo() {
    const gift = document.getElementById('gift');
    if (!gift) return;
    let toques = 0;
    alActivar(gift, () => {
        toques++;
        if (toques < 5) {
            gift.classList.remove('shake');
            void gift.getBoundingClientRect();
            gift.classList.add('shake');
            return;
        }
        gift.classList.add('open');
        setTimeout(() => {
            abrirSecreto(`
                <figure class="polaroid gift-photo">
                    <img src="img/foto-regalo.jpg" alt="Nosotros, el mejor regalo">
                    <figcaption><span class="num">Nº 00 · regalo</span>Lo abriste antes de tiempo... pero el mejor regalo siempre fuimos nosotros</figcaption>
                </figure>`);
        }, 700);
        setTimeout(() => { gift.classList.remove('open', 'shake'); toques = 0; }, 4000);
    });
})();

// Lluvia de corazones (la usan el muérdago y algunos días del calendario)
function lluviaDeCorazones() {
    const hearts = document.getElementById('hearts');
    if (!hearts || reduceMotion) return;
    const simbolos = ['❤', '♥', '❤', '✦'];
    for (let i = 0; i < 40; i++) {
        const h = document.createElement('span');
        h.className = 'heart';
        h.textContent = simbolos[i % simbolos.length];
        h.style.left = `${Math.random() * 100}vw`;
        h.style.fontSize = `${14 + Math.random() * 18}px`;
        h.style.animationDuration = `${4 + Math.random() * 4}s`;
        h.style.animationDelay = `${Math.random() * 2.5}s`;
        h.style.setProperty('--drift', `${-80 + Math.random() * 160}px`);
        h.addEventListener('animationend', () => h.remove());
        hearts.appendChild(h);
    }
}

// --- 7. EL MUÉRDAGO ---
// Tocarlo deja caer corazones y un vale por un beso.
(function muerdago() {
    const mistletoe = document.getElementById('mistletoe');
    if (!mistletoe) return;
    mistletoe.addEventListener('click', () => {
        mistletoe.classList.add('kissed');
        lluviaDeCorazones();
        setTimeout(() => {
            abrirSecreto(`
                <div class="coupon">
                    <p class="eyebrow">Estás bajo el muérdago</p>
                    <h3>Vale por un beso</h3>
                    <p class="quote">"Las reglas son las reglas: quien se para bajo el muérdago, se lleva un beso."</p>
                    <dl>
                        <div><dt>Para</dt><dd>Mariana</dd></div>
                        <div><dt>Válido</dt><dd>siempre</dd></div>
                        <div><dt>Canjes</dt><dd>ilimitados</dd></div>
                    </dl>
                </div>`);
        }, 900);
    });
})();

// --- 8. LA CARTA A SANTA ---
// Escondida en la bota del centro.
(function cartaASanta() {
    const letter = document.getElementById('letter');
    if (!letter) return;
    letter.addEventListener('click', () => {
        abrirSecreto(`
            <div class="santa-letter">
                <p class="letter-head">Polo Norte · Diciembre</p>
                <h3>Querido Santa:</h3>
                <p>Este año me porté bien (casi siempre). No te voy a pedir nada,
                porque lo que más quería me lo diste antes de tiempo, y se llama Mariana.</p>
                <p>Solo te pido que la cuides, que nunca le falten risas, tacos de Beto
                ni abrazos míos. Y si te sobra espacio en el trineo, tráenos muchos
                días más como los nuestros.</p>
                <p class="letter-sign">Atentamente,<br>el niño más afortunado del mundo</p>
            </div>`);
    });
})();

// =========================================================
// 9. CALENDARIO DE ADVIENTO
// Cada puertita se abre en su día (hora de Ciudad de México)
// y se queda abierta después. Para cambiar una sorpresa, edita
// su línea en ADVIENTO. Tipos: mensaje, vale, reto, recuerdo.
// En "recuerdo", foto es el número de la foto en FOTOS.
// =========================================================
const ADVIENTO_ANIO = 2026;
const ADVIENTO_ZONA = 'America/Mexico_City';

const ADVIENTO = [
    /* 1 */ { tipo: 'mensaje', titulo: 'Empieza diciembre', texto: [
        'Hoy se abre la primera puertita de nuestro calendario. Cada día de este mes vas a encontrar algo detrás de una: un mensaje, un vale, un reto o un recuerdo nuestro.',
        'No se vale hacer trampa ni abrir las de mañana. Aunque, conociéndote, ya lo intentaste. Te amo, mi niña.'] },
    /* 2 */ { tipo: 'vale', titulo: 'Vale por una noche de películas', texto: 'Tú eliges la película navideña (aunque sea la más cursi del mundo). Yo pongo las cobijas, las palomitas y el hombro para que te recargues.', valido: 'cualquier noche fría' },
    /* 3 */ { tipo: 'recuerdo', foto: 1, texto: 'Empezamos el mes volviendo al principio. Cada vez que veo esta foto me acuerdo de lo bonito que es coleccionar primeras veces contigo.' },
    /* 4 */ { tipo: 'reto', titulo: 'Selfie sin filtro', texto: 'Mándame una selfie ahorita mismo, justo como estés: despeinada, en pijama, con cara de sueño. Te apuesto lo que quieras a que aun así me vas a encantar.' },
    /* 5 */ { tipo: 'mensaje', titulo: 'Cinco cosas que amo de ti', texto: [
        '1. Tu risa, que se contagia aunque no sepa de qué te ríes.',
        '2. Cómo me miras cuando crees que no me doy cuenta.',
        '3. Que conmigo puedes ser exactamente tú.',
        '4. Lo fuerte que eres, aunque a veces se te olvide.',
        '5. Que me hagas sentir en casa en cualquier lugar.'] },
    /* 6 */ { tipo: 'vale', titulo: 'Vale por unos tacos de Beto', texto: 'Porque hay amor en los tacos de Beto, y hoy invito yo. Pide los que quieras, sin culpa y con extra salsa.', valido: 'cuando se te antojen' },
    /* 7 */ { tipo: 'reto', titulo: 'Nuestra canción del día', texto: 'Elige una canción que te recuerde a nosotros y mándamela. Hoy la voy a escuchar en repetición pensando en ti.' },
    /* 8 */ { tipo: 'recuerdo', foto: 8, texto: 'De todas las casualidades del mundo, coincidir contigo es mi favorita.' },
    /* 9 */ { tipo: 'mensaje', titulo: 'Un poema chiquito', texto: [
        'Afuera hace frío,<br>adentro no tanto,<br>porque traigo en el pecho<br>tu nombre y tu encanto.',
        'Que caiga la nieve,<br>que apaguen la luz,<br>mi calor favorito<br>siempre vas a ser tú.'] },
    /* 10 */ { tipo: 'vale', titulo: 'Vale por un masaje', texto: 'Veinte minutos de masaje en la espalda, en los pies o donde tú digas. Sin quejarme de que ya me cansé (bueno, casi sin quejarme).', valido: 'después de un día pesado' },
    /* 11 */ { tipo: 'reto', titulo: 'Tres te amo', texto: 'Hoy antes de dormir tienes que decirme "te amo" tres veces. Yo llevo la cuenta, y si te equivocas empezamos de nuevo.' },
    /* 12 */ { tipo: 'mensaje', titulo: 'Si fueras un adorno', texto: [
        'Si fueras un adorno del árbol, serías la esfera que todos miran primero, la que brilla más cuando se apagan las luces.',
        'Y yo sería el gancho chiquito que nadie ve, pero que no te suelta por nada del mundo.'] },
    /* 13 */ { tipo: 'vale', titulo: 'Vale por un día a tu manera', texto: 'Hoy tú decides todo: a dónde vamos, qué comemos, qué vemos. Yo solo digo "sí, mi amor".', valido: 'un día completo' },
    /* 14 */ { tipo: 'recuerdo', foto: 6, texto: 'A mitad de mes, un recordatorio importante: los mejores planes siempre terminan en comida contigo.' },
    /* 15 */ { tipo: 'reto', titulo: 'Retrato de tu novio', texto: 'Dibújame. Sí, aunque salga chueco, aunque parezca papa. Mándame una foto del dibujo, porque va directo a mi colección de tesoros.' },
    /* 16 */ { tipo: 'recuerdo', foto: 12, texto: 'Hoy empiezan las posadas. Gracias por regalarme nuestra primera, y por todas las que nos faltan juntos.' },
    /* 17 */ { tipo: 'vale', titulo: 'Vale por un chocolate caliente', texto: 'Hecho por mí, con canela y bombones, servido en la taza que tú elijas. Incluye abrazo mientras se enfría.', valido: 'en una tarde fría' },
    /* 18 */ { tipo: 'mensaje', titulo: 'Lo que le pido al año nuevo', texto: [
        'Que sigas riéndote así de fuerte. Que nunca te falte nada de lo que te hace feliz. Que tengamos más viajes, más comidas, más tonterías y más pláticas hasta tarde.',
        'Y que todo eso me toque vivirlo a tu lado.'] },
    /* 19 */ { tipo: 'reto', titulo: 'Tres planes para el próximo año', texto: 'Escribe en un papelito tres cosas que quieras que hagamos juntos el próximo año. Dóblalo y guárdalo bien. No me lo enseñes: lo vamos a abrir juntos el 31.' },
    /* 20 */ { tipo: 'vale', titulo: 'Vale por una cita sorpresa', texto: 'Yo planeo todo y no te digo nada. Tú solo te arreglas (aunque así como estás ya te ves preciosa) y te dejas llevar.', valido: 'cuando quieras' },
    /* 21 */ { tipo: 'mensaje', titulo: 'Hoy es 21', texto: [
        'Un 21 empezó lo nuestro, y hoy, 21 de diciembre, cumplimos 29 meses juntos. Son <strong>883 días</strong> eligiéndote, y los volvería a elegir todos.',
        'Feliz mesiversario, mi amor. Gracias por cada uno de esos días.'], corazones: true },
    /* 22 */ { tipo: 'recuerdo', foto: 16, texto: 'Ya casi es Navidad, y no se me ocurre mejor lugar para pasarla que este.' },
    /* 23 */ { tipo: 'vale', titulo: 'Vale por envolver regalos juntos', texto: 'Yo pongo la cinta, las tijeras y las ganas. Tú pones la paciencia cuando me quede chueco el moño.', valido: 'antes de Navidad' },
    /* 24 */ { tipo: 'mensaje', titulo: 'Nochebuena', texto: [
        'Mi amor: esta noche todos hablan de regalos, de luces y de cenas. Yo solo puedo pensar en lo afortunado que soy de tenerte.',
        'Gracias por quererme como me quieres, por aguantar mis locuras y por hacer que hasta los días normales se sientan especiales.',
        'Esta noche brindo por ti, por nosotros y por todo lo que todavía nos falta vivir.'], firma: 'Tuyo, hoy y siempre' },
    /* 25 */ { tipo: 'vale', titulo: '¡Feliz Navidad!', texto: 'Mi regalo de hoy: un abrazo larguísimo, de esos que no se acaban cuando uno quiere soltarse. Ven a cobrarlo.', valido: 'hoy y todos los días', corazones: true },
    /* 26 */ { tipo: 'reto', titulo: 'Día de cobijas', texto: 'Hoy toca recalentado y descanso. El reto es no salir de las cobijas hasta mediodía... juntos, de preferencia.' },
    /* 27 */ { tipo: 'vale', titulo: 'Vale por un desayuno en la cama', texto: 'Café o chocolate, pan dulce y lo que se te antoje, servido en la cama por tu mesero personal.', valido: 'un domingo cualquiera' },
    /* 28 */ { tipo: 'vale', titulo: '¡Inocente palomita!', texto: 'Hoy no hay sorpresa... Mentira. Hoy es Día de los Inocentes, y por haber caído te toca un beso doble. Otro más si pones cara de enojada.', valido: 'solo si caíste' },
    /* 29 */ { tipo: 'recuerdo', foto: 13, texto: 'A punto de terminar el año, lo único que tengo es gratitud por todos los suspiros que me has sacado.' },
    /* 30 */ { tipo: 'mensaje', titulo: 'Gracias por este año', texto: [
        'Gracias por cada día de este año: por los buenos, que fueron muchísimos, y por los difíciles, que fueron más ligeros porque estabas tú.',
        'Si el próximo año se parece aunque sea un poquito a lo que viví contigo en este, va a ser un gran año.'] },
    /* 31 */ { tipo: 'mensaje', titulo: 'La última puertita', texto: [
        'Llegamos al final del calendario, pero no al final de nada. ¿Te acuerdas del papelito del día 19? Hoy es el día de sacarlo y leerlo juntos.',
        'Prometo que vamos a cumplir esos tres planes y muchos más. Feliz año nuevo, mi amor. Nos vemos a las doce, con un beso.'], firma: 'Te amo, Mariana', corazones: true },
];

(function calendarioDeAdviento() {
    const grid = document.getElementById('advent-grid');
    if (!grid) return;

    const ICONOS = { mensaje: '💌', vale: '🎟️', reto: '⭐', recuerdo: '📷' };
    const GUARDADO = 'adviento-abiertas-' + ADVIENTO_ANIO;
    const hint = document.getElementById('advent-hint');
    const progreso = document.getElementById('advent-progress');
    const toast = document.getElementById('advent-toast');

    // Fecha de hoy en Ciudad de México, sin importar dónde esté el teléfono
    function hoyEnMexico() {
        const partes = new Intl.DateTimeFormat('en-CA', {
            timeZone: ADVIENTO_ZONA, year: 'numeric', month: 'numeric', day: 'numeric'
        }).formatToParts(new Date());
        const v = (t) => Number(partes.find(p => p.type === t).value);
        return { anio: v('year'), mes: v('month'), dia: v('day') };
    }
    const hoy = hoyEnMexico();
    const esDiciembre = hoy.anio === ADVIENTO_ANIO && hoy.mes === 12;
    const yaPaso = hoy.anio > ADVIENTO_ANIO;
    const desbloqueada = (n) => yaPaso || (esDiciembre && hoy.dia >= n);
    const esHoy = (n) => esDiciembre && hoy.dia === n;

    function leerAbiertas() {
        try { return new Set(JSON.parse(localStorage.getItem(GUARDADO) || '[]')); }
        catch (e) { return new Set(); }
    }
    const abiertas = leerAbiertas();
    function guardarAbiertas() {
        try { localStorage.setItem(GUARDADO, JSON.stringify([...abiertas])); } catch (e) { /* sin memoria, no pasa nada */ }
    }

    function contenido(n) {
        const s = ADVIENTO[n - 1];
        const fecha = `${n} de diciembre`;
        if (s.tipo === 'vale') return `
            <div class="coupon">
                <p class="eyebrow">Día ${n} · un vale para ti</p>
                <h3>${s.titulo}</h3>
                <p class="quote">"${s.texto}"</p>
                <dl>
                    <div><dt>Para</dt><dd>Mariana</dd></div>
                    <div><dt>Válido</dt><dd>${s.valido}</dd></div>
                    <div><dt>Canjes</dt><dd>1 (o 2)</dd></div>
                </dl>
            </div>`;
        if (s.tipo === 'reto') return `
            <div class="challenge">
                <span class="challenge-star" aria-hidden="true">⭐</span>
                <p class="eyebrow">Reto del día ${n}</p>
                <h3>${s.titulo}</h3>
                <p>${s.texto}</p>
                <p class="challenge-foot">Cuando lo cumplas, mándame un "reto cumplido"&nbsp;✓</p>
            </div>`;
        if (s.tipo === 'recuerdo') {
            const foto = FOTOS[s.foto - 1];
            return `
            <div class="memory">
                <p class="eyebrow">Día ${n} · un recuerdo</p>
                <figure class="polaroid">
                    <img src="${foto.src}" alt="${foto.texto}">
                    <figcaption><span class="num">Nº ${String(s.foto).padStart(2, '0')}</span>${foto.texto}</figcaption>
                </figure>
                <p class="memory-text">${s.texto}</p>
            </div>`;
        }
        return `
            <div class="santa-letter">
                <p class="letter-head">${fecha}</p>
                <h3>${s.titulo}</h3>
                ${s.texto.map(t => `<p>${t}</p>`).join('')}
                <p class="letter-sign">${s.firma || 'Con todo mi amor'}</p>
            </div>`;
    }

    let toastTimer;
    function avisar(texto) {
        toast.textContent = texto;
        toast.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
    }

    function pintarProgreso() {
        const disponibles = ADVIENTO.filter((_, i) => desbloqueada(i + 1)).length;
        if (!disponibles) { progreso.textContent = ''; return; }
        const n = [...abiertas].filter(d => desbloqueada(d)).length;
        progreso.textContent = n >= 31 ? 'Abriste las 31 puertitas. Las 31 eran para decirte lo mismo: te amo.'
            : `Llevas ${n} de ${disponibles} ${disponibles === 1 ? 'puertita abierta' : 'puertitas abiertas'}`;
    }

    if (yaPaso) hint.textContent = 'Todas las puertitas ya están abiertas. Puedes volver a leerlas cuando quieras.';
    else if (esDiciembre && hoy.dia === 31) hint.textContent = 'Hoy se abre la última puertita.';
    else if (esDiciembre) hint.textContent = `Hoy puedes abrir la puertita del ${hoy.dia}. Mañana habrá otra.`;
    else hint.textContent = 'Las puertitas se abren una por día, a partir del 1 de diciembre.';

    ADVIENTO.forEach((s, i) => {
        const n = i + 1;
        const li = document.createElement('li');
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `door c${(i * 7) % 4 + 1}`;
        if (n === 25) btn.classList.add('big');
        if (!desbloqueada(n)) btn.classList.add('locked');
        if (esHoy(n)) btn.classList.add('today');
        if (abiertas.has(n) && desbloqueada(n)) btn.classList.add('opened');
        btn.setAttribute('aria-label', desbloqueada(n)
            ? `Día ${n} de diciembre: abrir sorpresa` : `Día ${n} de diciembre: todavía cerrada`);
        btn.innerHTML = `
            <span class="door-inside" aria-hidden="true">${ICONOS[s.tipo]}</span>
            <span class="door-front" aria-hidden="true">
                <span class="door-num">${n}</span>
                <span class="door-lock">${desbloqueada(n) ? (esHoy(n) ? 'hoy' : '') : '❄'}</span>
            </span>`;
        btn.addEventListener('click', () => {
            if (!desbloqueada(n)) {
                btn.classList.remove('nope');
                void btn.offsetWidth;
                btn.classList.add('nope');
                const falta = esDiciembre ? n - hoy.dia : null;
                avisar(falta === 1 ? 'Esta se abre mañana. Paciencia, mi amor ❤'
                    : `Esta puertita se abre el ${n} de diciembre. Paciencia, mi amor ❤`);
                return;
            }
            const yaEstaba = btn.classList.contains('opened');
            btn.classList.add('opened');
            abiertas.add(n);
            guardarAbiertas();
            pintarProgreso();
            setTimeout(() => {
                abrirSecreto(contenido(n));
                if (s.corazones) lluviaDeCorazones();
            }, yaEstaba || reduceMotion ? 0 : 650);
        });
        li.appendChild(btn);
        grid.appendChild(li);
    });
    pintarProgreso();

    // En diciembre, la esfera invita a abrir la puertita de hoy
    const cuenta = document.getElementById('countdown');
    if (cuenta && esDiciembre) {
        cuenta.insertAdjacentHTML('beforeend',
            `<a class="advent-link" href="#adviento">🎁 Abre la puertita de hoy</a>`);
    }
})();
