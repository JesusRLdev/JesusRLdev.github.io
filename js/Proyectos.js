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
        this.url = datos.url ?? '';
    }

    crearBadgesTecnologias() {
        if (!this.tecnologias.length) return '';

        return this.tecnologias
            .slice()
            .sort((a, b) => a.localeCompare(b, 'es'))
            .map(tecnologia =>
                `<span class="badge bg-light text-dark border me-1 mb-1">${escapeHtml(tecnologia)}</span>`
            )
            .join('');
    }

    crearEstado() {

        if (!this.estado) return '';

        const clase = {
            'En producción': 'success',
            'En uso': 'success',
            'Implementado': 'primary',
            'Finalizado': 'secondary'
        }[this.estado] || 'secondary';

        return `<span class="badge bg-${clase}">${escapeHtml(this.estado)}</span>`;
    }

    crearBoton() {

        const url = safeExternalUrl(this.url);

        if (!url) {
            return `
                <span class="badge bg-secondary mt-auto align-self-start">
                    Proyecto privado
                </span>
            `;
        }

        return `
            <a href="${escapeHtml(url)}"
               target="_blank"
               rel="noopener noreferrer"
               class="btn btn-primary mt-auto align-self-start">
                Ver proyecto
            </a>
        `;
    }

    crearCard() {

        return `
            <div class="col-lg-6 mb-4">

                <article class="card proyecto-card shadow-sm border-0 h-100"
                    aria-label="${escapeHtml(this.nombre)}">

                    <img
                        src="${escapeHtml(this.imagen)}"
                        class="card-img-top proyecto-card-img"
                        alt="Captura del proyecto ${escapeHtml(this.nombre)}"
                        width="800"
                        height="450"
                        loading="lazy">

                    <div class="card-body d-flex flex-column">

                        <h3 class="card-title h4 mb-2">
                            ${escapeHtml(this.nombre)}
                        </h3>

                        <div class="mb-3">

                            ${this.rol
                                ? `<div class="small text-muted">${escapeHtml(this.rol)}</div>`
                                : ''}

                            ${this.periodo
                                ? `<div class="small text-muted">${escapeHtml(this.periodo)}</div>`
                                : ''}

                            ${this.crearEstado()}

                        </div>

                        ${this.problema
                            ? `
                                <div class="alert alert-light py-2">
                                    <strong>Problema</strong><br>
                                    ${escapeHtml(this.problema)}
                                </div>
                              `
                            : ''}

                        <p class="card-text flex-grow-1">
                            ${escapeHtml(this.descripcion)}
                        </p>

                        ${this.resultado
                            ? `
                                <div class="alert alert-success py-2">
                                    <strong>Resultado</strong><br>
                                    ${escapeHtml(this.resultado)}
                                </div>
                              `
                            : ''}

                        <div class="mb-3">
                            ${this.crearBadgesTecnologias()}
                        </div>

                        ${this.crearBoton()}

                    </div>

                </article>

            </div>
        `;
    }

}