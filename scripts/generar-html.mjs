import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import Proyectos from '../js/Proyectos.js';
import { escapeHtml, safeExternalUrl } from '../js/html.js';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const data = JSON.parse(await readFile(resolve(root, 'data/datos.json'), 'utf8'));
const indexPath = resolve(root, 'index.html');
const siteUrl = 'https://jesusrldev.github.io/';

function fechaInicio(periodo = '') {
    const coincidencia = periodo.match(/(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?/);
    if (!coincidencia) return 0;

    const [, anio, mes = '01', dia = '01'] = coincidencia;
    return Number(anio) * 10000 + Number(mes) * 100 + Number(dia);
}

function renderExperiencia(experiencia = []) {
    const masRecientesPrimero = [...experiencia].sort((a, b) => {
        if (a.destacado !== b.destacado) {
            return a.destacado ? -1 : 1;
        }
        return fechaInicio(b.periodo) - fechaInicio(a.periodo);
    });

    return masRecientesPrimero.map((item, index) => `
        <article class="experience-card">
            <div class="experience-card-top">
                <span class="experience-mark" aria-hidden="true">${escapeHtml(item.empresa.slice(0, 1))}</span>
                <span class="experience-period">${escapeHtml(item.periodo)}</span>
            </div>
            <h4>${escapeHtml(item.cargo)}</h4>
            <p class="experience-company">${escapeHtml(item.empresa)}</p>
            <div class="experience-card-bottom">
                <span>${escapeHtml(item.ubicacion)}</span>
                <button class="detail-link" type="button" data-detail-target="detalle-experiencia-${index}">
                    Ver logros <span aria-hidden="true">→</span>
                </button>
            </div>
            <template class="detail-template" id="detalle-experiencia-${index}">
                <p class="detail-subtitle">${escapeHtml(item.empresa)} · ${escapeHtml(item.periodo)}</p>
                <ul class="detail-list">${(item.logros || []).map(logro => `<li>${escapeHtml(logro)}</li>`).join('')}</ul>
                ${item.sitio ? `<a class="detail-link detail-external" href="${escapeHtml(safeExternalUrl(item.sitio))}" target="_blank" rel="noopener noreferrer">Visitar sitio <span aria-hidden="true">↗</span></a>` : ''}
            </template>
        </article>`).join('');
}

function renderFormacion(formacion = []) {
    return formacion.map(item => `
        <article class="education-card">
            <img src="${escapeHtml(item.imagen)}" alt="" class="education-logo" width="120" height="100" loading="lazy">
            <div>
                <p class="eyebrow">TÍTULO PROFESIONAL</p>
                <h4>${escapeHtml(item.titulo)}</h4>
                <p class="education-institution">${escapeHtml(item.institucion)}</p>
                <span class="education-period">${escapeHtml(item.periodo)}</span>
            </div>
        </article>`).join('');
}

function renderHabilidades(habilidades = {}) {
    const metricas = (habilidades.metricas || []).map(item => `
        <span class="skill-chip">
            <strong>${escapeHtml(item.nombre)}</strong>
            <small>${escapeHtml(item.nivel)} · ${escapeHtml(String(item.proyectos))} ${item.proyectos === 1 ? 'proyecto' : 'proyectos'}</small>
        </span>`).join('');

    const categorias = [
        ['backend', 'Backend'],
        ['frontend', 'Frontend'],
        ['basesDeDatos', 'Bases de datos'],
        ['infraestructura', 'Infraestructura']
    ];

    const tarjetas = categorias.map(([clave, titulo]) => `
        <article class="skill-category">
            <h4>${titulo}</h4>
            <div class="skill-tags">
                ${(habilidades[clave] || []).map(item => `<span>${escapeHtml(item)}</span>`).join('')}
            </div>
        </article>`).join('');

    const dominios = (habilidades.dominios || []).map(item =>
        `<span>${escapeHtml(item)}</span>`
    ).join('');

    return `<section class="skill-metrics">
            <div class="subsection-heading">
                <h4>Competencias principales</h4>
                <span>Nivel y experiencia aplicada</span>
            </div>
            <div class="skill-metrics-grid">${metricas}</div>
        </section>
        <div class="skill-categories">${tarjetas}</div>
        <section class="domain-card">
            <h4>Áreas de experiencia</h4>
            <div class="domain-tags">${dominios}</div>
        </section>`;
}

function renderResumen(data) {
    const estadisticas = [
        [data.experiencia?.length || 0, 'Experiencias'],
        [data.proyectos?.length || 0, 'Proyectos'],
        [data.habilidades?.metricas?.length || 0, 'Competencias'],
        [data.formacion?.length || 0, 'Formación']
    ];

    return estadisticas.map(([valor, etiqueta], index) => `
        <article class="stat-card">
            <span class="stat-icon" aria-hidden="true">${['↗', '▧', '⌘', '✦'][index]}</span>
            <strong>${escapeHtml(String(valor)).padStart(2, '0')}</strong>
            <span>${etiqueta}</span>
        </article>`).join('');
}

function renderDestacados(proyectos = []) {
    const recientes = [...proyectos].sort((a, b) => {
        const anioA = Number(a.periodo.match(/\b\d{4}\b/g)?.at(-1) || 0);
        const anioB = Number(b.periodo.match(/\b\d{4}\b/g)?.at(-1) || 0);
        return anioB - anioA;
    });

    return recientes.slice(0, 2)
        .map((proyecto, index) => new Proyectos(proyecto).crearDestacado(index))
        .join('');
}

function renderSeoSchema(datos) {
    const personId = `${siteUrl}#jesus-ramirez-leon`;
    const websiteId = `${siteUrl}#website`;
    const pageId = `${siteUrl}#profile`;
    const projects = (datos.proyectos || []).map(item => new Proyectos(item));
    const image = safeExternalUrl('img/perfil.png');
    const skills = [
        ...(datos.habilidades?.metricas || []).map(item => item.nombre),
        ...(datos.habilidades?.backend || []),
        ...(datos.habilidades?.frontend || []),
        ...(datos.habilidades?.basesDeDatos || []),
        ...(datos.habilidades?.infraestructura || [])
    ];
    const projectWorks = projects.map(project => {
        const work = {
            '@type': 'CreativeWork',
            '@id': `${siteUrl}#${project.id}`,
            name: project.nombre,
            description: [project.descripcion, project.resultado].filter(Boolean).join(' '),
            image: safeExternalUrl(project.imagen),
            creator: { '@id': personId },
            isPartOf: { '@id': pageId },
            keywords: project.tecnologias
        };
        const url = safeExternalUrl(project.url);
        if (url) work.url = url;
        return work;
    });

    const schema = {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'WebSite',
                '@id': websiteId,
                url: siteUrl,
                name: 'Jesús Ramírez León | Desarrollador Full Stack',
                inLanguage: 'es-MX',
                publisher: { '@id': personId }
            },
            {
                '@type': 'ProfilePage',
                '@id': pageId,
                url: siteUrl,
                name: 'Jesús Ramírez León | Desarrollador Full Stack en Tehuacán',
                description: 'Desarrollador Full Stack en Tehuacán, Puebla. Portafolio de Jesús Ramírez León: sistemas empresariales, aplicaciones web y APIs con Java, Node.js y GraphQL.',
                inLanguage: 'es-MX',
                isPartOf: { '@id': websiteId },
                mainEntity: { '@id': personId },
                primaryImageOfPage: image,
                hasPart: { '@id': `${siteUrl}#proyectos` }
            },
            {
                '@type': 'Person',
                '@id': personId,
                name: 'Jesús Ramírez León',
                url: siteUrl,
                image,
                jobTitle: 'Desarrollador Full Stack',
                description: 'Desarrollador Full Stack en Tehuacán, Puebla, especializado en sistemas empresariales, aplicaciones web y APIs.',
                email: 'jesus.ramirez.leon.1@gmail.com',
                telephone: '+52 238 210 6985',
                address: {
                    '@type': 'PostalAddress',
                    addressLocality: 'Tehuacán',
                    addressRegion: 'Puebla',
                    addressCountry: 'MX'
                },
                sameAs: ['https://github.com/JesusRLdev'],
                knowsAbout: [...new Set(skills)],
                alumniOf: (datos.formacion || []).map(item => ({
                    '@type': 'EducationalOrganization',
                    name: item.institucion
                })),
                hasOccupation: {
                    '@type': 'Occupation',
                    name: 'Desarrollador Full Stack',
                    occupationLocation: {
                        '@type': 'City',
                        name: 'Tehuacán, Puebla, México'
                    },
                    skills: [...new Set(skills)].join(', ')
                }
            },
            {
                '@type': 'ItemList',
                '@id': `${siteUrl}#proyectos`,
                name: 'Proyectos de desarrollo de software de Jesús Ramírez León',
                itemListElement: projectWorks.map((project, index) => ({
                    '@type': 'ListItem',
                    position: index + 1,
                    item: { '@id': project['@id'] }
                }))
            },
            ...projectWorks
        ]
    };

    return `<script type="application/ld+json">\n${JSON.stringify(schema, null, 2).replace(/</g, '\\u003c')}\n</script>`;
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
html = reemplazarSeccion(html, 'SEO_SCHEMA', renderSeoSchema(data));
html = reemplazarSeccion(html, 'RESUMEN', renderResumen(data));
html = reemplazarSeccion(html, 'DESTACADOS', renderDestacados(data.proyectos));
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
