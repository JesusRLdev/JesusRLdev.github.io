import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import Proyectos from '../js/Proyectos.js';
import { escapeHtml } from '../js/html.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const data = JSON.parse(await readFile(resolve(root, 'data/datos.json'), 'utf8'));
const indexPath = resolve(root, 'index.html');

function renderExperiencia(experiencia = []) {
    const masRecientesPrimero = [...experiencia].sort((a, b) => {
        const anioA = Number(a.periodo.match(/\b\d{4}\b/)?.[0] || 0);
        const anioB = Number(b.periodo.match(/\b\d{4}\b/)?.[0] || 0);
        return anioB - anioA;
    });

    return masRecientesPrimero.map(item => `
        <article class="timeline-item">
            <span class="timeline-marker" aria-hidden="true"></span>
            <div class="timeline-content">
                <h3 class="h5 mb-1">${escapeHtml(item.cargo)}</h3>
                <p class="text-muted mb-2">
                    <strong>${escapeHtml(item.empresa)}</strong><br>
                    ${escapeHtml(item.periodo)}<br>
                    ${escapeHtml(item.ubicacion)}
                </p>
                <ul class="mb-0">${(item.logros || []).map(logro => `<li>${escapeHtml(logro)}</li>`).join('')}</ul>
            </div>
        </article>`).join('');
}

function renderFormacion(formacion = []) {
    return formacion.map(item => `
        <div class="col-md-12 mb-4">
            <article class="card h-100 shadow-sm border-0 text-center">
                <div class="card-body">
                    <img src="${escapeHtml(item.imagen)}" alt="" class="formacion-logo img-fluid mb-3" width="160" height="100" loading="lazy">
                    <h3 class="h5 card-title">${escapeHtml(item.titulo)}</h3>
                    <p class="text-muted mb-0">${escapeHtml(item.institucion)}<br>${escapeHtml(item.periodo)}</p>
                </div>
            </article>
        </div>`).join('');
}

function renderHabilidades(habilidades = {}) {
    const metricas = (habilidades.metricas || []).map(item => `
        <div class="col-sm-6 col-lg-3 mb-3">
            <article class="habilidad-metrica card h-100 border-0">
                <div class="card-body">
                    <div class="d-flex justify-content-between align-items-start gap-2">
                        <h3 class="h6 mb-2">${escapeHtml(item.nombre)}</h3>
                        <span class="badge bg-primary">${escapeHtml(item.nivel)}</span>
                    </div>
                    <p class="habilidad-proyectos mb-2">
                        <strong>${escapeHtml(String(item.proyectos))}</strong>
                        ${item.proyectos === 1 ? 'proyecto relacionado' : 'proyectos relacionados'}
                    </p>
                    <p class="small text-muted mb-0">${escapeHtml(item.evidencia)}</p>
                </div>
            </article>
        </div>`).join('');

    const categorias = [
        ['backend', 'Backend'],
        ['frontend', 'Frontend'],
        ['basesDeDatos', 'Bases de datos'],
        ['infraestructura', 'Infraestructura']
    ];

    const tarjetas = categorias.map(([clave, titulo]) => `
        <div class="col-md-6 col-lg-3 mb-4">
            <article class="card h-100 shadow-sm border-0">
                <div class="card-body">
                    <h3 class="h6 text-uppercase text-muted mb-3">${titulo}</h3>
                    ${(habilidades[clave] || []).map(item => `<span class="badge bg-light text-dark border me-1 mb-1">${escapeHtml(item)}</span>`).join('')}
                </div>
            </article>
        </div>`).join('');

    const dominios = (habilidades.dominios || []).map(item =>
        `<span class="badge bg-primary me-1 mb-1">${escapeHtml(item)}</span>`
    ).join('');

    return `<div class="col-12 mb-4">
            <article class="card shadow-sm border-0">
                <div class="card-body">
                    <h3 class="h5 text-center mb-1">Competencias principales</h3>
                    <p class="text-center text-muted small mb-4">Nivel declarado y respaldo de proyectos demostrables</p>
                    <div class="row">${metricas}</div>
                </div>
            </article>
        </div>
        ${tarjetas}
        <div class="col-12">
            <article class="card shadow-sm border-0">
                <div class="card-body">
                    <h3 class="h6 text-uppercase text-muted text-center mb-3">Dominios de experiencia</h3>
                    <div class="text-center">${dominios}</div>
                </div>
            </article>
        </div>`;
}

function reemplazarSeccion(html, nombre, contenido) {
    const inicio = `<!-- ${nombre}:INICIO -->`;
    const fin = `<!-- ${nombre}:FIN -->`;
    const patron = new RegExp(`(${inicio})[\\s\\S]*?(${fin})`);
    if (!patron.test(html)) {
        throw new Error(`No se encontró el marcador de la sección ${nombre} en index.html.`);
    }

    return html.replace(patron, (_, apertura, cierre) =>
        `${apertura}\n${contenido.trim().replace(/[ \t]+$/gm, '')}\n                    ${cierre}`
    );
}

let html = await readFile(indexPath, 'utf8');
html = reemplazarSeccion(html, 'EXPERIENCIA', renderExperiencia(data.experiencia));
html = reemplazarSeccion(html, 'HABILIDADES', renderHabilidades(data.habilidades));
html = reemplazarSeccion(html, 'FORMACION', renderFormacion(data.formacion));
html = reemplazarSeccion(
    html,
    'PROYECTOS',
    (data.proyectos || []).map(proyecto => new Proyectos(proyecto).crearCard()).join('')
);

await writeFile(indexPath, html);
console.log('HTML estático generado desde data/datos.json.');
