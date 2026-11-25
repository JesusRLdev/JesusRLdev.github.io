document.addEventListener('DOMContentLoaded', () => {
    const buscador = document.getElementById('buscarProyectos');
    const proyectos = [...document.querySelectorAll('#listaProyectos > .col-lg-6')];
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
            : `${visibles} proyectos disponibles.`;
    };

    buscador.addEventListener('input', actualizarResultados);
    actualizarResultados();

    document.getElementById('anioActual').textContent = new Date().getFullYear();
});