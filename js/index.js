document.addEventListener('DOMContentLoaded', () => {
    document.body.classList.add('js-ready');

    const tabs = [...document.querySelectorAll('[role="tab"]')];
    const panels = [...document.querySelectorAll('[role="tabpanel"]')];
    const title = document.getElementById('vistaTitulo');
    const eyebrow = document.getElementById('vistaEtiqueta');
    const description = document.getElementById('vistaDescripcion');
    const panelInfo = {
        inicio: ['PORTAFOLIO PROFESIONAL', 'Hola, soy Jesús', 'Desarrollador Full Stack en Tehuacán, Puebla, especializado en sistemas empresariales, aplicaciones web y APIs.'],
        experiencia: ['TRAYECTORIA', 'Experiencia', 'Un recorrido por los equipos y proyectos que han impulsado mi carrera.'],
        habilidades: ['CAJA DE HERRAMIENTAS', 'Habilidades', 'Tecnologías y conocimientos aplicados en proyectos reales.'],
        formacion: ['APRENDIZAJE', 'Formación', 'La base académica que acompaña mi experiencia profesional.'],
        proyectos: ['CASOS DE TRABAJO', 'Proyectos', 'Soluciones digitales creadas para resolver necesidades concretas.'],
        contacto: ['HABLEMOS', 'Contacto', 'Conversemos sobre tu siguiente proyecto.']
    };

    const activarPanel = (nombre, enfocar = false) => {
        const panel = document.getElementById(`panel-${nombre}`);
        if (!panel) return;

        tabs.forEach(tab => {
            const activo = tab.dataset.panelTarget === nombre;
            tab.classList.toggle('is-active', activo);
            tab.setAttribute('aria-selected', String(activo));
            tab.tabIndex = activo ? 0 : -1;
        });

        panels.forEach(item => {
            const activo = item === panel;
            item.hidden = !activo;
            item.classList.toggle('is-active', activo);
        });

        const [seccion, encabezado, resumen] = panelInfo[nombre];
        eyebrow.textContent = seccion;
        title.textContent = encabezado;
        description.textContent = resumen;
        if (enfocar) {
            document.querySelector(`[role="tab"][data-panel-target="${nombre}"]`)?.focus();
        }
    };

    activarPanel('inicio');

    document.addEventListener('click', event => {
        const objetivo = event.target.closest('[data-panel-target]');
        if (!objetivo) return;
        event.preventDefault();
        activarPanel(objetivo.dataset.panelTarget);
    });

    tabs.forEach((tab, index) => {
        tab.addEventListener('keydown', event => {
            const movimientos = {
                ArrowRight: (index + 1) % tabs.length,
                ArrowLeft: (index - 1 + tabs.length) % tabs.length,
                Home: 0,
                End: tabs.length - 1
            };
            if (!(event.key in movimientos)) return;
            event.preventDefault();
            const siguiente = tabs[movimientos[event.key]];
            activarPanel(siguiente.dataset.panelTarget);
            siguiente.focus();
        });
    });

    const dialogo = document.getElementById('detalleDialog');
    const dialogoTitulo = document.getElementById('tituloDialog');
    const dialogoContenido = document.getElementById('contenidoDialog');

    document.addEventListener('click', event => {
        const boton = event.target.closest('[data-detail-target]');
        if (!boton) return;

        const plantilla = document.getElementById(boton.dataset.detailTarget);
        if (!plantilla) {
            throw new Error(`No se encontró el detalle "${boton.dataset.detailTarget}".`);
        }

        const tarjeta = boton.closest('.experience-card, .project-card');
        const nombre = tarjeta?.querySelector('h4')?.textContent.trim()
            || boton.querySelector('strong')?.textContent.trim()
            || 'Detalle';
        dialogoTitulo.textContent = nombre;
        dialogoContenido.replaceChildren(plantilla.content.cloneNode(true));
        dialogo.showModal();
    });

    document.querySelector('[data-close-dialog]')?.addEventListener('click', () => dialogo.close());
    dialogo.addEventListener('click', event => {
        if (event.target === dialogo) dialogo.close();
    });

    const buscador = document.getElementById('buscarProyectos');
    const proyectos = [...document.querySelectorAll('#listaProyectos > .project-card')];
    const estado = document.getElementById('estadoBusqueda');
    const normalizar = texto => texto
        .toLocaleLowerCase('es')
        .normalize('NFD')
        .replace(/\p{Diacritic}/gu, '');

    const actualizarResultados = () => {
        const consulta = normalizar(buscador.value.trim());
        let visibles = 0;

        proyectos.forEach(proyecto => {
            const coincide = normalizar(proyecto.textContent).includes(consulta);
            proyecto.hidden = !coincide;
            visibles += Number(coincide);
        });

        estado.textContent = consulta
            ? `${visibles} ${visibles === 1 ? 'proyecto coincide' : 'proyectos coinciden'} con la búsqueda.`
            : `${visibles} ${visibles === 1 ? 'proyecto disponible' : 'proyectos disponibles'}.`;
    };

    buscador.addEventListener('input', actualizarResultados);
    actualizarResultados();
    document.getElementById('anioActual').textContent = new Date().getFullYear();
});
