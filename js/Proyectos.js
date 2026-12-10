import { escapeHtml, safeExternalUrl } from './html.js';

export default class Proyectos {
    constructor(datos = {}) {
        this.nombre = datos.nombre ?? '';
        this.rol = datos.rol ?? '';
        this.periodo = datos.periodo ?? '';
        this.estado = datos.estado ?? '';
        this.problema = datos.problema ?? '';
        this.descripcion = datos.descripcion ?? '';
        this.resultado = datos.resultado ?? '';
        this.tecnologias = Array.isArray(datos.tecnologias)
            ? datos.tecnologias
            : (datos.tecnologias ? [datos.tecnologias] : []);
        this.imagen = datos.imagen || 'img/proyectos/default.png';
        this.imagenAlt = datos.imagenAlt || `Vista del proyecto ${this.nombre}`;
        this.url = datos.url ?? '';
        this.id = `proyecto-${this.nombre.normalize('NFD').replace(/\p{Diacritic}/gu, '')
            .toLocaleLowerCase('es').replace(/[^a-z0-9]+/g, '-')}`;
    }

    crearBadgesTecnologias() {
        return this.tecnologias
            .slice()
            .sort((a, b) => a.localeCompare(b, 'es'))
            .map(tecnologia => `<span>${escapeHtml(tecnologia)}</span>`)
            .join('');
    }

    crearEstado() {
        if (!this.estado) return '';

        const clase = {
            'En producción': 'status-live',
            'En uso': 'status-live',
            'Implementado': 'status-done',
            'Finalizado': 'status-done'
        }[this.estado] || 'status-default';

        return `<span class="project-status ${clase}">${escapeHtml(this.estado)}</span>`;
    }

    crearBoton() {
        const url = safeExternalUrl(this.url);
        if (!url) return '<span class="project-private">Proyecto privado</span>';

        return `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer"
            class="project-external">Visitar sitio <span aria-hidden="true">↗</span></a>`;
    }

    crearDetalle() {
        return `
            <template class="detail-template" id="detalle-${this.id}">
                ${this.problema ? `<section class="project-detail-block"><h3>El reto</h3><p>${escapeHtml(this.problema)}</p></section>` : ''}
                <section class="project-detail-block"><h3>La solución</h3><p>${escapeHtml(this.descripcion)}</p></section>
                ${this.resultado ? `<section class="project-detail-block"><h3>El resultado</h3><p>${escapeHtml(this.resultado)}</p></section>` : ''}
                <section class="project-detail-block"><h3>Tecnologías</h3><div class="detail-tags">${this.crearBadgesTecnologias()}</div></section>
            </template>`;
    }

    crearCard() {
        return `
            <article class="project-card" aria-label="${escapeHtml(this.nombre)}">
                <img src="${escapeHtml(this.imagen)}" class="project-image"
                    alt="${escapeHtml(this.imagenAlt)}"
                    width="800" height="450" loading="lazy">
                <div class="project-card-body">
                    <div class="project-card-heading">
                        <div>
                            <h4>${escapeHtml(this.nombre)}</h4>
                            <p>${escapeHtml(this.rol)}</p>
                        </div>
                        ${this.crearEstado()}
                    </div>
                    <div class="project-card-footer">
                        <button class="detail-link" type="button" data-detail-target="detalle-${this.id}">
                            Conocer el proyecto <span aria-hidden="true">→</span>
                        </button>
                        ${this.crearBoton()}
                    </div>
                </div>
                ${this.crearDetalle()}
            </article>`;
    }

    crearDestacado(indice) {
        return `
            <button class="featured-card" type="button" data-detail-target="detalle-${this.id}">
                <img src="${escapeHtml(this.imagen)}" alt="" width="800" height="450" loading="lazy">
                <span class="featured-overlay"></span>
                <span class="featured-copy">
                    <small>${escapeHtml(this.estado || 'Proyecto')} · 0${indice + 1}</small>
                    <strong>${escapeHtml(this.nombre)}</strong>
                    <span>${escapeHtml(this.rol)}</span>
                </span>
                <span class="featured-arrow" aria-hidden="true">↗</span>
            </button>
        `;
    }
}
