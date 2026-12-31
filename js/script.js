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

// =========================================================
// UVAS: los doce deseos de las doce campanadas.
// Edita cualquier línea para cambiar lo que dice cada uva.
// =========================================================
const UVAS = [
    'Enero: que empecemos el año abrazados, como terminamos este.',
    'Febrero: un 14 de febrero que se nos olvide de lo bonito.',
    'Marzo: muchas tardes de no hacer nada, juntos.',
    'Abril: reírnos hasta que nos duela la panza.',
    'Mayo: una escapada, aunque sea de un día.',
    'Junio: que nunca nos falten los tacos de tripita.',
    'Julio: festejar nuestros tres años como se merecen.',
    'Agosto: aprender algo nuevo los dos.',
    'Septiembre: un grito de independencia con mucho amor.',
    'Octubre: otro Halloween disfrazados de lo que tú quieras.',
    'Noviembre: cuidarnos mucho, sobre todo en los días difíciles.',
    'Diciembre: llegar al próximo 31 más enamorados que hoy.',
];

// Las 12:00 del 1 de enero de 2027 en Ciudad de México (UTC-6)
const MEDIANOCHE = new Date('2027-01-01T06:00:00Z');

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isNarrow = window.innerWidth < 700;

// --- 1. CONFETI DORADO ---
(function confeti() {
    const snow = document.getElementById('snow');
    if (!snow || reduceMotion) return;
    const colores = ['#E8C27A', '#F6E7C1', '#F2A7BD', '#C9CEDF', '#FFD36E'];
    const count = isNarrow ? 34 : 70;
    for (let i = 0; i < count; i++) {
        const f = document.createElement('span');
        f.className = 'flake' + (i % 3 === 0 ? ' dot' : '');
        const size = 4 + Math.random() * 5;
        f.style.width = `${size}px`;
        f.style.height = i % 3 === 0 ? `${size}px` : `${size * 0.45}px`;
        f.style.background = colores[i % colores.length];
        f.style.left = `${Math.random() * 100}vw`;
        f.style.opacity = `${0.4 + Math.random() * 0.5}`;
        f.style.animationDuration = `${10 + Math.random() * 12}s, ${2 + Math.random() * 3}s`;
        f.style.animationDelay = `${-Math.random() * 20}s, ${-Math.random() * 5}s`;
        snow.appendChild(f);
    }
})();

// --- 2. FUEGOS ARTIFICIALES ---
// Cada tanto explota uno en el cielo de la portada; a las 12:00 es una lluvia de ellos.
const fuegos = (function () {
    const canvas = document.getElementById('fireworks');
    if (!canvas || reduceMotion) return { lanzar() {}, fiesta() {} };
    const ctx = canvas.getContext('2d');
    const colores = ['#FFD36E', '#F6E7C1', '#F2A7BD', '#9FD8FF', '#FF8A8A', '#C7B6FF'];
    let w, h, dpr, chispas = [], cohetes = [], corriendo = false;

    function medir() {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        w = canvas.width = window.innerWidth * dpr;
        h = canvas.height = window.innerHeight * dpr;
    }
    medir();
    window.addEventListener('resize', medir);

    function lanzar(x, y) {
        x = x ?? w * (0.15 + Math.random() * 0.7);
        y = y ?? h * (0.12 + Math.random() * 0.3);
        cohetes.push({ x, y: h, tx: x, ty: y, vy: -(h - y) / 45, color: colores[Math.floor(Math.random() * colores.length)] });
        arrancar();
    }
    function explotar(c) {
        const n = 60 + Math.floor(Math.random() * 40);
        const fuerza = (2 + Math.random() * 2.5) * dpr;
        for (let i = 0; i < n; i++) {
            const ang = (Math.PI * 2 * i) / n;
            const v = fuerza * (0.6 + Math.random() * 0.5);
            chispas.push({ x: c.x, y: c.ty, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, vida: 1, color: c.color });
        }
    }
    function cuadro() {
        ctx.globalCompositeOperation = 'destination-out';
        ctx.fillStyle = 'rgba(0,0,0,0.22)';
        ctx.fillRect(0, 0, w, h);
        ctx.globalCompositeOperation = 'lighter';
        cohetes = cohetes.filter(c => {
            c.y += c.vy;
            ctx.fillStyle = c.color;
            ctx.fillRect(c.x - dpr, c.y, 2 * dpr, 6 * dpr);
            if (c.y <= c.ty) { explotar(c); return false; }
            return true;
        });
        chispas = chispas.filter(p => {
            p.x += p.vx; p.y += p.vy;
            p.vx *= 0.975; p.vy = p.vy * 0.975 + 0.04 * dpr;
            p.vida -= 0.012;
            ctx.globalAlpha = Math.max(p.vida, 0);
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, 1.6 * dpr, 0, Math.PI * 2);
            ctx.fill();
            return p.vida > 0;
        });
        ctx.globalAlpha = 1;
        if (chispas.length || cohetes.length) requestAnimationFrame(cuadro);
        else { corriendo = false; ctx.clearRect(0, 0, w, h); }
    }
    function arrancar() {
        if (corriendo) return;
        corriendo = true;
        requestAnimationFrame(cuadro);
    }
    function fiesta(cuantos = 14) {
        for (let i = 0; i < cuantos; i++) setTimeout(() => lanzar(), i * 280);
    }
    // Uno de vez en cuando, mientras la portada está a la vista
    const portada = document.getElementById('inicio');
    let visible = true;
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(portada);
    setInterval(() => { if (visible && !document.hidden) lanzar(); }, 2600);
    setTimeout(() => lanzar(), 900);
    return { lanzar, fiesta };
})();

// --- 3. RELOJ DE LA PORTADA: CUENTA REGRESIVA A LAS 12 ---
(function relojDeMedianoche() {
    const digitos = document.getElementById('clock-digits');
    const etiqueta = document.getElementById('clock-label');
    const eyebrow = document.getElementById('portal-eyebrow');
    if (!digitos) return;
    const dos = (n) => String(n).padStart(2, '0');
    let festejado = false;

    function yaEs2027(primeraVez) {
        document.body.classList.add('happy-new-year');
        etiqueta.textContent = '¡Ya es 2027!';
        digitos.textContent = '00:00:00';
        eyebrow.textContent = 'El primer año nuevo del resto de nuestras vidas';
        if (!primeraVez) return;
        fuegos.fiesta(18);
        lluviaDeCorazones(['✨', '🥂', '❤', '🌟', '❤']);
    }

    function tic() {
        const falta = MEDIANOCHE - Date.now();
        if (falta <= 0) {
            if (!festejado) { festejado = true; yaEs2027(true); contador(); }
            return;
        }
        const s = Math.floor(falta / 1000);
        const horas = Math.floor(s / 3600);
        if (horas >= 48) {
            digitos.textContent = `${Math.ceil(falta / 86400000)} días`;
        } else {
            digitos.textContent = `${dos(horas)}:${dos(Math.floor(s / 60) % 60)}:${dos(s % 60)}`;
        }
        if (s < 12 && !reduceMotion) fuegos.lanzar();
        setTimeout(tic, 1000 - (Date.now() % 1000));
    }

    if (Date.now() >= MEDIANOCHE) { festejado = true; yaEs2027(false); }
    else tic();
})();

// --- 4. RELOJ: DÍAS JUNTOS ---
function contador() {
    const hoy = new Date();
    const dia = 1000 * 60 * 60 * 24;
    const inicio = new Date('2024-07-21T00:00:00');
    document.getElementById('counter-value').innerText = Math.floor((hoy - inicio) / dia);

    const el = document.getElementById('countdown');
    if (hoy < MEDIANOCHE) {
        el.innerHTML = 'Esta noche brindamos por nuestro <strong>tercer</strong> Año Nuevo juntos';
        return;
    }
    const diasDel2027 = Math.floor((hoy - MEDIANOCHE) / dia) + 1;
    el.innerHTML = diasDel2027 === 1
        ? '🎆 ¡Feliz 2027! Hoy es nuestro primer día del año juntos 🎆'
        : `Llevamos <strong>${diasDel2027}</strong> días del 2027 juntos`;
}
contador();

// --- 5. FOTOS ---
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
    const contadorFotos = document.getElementById('photo-count');
    if (contadorFotos) contadorFotos.innerText = FOTOS.length;
})();

// --- 6. APARICIÓN AL HACER SCROLL ---
const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

// En pantallas angostas, encuadra la azotea con la botella
const landscape = document.querySelector('.landscape');
if (landscape && isNarrow) landscape.setAttribute('viewBox', '560 0 640 520');

// --- 7. MÚSICA ---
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

// "Brindemos" también enciende la música y lanza un cohete
document.getElementById('enter-btn').addEventListener('click', () => {
    if (musica.paused) toggleMusica();
    fuegos.lanzar();
});

// =========================================================
// SECRETOS DE AÑO NUEVO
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

// Lluvia de corazones (la usan el brindis y algunos días del calendario)
function lluviaDeCorazones(simbolos = ['❤', '♥', '❤', '✦']) {
    const hearts = document.getElementById('hearts');
    if (!hearts || reduceMotion) return;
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

// --- 8. LA BOTELLA DE CHAMPAÑA ---
// 5 toques: se agita, y al quinto salta el corcho. Dentro estamos nosotros.
(function botella() {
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
        const r = gift.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        fuegos.lanzar((r.left + r.width / 3) * dpr, Math.max(r.top - 160, 40) * dpr);
        setTimeout(() => {
            abrirSecreto(`
                <figure class="polaroid gift-photo">
                    <img src="img/foto-regalo.jpg" alt="Nosotros, brindando por otro año">
                    <figcaption><span class="num">Nº 00 · brindis</span>Destapaste la champaña antes de las doce... pero contigo siempre hay algo que celebrar</figcaption>
                </figure>`);
        }, 800);
        setTimeout(() => { gift.classList.remove('open', 'shake'); toques = 0; }, 4000);
    });
})();

// --- 9. EL BRINDIS ---
// Chocar las copas deja caer corazones y un vale por el beso de las doce.
(function brindis() {
    const copas = document.getElementById('mistletoe');
    if (!copas) return;
    copas.addEventListener('click', () => {
        copas.classList.remove('kissed');
        void copas.offsetWidth;
        copas.classList.add('kissed');
        lluviaDeCorazones(['❤', '✨', '❤', '🥂']);
        setTimeout(() => {
            abrirSecreto(`
                <div class="coupon">
                    <p class="eyebrow">Chin, chin</p>
                    <h3>Vale por el beso de las doce</h3>
                    <p class="quote">"Cuando suene la última campanada no quiero ver los fuegos artificiales. Quiero verte a ti."</p>
                    <dl>
                        <div><dt>Para</dt><dd>Mariana</dd></div>
                        <div><dt>Válido</dt><dd>00:00 en punto</dd></div>
                        <div><dt>Y luego</dt><dd>todo el año</dd></div>
                    </dl>
                </div>`);
        }, 900);
    });
})();

// --- 10. LA CARTA PARA EL 2027 ---
(function cartaAlAnio() {
    const letter = document.getElementById('letter');
    if (!letter) return;
    letter.addEventListener('click', () => {
        abrirSecreto(`
            <div class="santa-letter">
                <p class="letter-head">Ábrase el 31 de diciembre · 2026</p>
                <h3>Querido 2027:</h3>
                <p>Te tocó una tarea fácil: el 2026 ya te dejó la vara muy alta, porque fue el año en que
                la quise más que nunca. No te pido que lo superes, solo que no me la quites de al lado.</p>
                <p>Tráenos viajes, risas, tacos de tripita, tardes de flojera y muchos abrazos. Y si
                vienen días difíciles, que nos encuentren juntos.</p>
                <p class="letter-sign">Atentamente,<br>el hombre más afortunado del mundo</p>
            </div>`);
    });
})();

// --- 11. LAS DOCE UVAS ---
(function doceUvas() {
    const cont = document.getElementById('grapes');
    const deseo = document.getElementById('grape-wish');
    const hint = document.getElementById('grapes-hint');
    if (!cont) return;
    const comidas = new Set();
    UVAS.forEach((texto, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'grape';
        b.style.setProperty('--i', i);
        b.setAttribute('aria-label', `Uva ${i + 1}`);
        b.innerHTML = `<span>${i + 1}</span>`;
        b.addEventListener('click', () => {
            b.classList.add('eaten');
            comidas.add(i);
            deseo.textContent = texto;
            deseo.classList.remove('pop');
            void deseo.offsetWidth;
            deseo.classList.add('pop');
            if (comidas.size === UVAS.length) {
                hint.textContent = '¡Doce de doce! Ahora sí, que se nos cumplan todos.';
                lluviaDeCorazones(['🍇', '❤', '✨', '❤']);
            } else {
                hint.textContent = `Llevas ${comidas.size} de 12 uvas.`;
            }
        });
        cont.appendChild(b);
    });
})();

// =========================================================
// 9. CALENDARIO DE ADVIENTO
// Cada puertita se abre en su día (hora de Ciudad de México)
// y se queda abierta después. Para cambiar una sorpresa, edita
// su línea en ADVIENTO. Tipos: mensaje, vale, reto y los
// especiales frasco, pregunta, sobres, pinata, rasca, contrato y deseos.
// =========================================================
const ADVIENTO_ANIO = 2026;
const ADVIENTO_ZONA = 'America/Mexico_City';

const ADVIENTO = [
    /* 1 */ { tipo: 'mensaje', titulo: 'Empieza diciembre', texto: [
        'Hoy se abre la primera puertita de nuestro calendario. Cada día de este mes vas a encontrar algo detrás de una: un mensaje, un vale, un reto o un recuerdo nuestro.',
        'No se vale hacer trampa ni abrir las de mañana. Aunque, conociéndote, ya lo intentaste. Te amo, mi niña.'] },
    /* 2 */ { tipo: 'vale', titulo: 'Vale por una noche de películas', texto: 'Tú eliges la película navideña (aunque sea la más cursi del mundo). Yo pongo las cobijas, las palomitas y el hombro para que te recargues.', valido: 'cualquier noche fría' },
    /* 3 */ { tipo: 'frasco', titulo: 'El frasco de razones', texto: 'Este frasco está lleno de razones por las que te amo. Toca el frasco para sacar una. Puedes sacar todas las que quieras, todos los días.' },
    /* 4 */ { tipo: 'reto', titulo: 'Selfie sin filtro', texto: 'Mándame una selfie ahorita mismo, justo como estés: despeinada, en pijama, con cara de sueño. Te apuesto lo que quieras a que aun así me vas a encantar.' },
    /* 5 */ { tipo: 'mensaje', titulo: 'Cinco cosas que amo de ti', texto: [
        '1. Tu risa, que se contagia aunque no sepa de qué te ríes.',
        '2. Cómo me miras cuando crees que no me doy cuenta.',
        '3. Que conmigo puedes ser exactamente tú.',
        '4. Lo fuerte que eres, aunque a veces se te olvide.',
        '5. Que me hagas sentir en casa en cualquier lugar.'] },
    /* 6 */ { tipo: 'vale', titulo: 'Vale por unos tacos de Beto', texto: 'Porque hay amor en los tacos de Beto, y hoy invito yo. Pide los que quieras, sin culpa y con extra salsa.', valido: 'cuando se te antojen' },
    /* 7 */ { tipo: 'reto', titulo: 'Nuestra canción del día', texto: 'Elige una canción que te recuerde a nosotros y mándamela. Hoy la voy a escuchar en repetición pensando en ti.' },
    /* 8 */ { tipo: 'pregunta', titulo: 'Preguntas para esta noche', texto: 'Hoy no hay regalo, hay plática. Contéstame estas tres preguntas en persona o por llamada, y yo te contesto las mismas:', preguntas: [
        '¿Qué fue lo primero que pensaste de mí?',
        'Si mañana pudiéramos despertar en cualquier lugar del mundo, ¿dónde sería?',
        '¿Qué es algo que nunca te he dicho que quieres escuchar?'] },
    /* 9 */ { tipo: 'mensaje', titulo: 'Un poema chiquito', texto: [
        'Afuera hace frío,<br>adentro no tanto,<br>porque traigo en el pecho<br>tu nombre y tu encanto.',
        'Que caiga la nieve,<br>que apaguen la luz,<br>mi calor favorito<br>siempre vas a ser tú.'] },
    /* 10 */ { tipo: 'vale', titulo: 'Vale por un masaje', texto: 'Veinte minutos de masaje en la espalda, en los pies o donde tú digas. Sin quejarme de que ya me cansé (bueno, casi sin quejarme).', valido: 'después de un día pesado' },
    /* 11 */ { tipo: 'reto', titulo: 'Tres te amo', texto: 'Hoy antes de dormir tienes que decirme "te amo" tres veces. Yo llevo la cuenta, y si te equivocas empezamos de nuevo.' },
    /* 12 */ { tipo: 'mensaje', titulo: 'Si fueras un adorno', texto: [
        'Si fueras un adorno del árbol, serías la esfera que todos miran primero, la que brilla más cuando se apagan las luces.',
        'Y yo sería el gancho chiquito que nadie ve, pero que no te suelta por nada del mundo.'] },
    /* 13 */ { tipo: 'vale', titulo: 'Vale por un día a tu manera', texto: 'Hoy tú decides todo: a dónde vamos, qué comemos, qué vemos. Yo solo digo "sí, mi amor".', valido: 'un día completo' },
    /* 14 */ { tipo: 'sobres', titulo: 'Ábrelo cuando…', texto: 'Cuatro sobres para los días que los necesites. Puedes abrirlos hoy, o guardarlos para el momento justo.', sobres: [
        { para: 'estés triste', texto: 'Aquí estoy. No tienes que estar bien todo el tiempo. Llámame, aunque no quieras hablar: me quedo contigo en silencio el tiempo que haga falta.' },
        { para: 'me extrañes', texto: 'Yo también te estoy extrañando, te lo prometo. Cierra los ojos y piensa en el último abrazo que te di. Ese abrazo te lo debo doble la próxima vez.' },
        { para: 'no puedas dormir', texto: 'Respira despacio. Imagina que estoy a tu lado, jugando con tu cabello. Mañana va a ser un buen día, y yo voy a estar en él.' },
        { para: 'estés enojada conmigo', texto: 'Seguramente tienes razón (casi siempre la tienes). Perdóname. Te amo incluso cuando me miras feo, y prometo arreglarlo con tacos y abrazos.' }] },
    /* 15 */ { tipo: 'reto', titulo: 'Retrato de tu novio', texto: 'Dibújame. Sí, aunque salga chueco, aunque parezca papa. Mándame una foto del dibujo, porque va directo a mi colección de tesoros.' },
    /* 16 */ { tipo: 'pinata', titulo: '¡Hoy empiezan las posadas!', texto: 'Dale, dale, dale, no pierdas el tino… Toca la piñata hasta romperla.', premio: 'Vale por ir juntos a una posada este año: ponche, pastorela, villancicos y tú pidiendo posada en mi corazón (aunque ya vives ahí).' },
    /* 17 */ { tipo: 'vale', titulo: 'Vale por un chocolate caliente', texto: 'Hecho por mí, con canela y bombones, servido en la taza que tú elijas. Incluye abrazo mientras se enfría.', valido: 'en una tarde fría' },
    /* 18 */ { tipo: 'mensaje', titulo: 'Lo que le pido al año nuevo', texto: [
        'Que sigas riéndote así de fuerte. Que nunca te falte nada de lo que te hace feliz. Que tengamos más viajes, más comidas, más tonterías y más pláticas hasta tarde.',
        'Y que todo eso me toque vivirlo a tu lado.'] },
    /* 19 */ { tipo: 'reto', titulo: 'Tres planes para el próximo año', texto: 'Escribe en un papelito tres cosas que quieras que hagamos juntos el próximo año. Dóblalo y guárdalo bien. No me lo enseñes: lo vamos a abrir juntos el 31.' },
    /* 20 */ { tipo: 'vale', titulo: 'Vale por una cita sorpresa', texto: 'Yo planeo todo y no te digo nada. Tú solo te arreglas (aunque así como estás ya te ves preciosa) y te dejas llevar.', valido: 'cuando quieras' },
    /* 21 */ { tipo: 'mensaje', titulo: 'Hoy es 21', texto: [
        'Un 21 empezó lo nuestro, y hoy, 21 de diciembre, cumplimos 29 meses juntos. Son <strong>883 días</strong> eligiéndote, y los volvería a elegir todos.',
        'Feliz mesiversario, mi amor. Gracias por cada uno de esos días.'], corazones: true },
    /* 22 */ { tipo: 'rasca', titulo: 'Rasca y gana', texto: 'Raspa con el dedo la parte dorada para descubrir tu premio. Spoiler: todos los boletos ganan.', premio: 'Una cena a la luz de las velas, cocinada por mí', detalle: 'Música, postre y cero celulares incluidos.' },
    /* 23 */ { tipo: 'vale', titulo: 'Vale por envolver regalos juntos', texto: 'Yo pongo la cinta, las tijeras y las ganas. Tú pones la paciencia cuando me quede chueco el moño.', valido: 'antes de Navidad' },
    /* 24 */ { tipo: 'mensaje', titulo: 'Nochebuena', texto: [
        'Mi amor: esta noche todos hablan de regalos, de luces y de cenas. Yo solo puedo pensar en lo afortunado que soy de tenerte.',
        'Gracias por quererme como me quieres, por aguantar mis locuras y por hacer que hasta los días normales se sientan especiales.',
        'Esta noche brindo por ti, por nosotros y por todo lo que todavía nos falta vivir.'], firma: 'Tuyo, hoy y siempre' },
    /* 25 */ { tipo: 'vale', titulo: '¡Feliz Navidad!', texto: 'Mi regalo de hoy: un abrazo larguísimo, de esos que no se acaban cuando uno quiere soltarse. Ven a cobrarlo.', valido: 'hoy y todos los días', corazones: true },
    /* 26 */ { tipo: 'reto', titulo: 'Día de cobijas', texto: 'Hoy toca recalentado y descanso. El reto es no salir de las cobijas hasta mediodía... juntos, de preferencia.' },
    /* 27 */ { tipo: 'vale', titulo: 'Vale por un desayuno en la cama', texto: 'Café o chocolate, pan dulce y lo que se te antoje, servido en la cama por tu mesero personal.', valido: 'un domingo cualquiera' },
    /* 28 */ { tipo: 'vale', titulo: '¡Inocente palomita!', texto: 'Hoy no hay sorpresa... Mentira. Hoy es Día de los Inocentes, y por haber caído te toca un beso doble. Otro más si pones cara de enojada.', valido: 'solo si caíste' },
    /* 29 */ { tipo: 'contrato', titulo: 'Contrato de novios para el próximo año', texto: 'Antes de que termine el año, hay que dejar las cosas por escrito. Lee con cuidado y firma abajo.', clausulas: [
        'Ella tiene derecho a robarse las cobijas. Él tiene derecho a quejarse, pero no a recuperarlas.',
        'Los abrazos no tienen límite diario.',
        'Toda pelea se termina antes de dormir, de preferencia con un beso.',
        'La última papa, el último taco y el último pedazo de pastel se comparten.',
        'Él se compromete a hacerla reír por lo menos una vez al día.',
        'Este contrato se renueva solo, cada año, para siempre.'] },
    /* 30 */ { tipo: 'mensaje', titulo: 'Gracias por este año', texto: [
        'Gracias por cada día de este año: por los buenos, que fueron muchísimos, y por los difíciles, que fueron más ligeros porque estabas tú.',
        'Si el próximo año se parece aunque sea un poquito a lo que viví contigo en este, va a ser un gran año.'] },
    /* 31 */ { tipo: 'deseos', titulo: 'Mis tres deseos para el año nuevo', texto: 'Esta noche voy a pedir tres deseos, y los tres son contigo. Toca cada estrella para descubrirlos.', espera: 'Esta noche voy a pedir tres deseos, y los tres son contigo. Las estrellas se encienden a las 12:00 de la noche. Vuelve a esta puertita cuando empiece el año.',
        // Las 00:00 del 1 de enero en Ciudad de México (UTC-6)
        desbloqueo: '2027-01-01T06:00:00Z', deseos: [
        { titulo: 'Un año más, juntos', texto: 'Deseo empezar este nuevo año de tu mano, queriéndonos y amándonos cada día.' },
        { titulo: 'Un pueblito mágico', texto: 'Deseo que hagamos un viaje juntos a un pueblito mágico, a perdernos por sus calles y volver con mil recuerdos.' },
        { titulo: 'Que nuestro amor crezca', texto: 'Deseo que nuestro joven amor, como un brote de planta, se nutra, crezca y madure, y que siga floreciendo por el resto de nuestras vidas.' }], final: [
        '¿Te acuerdas del papelito del día 19? Hoy es el día de sacarlo y leerlo juntos, para sumar tus tres planes a mis tres deseos.',
        'Feliz año nuevo, mi amor. Que este beso de las doce sea el primero de muchos años juntos.'], firma: 'Te amo, Mariana' },
];

// Razones del frasco (día 3)
const RAZONES = [
    'Porque tu risa me arregla cualquier día.',
    'Porque contigo hasta esperar en una fila es divertido.',
    'Porque me haces querer ser mejor.',
    'Porque me escuchas aunque te cuente lo mismo tres veces.',
    'Porque te ves preciosa recién despierta (aunque digas que no).',
    'Porque eres valiente, aunque a veces no lo sientas.',
    'Porque me cuidas sin que te lo pida.',
    'Porque tus abrazos tienen la medida exacta.',
    'Porque compartes tu comida conmigo (casi siempre).',
    'Porque contigo puedo ser yo, sin filtros.',
    'Porque haces que lo normal se sienta especial.',
    'Porque cuando me miras, me siento en casa.',
    'Porque eres la persona más bonita que conozco, por dentro y por fuera.',
    'Porque me aguantas mis chistes malos y hasta te ríes.',
    'Porque cada día contigo es mi favorito.',
    'Porque eres mi mejor amiga y mi novia al mismo tiempo.',
    'Porque me haces sentir afortunado sin hacer nada.',
    'Porque contigo el futuro se ve bonito.',
    'Porque sí. Porque eres tú. Porque siempre vas a ser tú.',
    'Porque te amo, y no me alcanzaría un frasco para explicarlo.',
];

(function calendarioDeAdviento() {
    const grid = document.getElementById('advent-grid');
    if (!grid) return;

    const ICONOS = { mensaje: '💌', vale: '🎟️', reto: '⭐', frasco: '🫙', pregunta: '💭', sobres: '✉️', pinata: '🪅', rasca: '🍀', contrato: '📜', deseos: '🌠' };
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
        if (s.tipo === 'frasco') return `
            <div class="special jar-card">
                <p class="eyebrow">Día ${n} · algo especial</p>
                <h3>${s.titulo}</h3>
                <p>${s.texto}</p>
                <button class="jar" id="jar" type="button" aria-label="Sacar una razón del frasco">
                    <span class="jar-lid" aria-hidden="true"></span>
                    <span class="jar-body" aria-hidden="true">❤ ♥ ❤<br>♥ ❤ ♥<br>❤ ♥ ❤</span>
                </button>
                <p class="jar-note" id="jar-note" aria-live="polite">Toca el frasco ✨</p>
                <p class="jar-count" id="jar-count"></p>
            </div>`;
        if (s.tipo === 'pregunta') return `
            <div class="special">
                <p class="eyebrow">Día ${n} · para platicar</p>
                <h3>${s.titulo}</h3>
                <p>${s.texto}</p>
                <ol class="questions">${s.preguntas.map(q => `<li>${q}</li>`).join('')}</ol>
                <p class="challenge-foot">Yo ya sé mis respuestas. Quiero escuchar las tuyas.</p>
            </div>`;
        if (s.tipo === 'sobres') return `
            <div class="special">
                <p class="eyebrow">Día ${n} · para guardar</p>
                <h3>${s.titulo}</h3>
                <p>${s.texto}</p>
                <div class="envelopes">${s.sobres.map((o, i) => `
                    <button class="envelope" type="button" data-i="${i}">
                        <span class="env-label">Ábrelo cuando<br><b>${o.para}</b></span>
                        <span class="env-text">${o.texto}</span>
                    </button>`).join('')}
                </div>
            </div>`;
        if (s.tipo === 'pinata') return `
            <div class="special">
                <p class="eyebrow">Día ${n} · posadas</p>
                <h3>${s.titulo}</h3>
                <p id="pinata-text">${s.texto}</p>
                <button class="pinata" id="pinata" type="button" aria-label="Pegarle a la piñata">🪅</button>
                <p class="pinata-hits" id="pinata-hits">0 de 7 golpes</p>
                <div class="pinata-prize" id="pinata-prize" hidden>
                    <p class="eyebrow">¡La rompiste!</p>
                    <p>${s.premio}</p>
                </div>
            </div>`;
        if (s.tipo === 'rasca') return `
            <div class="special">
                <p class="eyebrow">Día ${n} · boleto premiado</p>
                <h3>${s.titulo}</h3>
                <p>${s.texto}</p>
                <div class="scratch">
                    <div class="scratch-prize">
                        <span class="eyebrow">Ganaste</span>
                        <b>${s.premio}</b>
                        <small>${s.detalle}</small>
                    </div>
                    <canvas class="scratch-cover" id="scratch-cover" aria-label="Raspa aquí"></canvas>
                </div>
            </div>`;
        if (s.tipo === 'contrato') return `
            <div class="santa-letter contract">
                <p class="letter-head">${fecha} · documento oficial</p>
                <h3>${s.titulo}</h3>
                <p>${s.texto}</p>
                <ol>${s.clausulas.map(c => `<li>${c}</li>`).join('')}</ol>
                <div class="signatures">
                    <div><span class="sig">Tu novio</span><small>Firma de él</small></div>
                    <div><span class="sig" id="sig-ella"></span><small>Firma de ella</small></div>
                </div>
                <button class="sign-btn" id="sign-btn" type="button">Firmar ✍️</button>
                <span class="stamp" id="stamp" hidden>Aprobado ❤</span>
            </div>`;
        if (s.tipo === 'deseos') return `
            <div class="special wishes">
                <p class="eyebrow">Día ${n} · la última puertita</p>
                <h3>${s.titulo}</h3>
                <p id="wish-intro">${Date.now() < Date.parse(s.desbloqueo) ? s.espera : s.texto}</p>
                <p class="wish-countdown" id="wish-countdown" hidden></p>
                <div class="wish-stars">${s.deseos.map((d, i) => `
                    <button class="wish-star" type="button" data-i="${i}" aria-label="Descubrir el deseo ${i + 1}">★</button>`).join('')}
                </div>
                <ol class="wish-list">${s.deseos.map((d, i) => `
                    <li class="wish-item" id="wish-${i}" hidden>
                        <span class="eyebrow">Deseo ${i + 1}</span>
                        <b>${d.titulo}</b>
                        <span>${d.texto}</span>
                    </li>`).join('')}
                </ol>
                <div class="wish-final" id="wish-final" hidden>
                    ${s.final.map(t => `<p>${t}</p>`).join('')}
                    <p class="letter-sign">${s.firma}</p>
                </div>
            </div>`;
        return `
            <div class="santa-letter">
                <p class="letter-head">${fecha}</p>
                <h3>${s.titulo}</h3>
                ${s.texto.map(t => `<p>${t}</p>`).join('')}
                <p class="letter-sign">${s.firma || 'Con todo mi amor'}</p>
            </div>`;
    }

    // Partes interactivas de las sorpresas especiales
    function activar(s) {
        const $ = (id) => document.getElementById(id);
        if (s.tipo === 'frasco') {
            let bolsa = [];
            let sacadas = 0;
            $('jar').addEventListener('click', () => {
                if (!bolsa.length) bolsa = [...RAZONES].sort(() => Math.random() - 0.5);
                const jar = $('jar');
                jar.classList.remove('shake'); void jar.offsetWidth; jar.classList.add('shake');
                const nota = $('jar-note');
                nota.textContent = bolsa.pop();
                nota.classList.remove('pop'); void nota.offsetWidth; nota.classList.add('pop');
                sacadas++;
                $('jar-count').textContent = sacadas < RAZONES.length
                    ? `Razón ${sacadas} de ${RAZONES.length}… y las que no caben en el frasco`
                    : 'Ya las sacaste todas. Mañana se vuelve a llenar.';
            });
        }
        if (s.tipo === 'sobres') {
            secretContent.querySelectorAll('.envelope').forEach(env =>
                env.addEventListener('click', () => env.classList.toggle('open')));
        }
        if (s.tipo === 'pinata') {
            let golpes = 0;
            const pinata = $('pinata');
            pinata.addEventListener('click', () => {
                if (golpes >= 7) return;
                golpes++;
                pinata.classList.remove('hit'); void pinata.offsetWidth; pinata.classList.add('hit');
                $('pinata-hits').textContent = `${golpes} de 7 golpes`;
                if (golpes === 7) {
                    pinata.classList.add('broken');
                    setTimeout(() => { pinata.hidden = true; }, 700);
                    $('pinata-hits').textContent = '';
                    $('pinata-text').textContent = 'Ya se rompió la piñata… ¡y salió esto!';
                    $('pinata-prize').hidden = false;
                    lluviaDeCorazones(['🍬', '🍭', '🍊', '🥜', '❤', '🍬']);
                }
            });
        }
        if (s.tipo === 'rasca') {
            const canvas = $('scratch-cover');
            const ctx = canvas.getContext('2d');
            const r = { width: canvas.offsetWidth, height: canvas.offsetHeight };
            canvas.width = r.width; canvas.height = r.height;
            const g = ctx.createLinearGradient(0, 0, r.width, r.height);
            g.addColorStop(0, '#C9A24B'); g.addColorStop(0.5, '#F7D774'); g.addColorStop(1, '#B88A2E');
            ctx.fillStyle = g;
            ctx.fillRect(0, 0, r.width, r.height);
            ctx.fillStyle = 'rgba(90, 60, 10, 0.55)';
            ctx.font = '600 15px Outfit, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('✦ RASPA AQUÍ ✦', r.width / 2, r.height / 2 + 5);
            ctx.globalCompositeOperation = 'destination-out';
            ctx.fillStyle = '#000';
            let raspando = false, trazos = 0;
            const raspar = (e) => {
                if (!raspando) return;
                const b = canvas.getBoundingClientRect();
                ctx.beginPath();
                ctx.arc((e.clientX - b.left) * canvas.width / b.width, (e.clientY - b.top) * canvas.height / b.height, 24, 0, Math.PI * 2);
                ctx.fill();
                if (++trazos % 15 === 0) revisar();
            };
            const revisar = () => {
                const px = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
                let vacios = 0;
                for (let i = 3; i < px.length; i += 16) if (px[i] === 0) vacios++;
                if (vacios / (px.length / 16) > 0.45) {
                    canvas.classList.add('done');
                    lluviaDeCorazones();
                    raspando = false;
                    canvas.style.pointerEvents = 'none';
                }
            };
            canvas.addEventListener('pointerdown', (e) => { raspando = true; canvas.setPointerCapture(e.pointerId); raspar(e); });
            canvas.addEventListener('pointermove', raspar);
            canvas.addEventListener('pointerup', () => { raspando = false; revisar(); });
        }
        if (s.tipo === 'contrato') {
            $('sign-btn').addEventListener('click', () => {
                $('sig-ella').textContent = 'Mariana';
                $('sig-ella').classList.add('signed');
                $('sign-btn').hidden = true;
                $('stamp').hidden = false;
                lluviaDeCorazones();
            });
        }
        if (s.tipo === 'deseos') {
            const vistos = new Set();
            const abreEn = Date.parse(s.desbloqueo);
            const estrellas = secretContent.querySelectorAll('.wish-star');
            const reloj = $('wish-countdown');
            const bloqueadas = () => Date.now() < abreEn;
            // Antes de las doce: estrellas apagadas y cuenta regresiva
            if (bloqueadas()) {
                estrellas.forEach(st => { st.classList.add('locked'); st.setAttribute('aria-label', 'Se enciende a las 12:00 de la noche'); });
                reloj.hidden = false;
                const dos = (x) => String(x).padStart(2, '0');
                const tic = () => {
                    if (!reloj.isConnected) return clearInterval(timer);
                    const falta = abreEn - Date.now();
                    if (falta <= 0) {
                        clearInterval(timer);
                        reloj.textContent = '¡Feliz año nuevo! 🎆';
                        $('wish-intro').textContent = s.texto;
                        estrellas.forEach((st, i) => { st.classList.remove('locked'); st.setAttribute('aria-label', `Descubrir el deseo ${i + 1}`); });
                        lluviaDeCorazones(['🎆', '✨', '⭐', '❤', '🥂']);
                        return;
                    }
                    const seg = Math.floor(falta / 1000);
                    reloj.textContent = `Faltan ${dos(Math.floor(seg / 3600))}:${dos(Math.floor(seg / 60) % 60)}:${dos(seg % 60)}`;
                };
                const timer = setInterval(tic, 1000);
                tic();
            }
            estrellas.forEach(st => st.addEventListener('click', () => {
                if (bloqueadas()) {
                    st.classList.remove('nope'); void st.offsetWidth; st.classList.add('nope');
                    avisar('Todavía no, mi amor. Se encienden a las 12:00 ❤');
                    return;
                }
                const i = Number(st.dataset.i);
                if (vistos.has(i)) return;
                vistos.add(i);
                st.classList.add('lit');
                st.setAttribute('aria-label', `Deseo ${i + 1} descubierto`);
                const fugaz = document.createElement('span');
                fugaz.className = 'wish-fly';
                fugaz.textContent = '🌠';
                st.appendChild(fugaz);
                setTimeout(() => fugaz.remove(), 1400);
                $('wish-' + i).hidden = false;
                if (vistos.size === s.deseos.length) {
                    $('wish-intro').textContent = 'Los tres van volando hacia el año nuevo. Que se nos cumplan todos.';
                    $('wish-final').hidden = false;
                    lluviaDeCorazones(['✨', '⭐', '❤', '🌟', '❤']);
                }
            }));
        }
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
                activar(s);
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
