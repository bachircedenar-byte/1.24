// Aplicación de Gestión de Órdenes de Trabajo
class OrdenesTrabajoApp {
    constructor() {
        this.trabajos = [];
        this.trabajoActual = null;
        this.db = null;
        this.isOnline = navigator.onLine;
        this.codigosSeleccionados = [];
        
        // Listas de validación
        this.validCoordinadores = ['LUIS HERNAN PASICHANA', 'JUAN CARLOS RIASCOS', 'HENRY TORREZ CASTRO', 'JAMID BACHIR ORTIZ ROJAS', 'JAIME ARTURO LOPEZ', 'JAIRO ALEXANDER ORTIZ', 'HENRY MARCELO PEREZ'];
        this.validCodigosMateriales = ['131162108001', '126121613001', '126121644002', '126121644003', '126121644005'];
        this.validNombresMateriales = ['BLOQUE DE ANCLAJE DE CONCRETO 300MM X 300MM X 150MM', 'CABLE ACSR 1/0AWG RAVEN MONOPOLAR CUBIERTO XLPE/HDPE 15KV 90°C NEGRO/GRIS', 'CABLE ACSR 1/0AWG RAVEN MONOPOLAR DESNUDO', 'CABLE ACSR 2/0AWG QUAIL MONOPOLAR DESNUDO', 'CABLE ACSR 4/0AWG PENGUIN MONOPOLAR DESNUDO'];
        
        // Inicializar debug panel
        setTimeout(() => this.initDebugPanel(), 100);
        
        this.init();
        
        // Verificar que las funciones estén disponibles globalmente
        console.log('✅ Aplicación inicializada correctamente');
        console.log('✅ Funciones del historial disponibles:', {
            exportarPDFDirecto: typeof this.exportarPDFDirecto,
            editTrabajo: typeof this.editTrabajo,
            deleteTrabajo: typeof this.deleteTrabajo,
            viewTrabajo: typeof this.viewTrabajo
        });
    }

    async init() {
        await this.initDB();
        this.setupEventListeners();
        this.loadTrabajos();
        this.updateStatusBar();
        this.checkPWAInstall();
    }

    // Datos de circuitos por zona
    getCircuitsByZone() {
        return {
            'Centro': [
                { value: '15CH01', label: '15CH01' },
                { value: '15CH02', label: '15CH02' },
                { value: '15CHTF1N3', label: '15CHTF1N3' },
                { value: '41CA07', label: '41CA07' },
                { value: '41CA08', label: '41CA08' },
                { value: '41CA09', label: '41CA09' },
                { value: '41CA10', label: '41CA10' },
                { value: '41CA11', label: '41CA11' },
                { value: '41CA12', label: '41CA12' },
                { value: '41CA13', label: '41CA13' },
                { value: '41CA14', label: '41CA14' },
                { value: '41CA15', label: '41CA15' },
                { value: '41CA20', label: '41CA20' },
                { value: '41CA41EX', label: '41CA41EX' },
                { value: '41CA41RB', label: '41CA41RB' },
                { value: '41CA41BA', label: '41CA41BA' },
                { value: '41CA41NA', label: '41CA41NA' },
                { value: '41CA41CL', label: '41CA41CL' },
                { value: '41CL01', label: '41CL01' },
                { value: '41EN01', label: '41EN01' },
                { value: '41ENTF1N3', label: '41ENTF1N3' },
                { value: '41JA15CH', label: '41JA15CH' },
                { value: '41JA16', label: '41JA16' },
                { value: '41JA17', label: '41JA17' },
                { value: '41JA18', label: '41JA18' },
                { value: '41JA19', label: '41JA19' },
                { value: '41JA41EN', label: '41JA41EN' },
                { value: '41PA01', label: '41PA01' },
                { value: '41PA02', label: '41PA02' },
                { value: '41PA03', label: '41PA03' },
                { value: '41PA04', label: '41PA04' },
                { value: '41PA05', label: '41PA05' },
                { value: '41PA06', label: '41PA06' },
                { value: '41RB01', label: '41RB01' },
                { value: '41RB54SP', label: '41RB54SP' },
                { value: '41RB59TN', label: '41RB59TN' },
                { value: '59TN01', label: '59TN01' },
                { value: '59TN02', label: '59TN02' }
            ],
            'Sur': [
                // Aquí van los circuitos de la zona Sur
                { value: '41SU01', label: '41SU01' },
                { value: '41SU02', label: '41SU02' },
                { value: '41SU03', label: '41SU03' },
                { value: '41SU04', label: '41SU04' }
            ],
            'Norte': [
                // Aquí van los circuitos de la zona Norte
                { value: '41NO01', label: '41NO01' },
                { value: '41NO02', label: '41NO02' },
                { value: '41NO03', label: '41NO03' },
                { value: '41NO04', label: '41NO04' }
            ],
            'Occidente': [
                // Aquí van los circuitos de la zona Occidente
                { value: '41OC01', label: '41OC01' },
                { value: '41OC02', label: '41OC02' },
                { value: '41OC03', label: '41OC03' },
                { value: '41OC04', label: '41OC04' }
            ],
            'Pacífico': [
                // Aquí van los circuitos de la zona Pacífico
                { value: '41PA01', label: '41PA01' },
                { value: '41PA02', label: '41PA02' },
                { value: '41PA03', label: '41PA03' },
                { value: '41PA04', label: '41PA04' }
            ]
        };
    }

    // Actualizar circuitos según la zona seleccionada
    updateCircuitsByZone(zona) {
        const circuitoSelect = document.getElementById('circuito');
        const circuitsData = this.getCircuitsByZone();
        
        // Limpiar opciones existentes
        circuitoSelect.innerHTML = '';
        
        if (!zona) {
            // Si no hay zona seleccionada
            const defaultOption = document.createElement('option');
            defaultOption.value = '';
            defaultOption.textContent = 'Primero seleccione una zona...';
            circuitoSelect.appendChild(defaultOption);
            return;
        }
        
        // Agregar opción por defecto
        const selectOption = document.createElement('option');
        selectOption.value = '';
        selectOption.textContent = 'Seleccionar circuito...';
        circuitoSelect.appendChild(selectOption);
        
        // Agregar circuitos de la zona seleccionada
        const circuits = circuitsData[zona] || [];
        circuits.forEach(circuit => {
            const option = document.createElement('option');
            option.value = circuit.value;
            option.textContent = circuit.label;
            circuitoSelect.appendChild(option);
        });
    }

    // Manejo de códigos seleccionados
    agregarCodigo(tipo, codigo, descripcion) {
        // Verificar si el código ya existe
        const codigoExistente = this.codigosSeleccionados.find(c => c.codigo === codigo);
        if (codigoExistente) {
            return; // No agregar duplicados
        }

        // Agregar el nuevo código
        const nuevoCodigo = {
            id: Date.now(), // ID único
            tipo: tipo, // 'trabajo' o 'falla'
            codigo: codigo,
            descripcion: descripcion
        };
        
        this.codigosSeleccionados.push(nuevoCodigo);
        this.actualizarVisualizacionCodigos();
        this.actualizarDescripcionTrabajos();
    }

    eliminarCodigo(id) {
        this.codigosSeleccionados = this.codigosSeleccionados.filter(c => c.id !== id);
        this.actualizarVisualizacionCodigos();
        this.actualizarDescripcionTrabajos();
    }

    actualizarVisualizacionCodigos() {
        const container = document.getElementById('codigosSeleccionados');
        
        if (this.codigosSeleccionados.length === 0) {
            container.innerHTML = '<div class="codigos-vacios">No hay códigos seleccionados</div>';
            return;
        }

        container.innerHTML = '';
        
        this.codigosSeleccionados.forEach(codigo => {
            const tag = document.createElement('div');
            tag.className = `codigo-tag ${codigo.tipo}`;
            tag.innerHTML = `
                <span class="codigo-codigo">${codigo.codigo}</span>
                <span class="codigo-descripcion" title="${codigo.descripcion}">${codigo.descripcion}</span>
                <button class="codigo-eliminar" onclick="app.eliminarCodigo(${codigo.id})" title="Eliminar código">
                    ×
                </button>
            `;
            container.appendChild(tag);
        });
    }

    actualizarDescripcionTrabajos() {
        const descripcionField = document.getElementById('descripcionTrabajos');
        
        if (this.codigosSeleccionados.length === 0) {
            return; // No modificar si no hay códigos
        }

        // Crear texto con los códigos
        const codigosTexto = this.codigosSeleccionados.map(c => {
            const tipoTexto = c.tipo === 'trabajo' ? 'TRABAJO' : 'FALLA';
            return `${tipoTexto}: ${c.codigo} - ${c.descripcion}`;
        }).join('\n');

        // Agregar a la descripción existente
        const descripcionActual = descripcionField.value.trim();
        const nuevaDescripcion = descripcionActual 
            ? `${descripcionActual}\n\nCÓDIGOS SELECCIONADOS:\n${codigosTexto}`
            : `CÓDIGOS SELECCIONADOS:\n${codigosTexto}`;

        descripcionField.value = nuevaDescripcion;
    }

    obtenerTextoCodigo(selectElement) {
        if (!selectElement || !selectElement.value) return null;
        
        const option = selectElement.options[selectElement.selectedIndex];
        if (!option || option.value === '') return null;
        
        // Extraer código y descripción del texto del option
        const textoCompleto = option.textContent;
        const match = textoCompleto.match(/^([A-Z0-9]+)\s*-\s*(.+)$/);
        
        if (match) {
            return {
                codigo: match[1],
                descripcion: match[2]
            };
        } else {
            return {
                codigo: selectElement.value,
                descripcion: textoCompleto
            };
        }
    }



    // Validación de campos con opciones permitidas
    obtenerOpcionesPermitidas(tipo) {
        const opciones = {};
        
        // Municipios
        opciones.municipio = [
            'Pasto', 'Tumaco', 'Ipiales', 'Chachaguí', 'Barbacoas', 'Buesaco', 'Contadero', 'Cuaspud', 'Cumbal', 'Córdoba',
            'El Charco', 'El Tambo', 'Francisco Pizarro', 'Iles', 'Imués', 'La Florida', 'La Unión', 'Leiva', 'Linares', 'Mallama',
            'Mosquera', 'Olaya Herrera', 'Ospina', 'Policarpa', 'Potosí', 'Providencia', 'Puerres', 'Pupiales', 'Ricaurte',
            'Roberto Payán', 'Samaniego', 'Sandona', 'San Bernardo', 'San Pablo', 'Santacruz', 'Sapuyes', 'Tangua', 'Túquerres', 'Yacuanquer',
            'Aldana', 'Ancuya', 'Arboleda', 'Belén', 'Berruecos', 'Chiles', 'El Peñol', 'El Rosario', 'Funes',
            'Guaitarilla', 'Gualmatán', 'La Llanada', 'Los Andes', 'Magüí Payán', 'Nariño', 'Pamplonita',
            'San Lorenzo', 'San Pedro de Cartago', 'Santafé de Bogotá', 'Tablón de Gómez', 'Taminango', 'Zapuí'
        ];
        
        // Códigos de trabajo (todos los códigos disponibles)
        opciones.codigoTrabajo = [
            'F000', 'F001', 'F002', 'F003', 'F004', 'F005', 'F006', 'F007', 'F008', 'F009',
            'F010', 'F011', 'F012', 'F013', 'F014', 'F015', 'F016', 'F017', 'F018', 'F019',
            'F020', 'F021', 'F022', 'F023', 'F024', 'F025', 'F026', 'F027', 'F028',
            'F250', 'F251', 'F252', 'F253', 'F254', 'F255', 'F256', 'F257', 'F258', 'F259', 'F260', 'F261',
            'F350', 'F351', 'F352', 'F353', 'F354', 'F355', 'F356', 'F357', 'F358', 'F359', 'F360', 'F361',
            'F362', 'F363', 'F364', 'F365', 'F366', 'F367', 'F368', 'F369', 'F370', 'F371', 'F372', 'F373', 'F374', 'F375', 'F376',
            'P100', 'P101', 'P102', 'P103', 'P104', 'P105', 'P106', 'P107', 'P108', 'P109', 'P110', 'P111', 'P112', 'P113', 'P114', 'P115', 'P116', 'P117', 'P118', 'P119', 'P120', 'P121', 'P122', 'P123', 'P124', 'P125', 'P126', 'P127',
            'P300', 'P301', 'P302', 'P303', 'P304', 'P305', 'P306', 'P307', 'P308', 'P309', 'P310', 'P311', 'P312',
            'P450', 'P451', 'P452', 'P453', 'P454', 'P455', 'P456', 'P457', 'P458', 'P459', 'P460', 'P461', 'P462', 'P463', 'P464', 'P465', 'P466', 'P467', 'P468', 'P469', 'P470', 'P471', 'P472',
            'O200', 'O201', 'O202', 'O203', 'O204', 'O205', 'O206',
            'M001', 'M002', 'M003', 'M004', 'M005', 'M006', 'M007', 'M008',
            'P501', 'P502', 'P503'
        ];
        
        // Códigos de falla (los mismos que trabajo)
        opciones.codigoFalla = opciones.codigoTrabajo;
        
        // Coordinadores
        opciones.coordinador = [
            'LUIS HERNAN PASICHANA', 'JUAN CARLOS RIASCOS', 'HENRY TORREZ CASTRO', 
            'JAMID BACHIR ORTIZ ROJAS', 'JAIME ARTURO LOPEZ', 'JAIRO ALEXANDER ORTIZ', 'HENRY MARCELO PEREZ'
        ];
        
        // Subestaciones
        opciones.subestacion = ['CHACHAGUI', 'CATAMBUCO', 'ENCANO', 'JAMONDINO', 'PASTO', 'RIO BOBO', 'TANGUA'];
        
        // Códigos de estructura básicos
        opciones.codigoEstructura = ['15CH01', '15CH02', '15CHTF1N3', '41CA07', '41CA08', '41CA09', '41CA10', '41CA11', '41CA12', '41CA13', '41CA14', '41CA15', '41CA20', '41CA41EX', '41CA41RB', '41CA41BA', '41CA41NA', '41CA41CL', '41CL01', '41EN01', '41ENTF1N3', '41JA15CH', '41JA16', '41JA17', '41JA18', '41JA19', '41JA41EN', '41PA01', '41PA02', '41PA03', '41PA04', '41PA05', '41PA06', '41PA07', '41PA08', '41PA09', '41PA10', '41PA11', '41PA12'];
        
        // Materiales
        opciones.materiales = [
            '131162108001', '126121613001', '126121644002', '126121644003', '126121644005'
        ];
        
        return opciones[tipo] || [];
    }

    validarCampoPermitido(inputElement, tipo) {
        const valor = inputElement.value.trim();
        const opciones = this.obtenerOpcionesPermitidas(tipo);
        
        if (valor === '') return; // Campo vacío es válido (puede ser opcional)
        
        // Verificar si el valor está en las opciones permitidas
        const esValido = opciones.some(opcion => 
            opcion.toLowerCase() === valor.toLowerCase()
        );
        
        if (!esValido) {
            // Mostrar mensaje de error
            const errorMsg = `El valor "${valor}" no está en la lista de opciones permitidas para ${tipo}`;
            this.mostrarErrorValidacion(inputElement, errorMsg);
            inputElement.value = ''; // Limpiar el campo
            return false;
        } else {
            this.limpiarErrorValidacion(inputElement);
            return true;
        }
    }

    mostrarErrorValidacion(inputElement, mensaje) {
        this.limpiarErrorValidacion(inputElement);
        
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-validacion';
        errorDiv.textContent = mensaje;
        
        inputElement.style.borderColor = '#e53e3e';
        inputElement.parentNode.appendChild(errorDiv);
    }

    limpiarErrorValidacion(inputElement) {
        inputElement.style.borderColor = '';
        const errorDiv = inputElement.parentNode.querySelector('.error-validacion');
        if (errorDiv) {
            errorDiv.remove();
        }
    }

    handleCodigoTrabajoSeleccionado(codigo) {
        // Buscar la descripción del código en la base de datos
        const descripciones = {
            'F000': 'Fusible Directo', 'F001': 'Acercamiento De Línea', 'F002': 'Inversión De Fases', 'F003': 'Puente Roto',
            'F004': 'Puente Flojo 13.2 Kv', 'F005': 'Abrir Puente 13.2 Kv', 'F006': 'Cerrar Puente 13.2 Kv', 'F007': 'Línea En El Suelo 13.2 Kv',
            'F008': 'Objetos Sobre Red 13.2 Kv', 'F009': 'Líneas Cruzadas / Distencionadas', 'F010': 'Sobrecarga Del Circuito', 'F011': 'Fusible Quemado Del Seccionador',
            'F012': 'Cañuela Quemada Del Seccionador', 'F013': 'Obc. Seccionador Dañado', 'F014': 'Aislador Dañado', 'F015': 'Línea Suelta Del Aislador',
            'F016': 'Condiciones Atmosféricas', 'F017': 'Fallas Por Operación', 'F018': 'Disparo Por Sobre corriente', 'F019': 'Disparo Por Línea A Tierra',
            'F020': 'Poste Quebrado En M.T', 'F021': 'Disparo Por Sobre voltaje', 'F022': 'Anclaje Roto', 'F023': 'Anclaje Energizado',
            'F024': 'Reconectador Falla', 'F025': 'Mufas Averiadas', 'F026': 'Línea Subterránea', 'F027': 'Particulares En La Red', 'F028': 'Otra Causa',
            'F250': 'Fusibles Quemados Transformador', 'F251': 'Cañuela Quemada Transformador', 'F252': 'Cuba Del Transformador Energizada', 'F253': 'Corta Circuito Dañado',
            'F254': 'Pararrayos Explotado', 'F255': 'Bajante Roto 13.2Kv', 'F256': 'Fallas Equipo Adicional (Macro medidores)', 'F257': 'Fallas Trafo (Aéreo/Subterráneo)',
            'F258': 'Fallas De Protecciones Trafo/Cables', 'F259': 'Fuga De Aceite', 'F260': 'Transformador Quemado', 'F261': 'Otra Causa',
            'F350': 'Bajante Roto', 'F351': 'Bajante Quemado', 'F352': 'Bajante Aislado', 'F353': 'Conector Dañado', 'F354': 'Borne Flojo',
            'F355': 'Borne Quemado', 'F356': 'Borne Aislado', 'F357': 'Objetos Sobre La Red', 'F358': 'Línea En El Suelo', 'F359': 'Líneas Cruzadas / Destempladas',
            'F360': 'Acometida En Corto', 'F361': 'Poste Baja Tensión Quebrado', 'F362': 'Fase Aterrizada', 'F363': 'Totalizador Quemado', 'F364': 'Daño Interno',
            'F365': 'Contador Quemado', 'F366': 'Bornera Del Contador Quemada', 'F367': 'Neutro Aislado Y/O Roto Acometida', 'F368': 'Neutro Aislado Y/O Roto De Baja Tensión',
            'F369': 'Neutro Aislado Y/O Roto De Bajantes De Trans', 'F370': 'Anclaje Energizado', 'F371': 'Anclaje Roto', 'F372': 'Línea Subterránea',
            'F373': 'Acercamiento De Línea', 'F374': 'Puente Roto', 'F375': 'Particulares En La Red', 'F376': 'Otra Causa',
            'P100': 'Mantenimiento Red Aérea', 'P101': 'Reubicación De Línea 13.2 Kv', 'P102': 'Retiro De Línea 13.2 Kv', 'P103': 'Remodelación Línea 13.2 Kv',
            'P104': 'Poda De Arboles', 'P105': 'Conexión Red Aérea Nueva', 'P106': 'Mantenimiento Red Subterránea', 'P107': 'Pruebas Operativas',
            'P108': 'Transferencia De Carga', 'P109': 'Retiro De Poste En 13.2 Kv', 'P110': 'Reubicación De Poste En 13.2 Kv', 'P111': 'Cambio De Poste En 13.2 Kv',
            'P112': 'Retiro Anclaje En 13,2 Kv.', 'P113': 'Solicitud Por Usuarios', 'P114': 'Otras Causas De Progragramacion', 'P115': 'Abrir Seccionador',
            'P116': 'Cerrar Seccionador', 'P117': 'Abrir Reconectador', 'P118': 'Cerrar Reconectador', 'P119': 'Abrir O.B.C.', 'P120': 'Cerrar O.B.C.',
            'P121': 'Suspensión Del Circuito', 'P122': 'Conexión Red Subterránea Nueva', 'P123': 'Reubicación Anclaje', 'P124': 'Reposición Anclaje',
            'P125': 'Encamisado De Línea', 'P126': 'Apertura De Huecos', 'P127': 'Contratista En La Red',
            'P300': 'Conexión Transformador Nuevo', 'P301': 'Montaje Desmontaje Equipo Adicional', 'P302': 'Ponchar Bajante Flojo', 'P303': 'Cambio De Pararrayos',
            'P304': 'Reposición Línea A Tierra', 'P305': 'Desmontaje De Transformador', 'P306': 'Montaje De Transformador', 'P307': 'Abrir Corta Circuito',
            'P308': 'Cerrar Corta Circuito', 'P309': 'Cambio De Cortacircuitos', 'P310': 'Mantenimiento De Transformador', 'P311': 'Contratista En Baja Tensión',
            'P312': 'Otras Causas',
            'P450': 'Mantenimiento Red Aérea', 'P451': 'Aislar Red De Baja Tensión', 'P452': 'Reubicación De Línea', 'P453': 'Retiro De Línea',
            'P454': 'Remodelación De Línea', 'P455': 'Colocación Separadores', 'P456': 'Retiro Poste De Baja Tensión', 'P457': 'Reubicación De Poste De Baja Tensión',
            'P458': 'Cambio De Poste De Baja Tensión', 'P459': 'Retiro De Anclaje', 'P460': 'Conexión Red Aérea Nueva', 'P461': 'Mantenimiento Red Subterránea',
            'P462': 'Conexión Red Subterránea Nueva', 'P463': 'Reparación Salida Transformador', 'P464': 'Remodelación Contratista', 'P465': 'Reubicación Anclaje',
            'P466': 'Reposición Anclaje', 'P467': 'Cambio De Acometida', 'P468': 'Encamisado De Línea', 'P469': 'Abrir Puente', 'P470': 'Cerrar Puente',
            'P471': 'Apertura De Huecos', 'P472': 'Contratista En La Red',
            'O200': 'Operaciones Para Localizar Daño', 'O201': 'Trabajos En Línea Viva', 'O202': 'Se Reviso Y No Se Encontró Daño',
            'O203': 'Trabajo En Alumbrado Publico', 'O204': 'Circuito Identificado Incorrecto', 'O205': 'Otras Causas En Baja Tensión', 'O206': 'Otras Causas Sin Especificar',
            'M001': 'Abrir Seccionador', 'M002': 'Cerrar Seccionador', 'M003': 'Abrir Transformador', 'M004': 'Cerrar Transformador',
            'M005': 'Abrir Seccionador Obc', 'M006': 'Cerrar Seccionador Obc', 'M007': 'Abrir Reconectador', 'M008': 'Cerrar Reconectador',
            'P501': 'Mto Modulo Transf 115/13,2 Kv.', 'P502': 'Mto Modulo Transf 115/34,5 Kv', 'P503': 'Mto Modulo Transf 34,5/ 13,2 Kv'
        };

        const descripcion = descripciones[codigo] || codigo;
        this.agregarCodigo('trabajo', codigo, descripcion);
    }

    handleCodigoFallaSeleccionado(codigo) {
        // Usar las mismas descripciones
        const descripciones = {
            'F000': 'Fusible Directo', 'F001': 'Acercamiento De Línea', 'F002': 'Inversión De Fases', 'F003': 'Puente Roto',
            'F004': 'Puente Flojo 13.2 Kv', 'F005': 'Abrir Puente 13.2 Kv', 'F006': 'Cerrar Puente 13.2 Kv', 'F007': 'Línea En El Suelo 13.2 Kv',
            'F008': 'Objetos Sobre Red 13.2 Kv', 'F009': 'Líneas Cruzadas / Distencionadas', 'F010': 'Sobrecarga Del Circuito', 'F011': 'Fusible Quemado Del Seccionador',
            'F012': 'Cañuela Quemada Del Seccionador', 'F013': 'Obc. Seccionador Dañado', 'F014': 'Aislador Dañado', 'F015': 'Línea Suelta Del Aislador',
            'F016': 'Condiciones Atmosféricas', 'F017': 'Fallas Por Operación', 'F018': 'Disparo Por Sobre corriente', 'F019': 'Disparo Por Línea A Tierra',
            'F020': 'Poste Quebrado En M.T', 'F021': 'Disparo Por Sobre voltaje', 'F022': 'Anclaje Roto', 'F023': 'Anclaje Energizado',
            'F024': 'Reconectador Falla', 'F025': 'Mufas Averiadas', 'F026': 'Línea Subterránea', 'F027': 'Particulares En La Red', 'F028': 'Otra Causa',
            'F250': 'Fusibles Quemados Transformador', 'F251': 'Cañuela Quemada Transformador', 'F252': 'Cuba Del Transformador Energizada', 'F253': 'Corta Circuito Dañado',
            'F254': 'Pararrayos Explotado', 'F255': 'Bajante Roto 13.2Kv', 'F256': 'Fallas Equipo Adicional (Macro medidores)', 'F257': 'Fallas Trafo (Aéreo/Subterráneo)',
            'F258': 'Fallas De Protecciones Trafo/Cables', 'F259': 'Fuga De Aceite', 'F260': 'Transformador Quemado', 'F261': 'Otra Causa',
            'F350': 'Bajante Roto', 'F351': 'Bajante Quemado', 'F352': 'Bajante Aislado', 'F353': 'Conector Dañado', 'F354': 'Borne Flojo',
            'F355': 'Borne Quemado', 'F356': 'Borne Aislado', 'F357': 'Objetos Sobre La Red', 'F358': 'Línea En El Suelo', 'F359': 'Líneas Cruzadas / Destempladas',
            'F360': 'Acometida En Corto', 'F361': 'Poste Baja Tensión Quebrado', 'F362': 'Fase Aterrizada', 'F363': 'Totalizador Quemado', 'F364': 'Daño Interno',
            'F365': 'Contador Quemado', 'F366': 'Bornera Del Contador Quemada', 'F367': 'Neutro Aislado Y/O Roto Acometida', 'F368': 'Neutro Aislado Y/O Roto De Baja Tensión',
            'F369': 'Neutro Aislado Y/O Roto De Bajantes De Trans', 'F370': 'Anclaje Energizado', 'F371': 'Anclaje Roto', 'F372': 'Línea Subterránea',
            'F373': 'Acercamiento De Línea', 'F374': 'Puente Roto', 'F375': 'Particulares En La Red', 'F376': 'Otra Causa',
            'P100': 'Mantenimiento Red Aérea', 'P101': 'Reubicación De Línea 13.2 Kv', 'P102': 'Retiro De Línea 13.2 Kv', 'P103': 'Remodelación Línea 13.2 Kv',
            'P104': 'Poda De Arboles', 'P105': 'Conexión Red Aérea Nueva', 'P106': 'Mantenimiento Red Subterránea', 'P107': 'Pruebas Operativas',
            'P108': 'Transferencia De Carga', 'P109': 'Retiro De Poste En 13.2 Kv', 'P110': 'Reubicación De Poste En 13.2 Kv', 'P111': 'Cambio De Poste En 13.2 Kv',
            'P112': 'Retiro Anclaje En 13,2 Kv.', 'P113': 'Solicitud Por Usuarios', 'P114': 'Otras Causas De Progragramacion', 'P115': 'Abrir Seccionador',
            'P116': 'Cerrar Seccionador', 'P117': 'Abrir Reconectador', 'P118': 'Cerrar Reconectador', 'P119': 'Abrir O.B.C.', 'P120': 'Cerrar O.B.C.',
            'P121': 'Suspensión Del Circuito', 'P122': 'Conexión Red Subterránea Nueva', 'P123': 'Reubicación Anclaje', 'P124': 'Reposición Anclaje',
            'P125': 'Encamisado De Línea', 'P126': 'Apertura De Huecos', 'P127': 'Contratista En La Red',
            'P300': 'Conexión Transformador Nuevo', 'P301': 'Montaje Desmontaje Equipo Adicional', 'P302': 'Ponchar Bajante Flojo', 'P303': 'Cambio De Pararrayos',
            'P304': 'Reposición Línea A Tierra', 'P305': 'Desmontaje De Transformador', 'P306': 'Montaje De Transformador', 'P307': 'Abrir Corta Circuito',
            'P308': 'Cerrar Corta Circuito', 'P309': 'Cambio De Cortacircuitos', 'P310': 'Mantenimiento De Transformador', 'P311': 'Contratista En Baja Tensión',
            'P312': 'Otras Causas',
            'P450': 'Mantenimiento Red Aérea', 'P451': 'Aislar Red De Baja Tensión', 'P452': 'Reubicación De Línea', 'P453': 'Retiro De Línea',
            'P454': 'Remodelación De Línea', 'P455': 'Colocación Separadores', 'P456': 'Retiro Poste De Baja Tensión', 'P457': 'Reubicación De Poste De Baja Tensión',
            'P458': 'Cambio De Poste De Baja Tensión', 'P459': 'Retiro De Anclaje', 'P460': 'Conexión Red Aérea Nueva', 'P461': 'Mantenimiento Red Subterránea',
            'P462': 'Conexión Red Subterránea Nueva', 'P463': 'Reparación Salida Transformador', 'P464': 'Remodelación Contratista', 'P465': 'Reubicación Anclaje',
            'P466': 'Reposición Anclaje', 'P467': 'Cambio De Acometida', 'P468': 'Encamisado De Línea', 'P469': 'Abrir Puente', 'P470': 'Cerrar Puente',
            'P471': 'Apertura De Huecos', 'P472': 'Contratista En La Red',
            'O200': 'Operaciones Para Localizar Daño', 'O201': 'Trabajos En Línea Viva', 'O202': 'Se Reviso Y No Se Encontró Daño',
            'O203': 'Trabajo En Alumbrado Publico', 'O204': 'Circuito Identificado Incorrecto', 'O205': 'Otras Causas En Baja Tensión', 'O206': 'Otras Causas Sin Especificar',
            'M001': 'Abrir Seccionador', 'M002': 'Cerrar Seccionador', 'M003': 'Abrir Transformador', 'M004': 'Cerrar Transformador',
            'M005': 'Abrir Seccionador Obc', 'M006': 'Cerrar Seccionador Obc', 'M007': 'Abrir Reconectador', 'M008': 'Cerrar Reconectador',
            'P501': 'Mto Modulo Transf 115/13,2 Kv.', 'P502': 'Mto Modulo Transf 115/34,5 Kv', 'P503': 'Mto Modulo Transf 34,5/ 13,2 Kv'
        };

        const descripcion = descripciones[codigo] || codigo;
        this.agregarCodigo('falla', codigo, descripcion);
    }

    // Base de datos IndexedDB
    async initDB() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open('OrdenesTrabajoDB', 1);
            
            request.onerror = () => reject(request.error);
            request.onsuccess = () => {
                this.db = request.result;
                resolve();
            };
            
            request.onupgradeneeded = (event) => {
                const db = event.target.result;
                
                // Store para trabajos
                if (!db.objectStoreNames.contains('trabajos')) {
                    const store = db.createObjectStore('trabajos', { keyPath: 'id', autoIncrement: true });
                    store.createIndex('fechaCreacion', 'fechaCreacion', { unique: false });
                    store.createIndex('estado', 'estado', { unique: false });
                }
                
                // Store para fotos
                if (!db.objectStoreNames.contains('fotos')) {
                    const store = db.createObjectStore('fotos', { keyPath: 'id', autoIncrement: true });
                    store.createIndex('trabajoId', 'trabajoId', { unique: false });
                }
            };
        });
    }

    // Configurar event listeners
    setupEventListeners() {
        // Navegación de pestañas principales
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.switchTab(e.target.dataset.tab));
        });

        // Navegación de formularios
        document.querySelectorAll('.form-tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.switchForm(e.target.dataset.form));
        });

        // Event listeners para botones principales
        document.getElementById('saveOrden').addEventListener('click', () => this.saveOrdenTrabajo());
        document.getElementById('savePermiso').addEventListener('click', () => this.savePermisoTrabajo());
        document.getElementById('saveTrabajo').addEventListener('click', () => this.saveTrabajoCompleto());
        document.getElementById('saveProfile').addEventListener('click', () => this.saveProfile());

        // Event listeners para fotos
        document.getElementById('addFotoAntes').addEventListener('click', () => this.selectPhotoMethod('antes'));
        document.getElementById('addFotoDurante').addEventListener('click', () => this.selectPhotoMethod('durante'));
        document.getElementById('addFotoDespues').addEventListener('click', () => this.selectPhotoMethod('despues'));
        document.getElementById('addFotoTransformadorAntiguo').addEventListener('click', () => this.selectPhotoMethod('transformador_antiguo'));
        document.getElementById('addFotoTransformadorNuevo').addEventListener('click', () => this.selectPhotoMethod('transformador_nuevo'));
        document.getElementById('addFotoPoste').addEventListener('click', () => this.selectPhotoMethod('poste'));

        // Event listener para tipo de activo
        document.getElementById('tipoActivo').addEventListener('change', (e) => this.toggleActivoSection(e.target.value));

        // Event listener para zona y circuitos
        document.getElementById('zona').addEventListener('change', (e) => this.updateCircuitsByZone(e.target.value));

        // Los event listeners para códigos de trabajo ahora se manejan dinámicamente

        // Los event listeners para códigos de falla se mantienen como select

        // Event listeners para validación de campos con opciones
        document.getElementById('municipio').addEventListener('blur', (e) => {
            this.validarCampoPermitido(e.target, 'municipio');
        });

        document.getElementById('coordinadorAsignado').addEventListener('blur', (e) => {
            this.validarCampoPermitido(e.target, 'coordinador');
        });

        document.getElementById('subestacion').addEventListener('blur', (e) => {
            this.validarCampoPermitido(e.target, 'subestacion');
        });

        // Validación removida para permitir cualquier código de estructura
        // document.getElementById('codigoEstructura').addEventListener('blur', (e) => {
        //     this.validarCampoPermitido(e.target, 'codigoEstructura');
        // });



        // Event listeners para materiales se configuran dinámicamente

        // Event listener para códigos de trabajo
        document.getElementById('addCodigoTrabajo').addEventListener('click', () => this.addCodigoTrabajoField());

        // Event listener para búsqueda
        document.getElementById('searchInput').addEventListener('input', (e) => this.searchTrabajos(e.target.value));

        // Event listeners para modal de fotos
        document.querySelector('.close').addEventListener('click', () => this.closePhotoModal());
        document.getElementById('photoModal').addEventListener('click', (e) => {
            if (e.target === e.currentTarget) this.closePhotoModal();
        });

        // Event listeners para export
        document.getElementById('exportBtn').addEventListener('click', () => this.exportCurrentTrabajo());
        document.getElementById('exportAll').addEventListener('click', () => this.exportAllTrabajos());
        document.getElementById('clearData').addEventListener('click', () => this.clearAllData());
        
        // Event listeners para exportar PDF
        document.getElementById('exportTrabajoPDF').addEventListener('click', async () => {
            console.log('🔄 Exportando PDF del trabajo actual...');
            
            // Verificar que hay trabajo actual
            if (!this.trabajoActual) {
                alert('No hay trabajo actual para exportar');
                return;
            }
            
            // Recargar datos completos desde la base de datos para asegurar información actualizada
            try {
                const trabajoCompleto = await this.getFromDB('trabajos', this.trabajoActual.id);
                if (trabajoCompleto) {
                    this.trabajoActual = trabajoCompleto;
                    console.log('✅ Trabajo recargado desde base de datos');
                }
            } catch (error) {
                console.log('⚠️ No se pudo recargar desde BD, usando datos actuales:', error);
            }
            
            // Asegurar que los datos estén actualizados
            this.trabajoActual.materiales = this.recopilarMateriales();
            
            // Exportar PDF con trabajoActual completo
            this.exportarPDF(this.trabajoActual);
        });
        document.getElementById('exportAll').addEventListener('click', () => this.exportarTodosPDF());

        // Event listeners para estado de conexión
        window.addEventListener('online', () => {
            this.isOnline = true;
            this.updateStatusBar();
            this.syncData();
        });

        window.addEventListener('offline', () => {
            this.isOnline = false;
            this.updateStatusBar();
        });

        // Auto-guardar datos del perfil
        this.loadProfile();

        // Inicializar event listeners para códigos de trabajo y materiales
        this.inicializarEventListenersCodigos();
        this.inicializarEventListenersMateriales();

        // Event listeners para códigos de trabajo - agregar automáticamente al campo descripción
        // Los event listeners para códigos de trabajo ahora se manejan dinámicamente
    }

    // Función para agregar código automáticamente al campo descripción
    // ================================
    // FUNCIONES SIMPLES PARA CÓDIGOS DE TRABAJO
    // ================================
    
    inicializarEventListenersCodigos() {
        console.log('Inicializando event listeners para códigos de trabajo...');
        
        // Función para manejar selección de código
        const manejarCodigoSeleccionado = (e) => {
            console.log('Código seleccionado:', e.target.value);
            
            const codigoSeleccionado = e.target.value.trim();
            if (!codigoSeleccionado) return;

            // Extraer descripción del datalist
            const descripcion = this.extraerDescripcionCodigo(codigoSeleccionado);
            if (!descripcion) {
                console.log('No se encontró descripción para:', codigoSeleccionado);
                return;
            }

            // Agregar al campo descripción
            this.agregarACampoDescripcion(codigoSeleccionado, descripcion);
        };

        // Configurar para campos existentes en planificación del evento
        const codigoInputs = document.querySelectorAll('#codigosTrabajoContainer select[name*="[codigo]"]');
        codigoInputs.forEach(input => {
            console.log('Configurando select:', input.name);
            input.addEventListener('change', manejarCodigoSeleccionado);
        });

        // Configurar MutationObserver para campos dinámicos
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                mutation.addedNodes.forEach((node) => {
                    if (node.nodeType === Node.ELEMENT_NODE && node.classList.contains('codigo-trabajo-item')) {
                        const input = node.querySelector('select[name*="[codigo]"]');
                        if (input) {
                            console.log('Configurando select dinámico:', input.name);
                            input.addEventListener('change', manejarCodigoSeleccionado);
                        }
                    }
                });
            });
        });
        
        const container = document.getElementById('codigosTrabajoContainer');
        if (container) {
            observer.observe(container, { childList: true, subtree: true });
            console.log('Observer configurado para códigos de trabajo');
        } else {
            console.log('No se encontró container codigosTrabajoContainer');
        }
    }

    extraerDescripcionCodigo(codigo) {
        // Buscar el select en lugar de datalist
        const select = document.querySelector('select[name*="codigosTrabajo"][name*="codigo]');
        if (!select) return null;
        
        const option = select.querySelector(`option[value="${codigo}"]`);
        if (option) {
            return option.textContent; // Retorna "F000 - Fusible Directo"
        }
        return null;
    }

    agregarACampoDescripcion(codigo, descripcionCompleta) {
        const campoDescripcion = document.getElementById('descripcionTrabajos');
        if (!campoDescripcion) return;

        let textoActual = campoDescripcion.value.trim();
        let nuevoTexto;

        if (textoActual === '') {
            nuevoTexto = `• ${descripcionCompleta}`;
        } else {
            nuevoTexto = textoActual + `\n• ${descripcionCompleta}`;
        }

        campoDescripcion.value = nuevoTexto;
        
        // Disparar evento de cambio para auto-guardado si está implementado
        campoDescripcion.dispatchEvent(new Event('change', { bubbles: true }));
        console.log('Descripción agregada:', descripcionCompleta);
    }

    // ================================
    // FUNCIONES PARA MATERIALES
    // ================================

    // Datos de mapeo entre códigos y nombres de materiales
    getMaterialMap() {
        return {
            '131162108001': 'BLOQUE DE ANCLAJE DE CONCRETO 300MM X 300MM X 150MM',
            '126121613001': 'CABLE ACSR 1/0AWG RAVEN MONOPOLAR CUBIERTO XLPE/HDPE 15KV 90°C NEGRO/GRIS',
            '126121644002': 'CABLE ACSR 1/0AWG RAVEN MONOPOLAR DESNUDO',
            '126121644003': 'CABLE ACSR 2/0AWG QUAIL MONOPOLAR DESNUDO',
            '126121644005': 'CABLE ACSR 4/0AWG PENGUIN MONOPOLAR DESNUDO'
        };
    }

    // ================================
    // FUNCIONES SIMPLES PARA MATERIALES
    // ================================
    
    inicializarEventListenersMateriales() {
        console.log('Inicializando event listeners para materiales...');
        
        // Función para procesar material combinado
        const procesarMaterial = (input) => {
            const valor = input.value;
            if (!valor.includes(' - ')) return;
            
            const [codigo, nombre] = valor.split(' - ').map(parte => parte.trim());
            const materialItem = input.closest('.material-item');
            
            if (!materialItem) {
                console.log('No se encontró material-item padre');
                return;
            }
            
            // Buscar campos ocultos y llenarlos
            const codigoHidden = materialItem.querySelector('input[id^="codigo_hidden_"]');
            const nombreHidden = materialItem.querySelector('input[id^="nombre_hidden_"]');
            
            if (codigoHidden) codigoHidden.value = codigo;
            if (nombreHidden) nombreHidden.value = nombre;
            
            console.log('Material procesado:', { codigo, nombre });
        };

        // Configurar para campos existentes
        const inputs = document.querySelectorAll('#materialesContainer select[name*="[material_combinado]"]');
        inputs.forEach(input => {
            console.log('Configurando select material:', input.name);
            input.addEventListener('change', (e) => procesarMaterial(e.target));
        });

        // Configurar MutationObserver para campos dinámicos
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                mutation.addedNodes.forEach((node) => {
                    if (node.nodeType === Node.ELEMENT_NODE && node.classList.contains('material-item')) {
                        const input = node.querySelector('select[name*="[material_combinado]"]');
                        if (input) {
                            console.log('Configurando select material dinámico:', input.name);
                            input.addEventListener('change', (e) => procesarMaterial(e.target));
                        }
                    }
                });
            });
        });
        
        const container = document.getElementById('materialesContainer');
        if (container) {
            observer.observe(container, { childList: true, subtree: true });
            console.log('Observer configurado para materiales');
        } else {
            console.log('No se encontró container materialesContainer');
        }
    }

    // Manejar entrada de código de material
    handleMaterialCodeInput(event) {
        const codigoInput = event.target;
        const codigo = codigoInput.value.trim();
        const materialItem = codigoInput.closest('.material-item');
        const materialInput = materialItem.querySelector('input[name*="[nombre]"]');

        if (!materialInput) return;

        // Limpiar campo de material si el código está vacío
        if (!codigo) {
            materialInput.value = '';
            return;
        }

        // Buscar el nombre correspondiente al código
        const materialMap = this.getMaterialMap();
        const nombreMaterial = materialMap[codigo];

        if (nombreMaterial) {
            materialInput.value = nombreMaterial;
        }
    }

    // Manejar entrada de nombre de material
    handleMaterialNameInput(event) {
        const materialInput = event.target;
        const nombre = materialInput.value.trim();
        const materialItem = materialInput.closest('.material-item');
        const codigoInput = materialItem.querySelector('input[name*="[codigo]"]');

        if (!codigoInput) return;

        // Limpiar campo de código si el nombre está vacío
        if (!nombre) {
            codigoInput.value = '';
            return;
        }

        // Buscar el código correspondiente al nombre
        const materialMap = this.getMaterialMap();
        const codigoEncontrado = Object.keys(materialMap).find(key => 
            materialMap[key].toLowerCase() === nombre.toLowerCase()
        );

        if (codigoEncontrado) {
            codigoInput.value = codigoEncontrado;
        }
    }

    // Agregar material específico a la lista (solo cuando se presione el botón)
    agregarMaterialEspecifico(materialItem) {
        console.log('Función agregarMaterialEspecifico llamada', materialItem);
        
        // Buscar el campo combinado y los campos ocultos
        const materialCombinadoInput = materialItem.querySelector('select[name*="[material_combinado]"]');
        const codigoHiddenInput = materialItem.querySelector('input[id^="codigo_hidden_"]') || materialItem.querySelector('input[name*="[codigo]"]');
        const nombreHiddenInput = materialItem.querySelector('input[id^="nombre_hidden_"]') || materialItem.querySelector('input[name*="[nombre]"]');
        const cantidadInput = materialItem.querySelector('input[name*="[cantidad]"]');
        const tipoSelect = materialItem.querySelector('select[name*="[tipo]"]');

        console.log('Campos encontrados:', {
            materialCombinadoInput: !!materialCombinadoInput,
            codigoHiddenInput: !!codigoHiddenInput,
            nombreHiddenInput: !!nombreHiddenInput
        });

        if (!materialCombinadoInput || !codigoHiddenInput || !nombreHiddenInput) {
            console.error('No se encontraron los inputs necesarios');
            alert('Error: No se encontraron los campos de entrada');
            return;
        }

        // Obtener valores de los campos ocultos (que deberían estar llenos desde la selección)
        const codigo = codigoHiddenInput.value.trim();
        const nombreMaterial = nombreHiddenInput.value.trim();
        const cantidad = cantidadInput ? cantidadInput.value.trim() || '1' : '1';
        const tipo = tipoSelect ? tipoSelect.value : 'Unidades';

        console.log('=== DEBUG AGREGAR MATERIAL ===');
        console.log('Campo combinado valor:', materialCombinadoInput.value);
        console.log('Campo código oculto valor:', codigo);
        console.log('Campo nombre oculto valor:', nombreMaterial);
        console.log('Cantidad:', cantidad);
        console.log('Tipo:', tipo);
        console.log('================================');

        // Validar que tenga tanto código como nombre
        if (!codigo || !nombreMaterial) {
            console.log('Error: Campos vacíos - código:', codigo, 'nombre:', nombreMaterial);
            alert('Debe seleccionar un material de la lista');
            return;
        }

        console.log('Agregando material a la lista...');
        this.agregarMaterialALista(codigo, nombreMaterial, cantidad, tipo, materialItem);

        // Limpiar los campos después de agregar
        materialCombinadoInput.value = '';
        if (codigoHiddenInput) codigoHiddenInput.value = '';
        if (nombreHiddenInput) nombreHiddenInput.value = '';
        if (cantidadInput) cantidadInput.value = '';

        // Verificar si todos los campos existentes están llenos y agregar uno nuevo
        this.verificarYAgregarNuevoCampoMaterial();
        
        console.log('Material agregado correctamente');
    }

    // Procesar selección de material combinado


    // Agregar material a la lista de seleccionados
    agregarMaterialALista(codigo, nombre, cantidad, tipo, materialItem) {
        console.log('Iniciando agregarMaterialALista', { codigo, nombre, cantidad, tipo });
        
        const listaContainer = document.getElementById('listaMaterialesSeleccionados');
        
        if (!listaContainer) {
            console.error('No se encontró el contenedor de lista de materiales');
            return;
        }
        
        const placeholder = listaContainer.querySelector('.placeholder');
        
        // Remover placeholder si existe
        if (placeholder) {
            placeholder.remove();
        }

        // Verificar si ya existe este material
        const existeMaterial = Array.from(listaContainer.querySelectorAll('.material-seleccionado'))
            .some(item => {
                const itemCodigo = item.querySelector('.material-codigo').textContent.replace(/^• /, '');
                const itemNombre = item.querySelector('.material-nombre').textContent;
                return itemCodigo === codigo && itemNombre === nombre;
            });

        if (existeMaterial) {
            // Material ya existe, actualizar cantidad
            const materialExistente = Array.from(listaContainer.querySelectorAll('.material-seleccionado'))
                .find(item => {
                    const itemCodigo = item.querySelector('.material-codigo').textContent.replace(/^• /, '');
                    const itemNombre = item.querySelector('.material-nombre').textContent;
                    return itemCodigo === codigo && itemNombre === nombre;
                });

            const cantidadActual = parseInt(materialExistente.querySelector('.material-cantidad').textContent) || 0;
            const cantidadNueva = cantidadActual + parseInt(cantidad);
            materialExistente.querySelector('.material-cantidad').textContent = `${cantidadNueva} ${tipo}`;
            
            // ACTUALIZAR trabajoActual.materiales también
            if (this.trabajoActual && this.trabajoActual.materiales) {
                const materialEnTrabajo = this.trabajoActual.materiales.find(
                    m => m.codigo === codigo && m.nombre === nombre
                );
                if (materialEnTrabajo) {
                    materialEnTrabajo.cantidad = cantidadNueva;
                    console.log('Cantidad actualizada en trabajoActual.materiales');
                }
            }
            
            // AUTO-GUARDAR el trabajo después de actualizar cantidad
            this.saveTrabajo().catch(error => {
                console.error('Error auto-guardando trabajo:', error);
            });
            
            return;
        }

        // Crear ID único y seguro para el material
        const safeCodigo = codigo.replace(/[^a-zA-Z0-9]/g, '');
        const safeNombre = nombre.replace(/[^a-zA-Z0-9]/g, '');
        const uniqueMaterialId = `mat-${safeCodigo}-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;

        console.log('Creando elemento con ID:', uniqueMaterialId);

        // Crear nuevo elemento de material
        const materialElement = document.createElement('div');
        materialElement.className = 'material-seleccionado';
        materialElement.setAttribute('data-material-id', uniqueMaterialId);
        materialElement.innerHTML = `
            <div class="material-info">
                <span class="material-bullet">•</span>
                <div class="material-detalle">
                    <div class="material-codigo">${codigo}</div>
                    <div class="material-nombre">${nombre}</div>
                </div>
            </div>
            <div class="material-cantidad">${cantidad} ${tipo}</div>
            <button type="button" class="btn-remover-material" onclick="app.removerMaterialDeLista('${uniqueMaterialId}')">
                ×
            </button>
        `;

        console.log('Elemento creado:', materialElement);
        listaContainer.appendChild(materialElement);
        console.log('Elemento agregado al contenedor');
        listaContainer.appendChild(materialElement);
        
        // INICIALIZAR trabajoActual.materiales si no existe
        if (!this.trabajoActual) {
            this.trabajoActual = {
                fechaCreacion: new Date().toISOString(),
                estado: 'en_progreso',
                usuario: this.getUserProfile()
            };
        }
        
        if (!this.trabajoActual.materiales) {
            this.trabajoActual.materiales = [];
        }
        
        // AGREGAR MATERIAL A trabajoActual.materiales
        this.trabajoActual.materiales.push({
            id: uniqueMaterialId,
            codigo: codigo,
            nombre: nombre,
            cantidad: parseInt(cantidad),
            tipo: tipo,
            fechaAgregado: new Date().toISOString()
        });
        
        this.actualizarEstadoListaMateriales();
        console.log('Estado actualizado, materiales guardados en trabajoActual:', this.trabajoActual.materiales);
        
        // AUTO-GUARDAR el trabajo después de agregar material
        this.saveTrabajo().catch(error => {
            console.error('Error auto-guardando trabajo:', error);
        });
    }

    // Remover material de la lista
    removerMaterialDeLista(materialId) {
        console.log('Intentando eliminar material con ID:', materialId);
        
        // Buscar el elemento por ID
        const materialElement = document.querySelector(`[data-material-id="${materialId}"]`);
        
        if (materialElement) {
            console.log('Elemento encontrado:', materialElement);
            materialElement.remove();
            
            // ELIMINAR MATERIAL DE trabajoActual.materiales también
            if (this.trabajoActual && this.trabajoActual.materiales) {
                this.trabajoActual.materiales = this.trabajoActual.materiales.filter(
                    material => material.id !== materialId
                );
                console.log('Material eliminado de trabajoActual.materiales');
            }
            
            this.actualizarEstadoListaMateriales();
            console.log('Material eliminado correctamente');
            
            // AUTO-GUARDAR el trabajo después de eliminar material
            this.saveTrabajo().catch(error => {
                console.error('Error auto-guardando trabajo:', error);
            });
        } else {
            console.error('No se encontró el material con ID:', materialId);
            // Buscar alternativa por contenido
            const elementos = document.querySelectorAll('.material-seleccionado');
            elementos.forEach((elemento, index) => {
                console.log(`Elemento ${index}:`, elemento.getAttribute('data-material-id'));
            });
        }
    }

    // Actualizar estado visual de la lista
    actualizarEstadoListaMateriales() {
        const listaContainer = document.getElementById('listaMaterialesSeleccionados');
        const materiales = listaContainer.querySelectorAll('.material-seleccionado');
        
        if (materiales.length === 0) {
            listaContainer.innerHTML = '<p class="placeholder">No hay materiales seleccionados</p>';
            listaContainer.classList.add('lista-materiales-vacia');
            listaContainer.classList.remove('lista-materiales-con-items');
        } else {
            listaContainer.classList.remove('lista-materiales-vacia');
            listaContainer.classList.add('lista-materiales-con-items');
        }
    }

    // Eliminar fila de material (no el material de la lista)
    eliminarFilaMaterial(materialItem) {
        // Verificar si esta fila tiene datos
        const codigoInput = materialItem.querySelector('input[name*="[codigo]"]');
        const materialInput = materialItem.querySelector('input[name*="[nombre]"]');
        
        if (codigoInput.value.trim() || materialInput.value.trim()) {
            if (!confirm('¿Está seguro de eliminar esta fila? Se perderán los datos ingresados.')) {
                return;
            }
        }
        
        materialItem.remove();
    }

    // Actualizar material específico en la lista
    // Cambiar pestañas principales
    switchTab(tabName) {
        // Actualizar botones de navegación
        document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

        // Mostrar contenido correspondiente
        document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
        document.getElementById(`${tabName}Tab`).classList.add('active');

        // Cargar datos específicos de cada pestaña
        if (tabName === 'historial') {
            this.loadTrabajos();
        }
    }

    // Cambiar formularios
    switchForm(formName) {
        document.querySelectorAll('.form-tab-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelector(`[data-form="${formName}"]`).classList.add('active');

        document.querySelectorAll('.form-section').forEach(section => section.classList.remove('active'));
        document.getElementById(`${formName}Form`).classList.add('active');
    }

    // Capturar foto con GPS
    // Seleccionar método de foto (tomar o seleccionar de galería)
    selectPhotoMethod(type) {
        const method = confirm('¿Desea tomar una foto nueva o seleccionar de la galería?\n\nAceptar = Tomar foto\nCancelar = Seleccionar de galería');
        
        if (method) {
            this.capturePhoto(type);
        } else {
            this.selectFromGallery(type);
        }
    }

    // Seleccionar foto de la galería
    selectFromGallery(type) {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (file) {
                this.processSelectedImage(file, type);
            }
        };
        input.click();
    }

    // Procesar imagen seleccionada de la galería
    async processSelectedImage(file, type) {
        try {
            // Crear FileReader para convertir a base64
            const reader = new FileReader();
            reader.onload = (e) => {
                const imageData = {
                    id: Date.now(),
                    type: type,
                    timestamp: new Date().toISOString(),
                    imageData: e.target.result,
                    source: 'gallery',
                    location: null // Podríamos agregar geolocalización si es necesario
                };
                
                this.savePhotoFromGallery(imageData);
            };
            reader.readAsDataURL(file);
        } catch (error) {
            console.error('Error al procesar imagen:', error);
            alert('Error al procesar la imagen seleccionada');
        }
    }

    // Guardar foto desde galería
    async savePhotoFromGallery(imageData) {
        try {
            console.log('Guardando foto desde galería:', imageData.type);
            
            const photo = {
                id: Date.now(),
                imageData: imageData.imageData,
                type: imageData.type,
                source: 'gallery',
                coords: null, // Las fotos de galería no tienen GPS automáticamente
                timestamp: imageData.timestamp,
                trabajoId: this.trabajoActual?.id || null
            };

            // Inicializar trabajoActual si no existe
            if (!this.trabajoActual) {
                this.trabajoActual = {
                    id: Date.now(),
                    fechaCreacion: new Date().toISOString(),
                    estado: 'en_progreso',
                    usuario: this.getUserProfile(),
                    fotos: []
                };
            }

            // Inicializar array de fotos si no existe
            if (!this.trabajoActual.fotos) {
                this.trabajoActual.fotos = [];
            }

            // AGREGAR FOTO DIRECTAMENTE AL TRABAJO ACTUAL
            this.trabajoActual.fotos.push(photo);
            console.log('Foto agregada a trabajoActual:', this.trabajoActual.fotos.length);

            // Guardar en IndexedDB (como backup)
            await this.saveToDB('fotos', photo);

            // Mostrar en la interfaz
            this.addPhotoToGrid(photo);

            // AUTO-GUARDAR inmediatamente el trabajo completo
            await this.saveTrabajo();
            console.log('Trabajo guardado con foto de galería');

            alert(`Foto de ${imageData.type} guardada exitosamente`);

        } catch (error) {
            console.error('Error al guardar foto de galería:', error);
            alert('Error al guardar la foto de la galería');
        }
    }

    async capturePhoto(type) {
        try {
            // Verificar permisos de cámara
            const stream = await navigator.mediaDevices.getUserMedia({ 
                video: { facingMode: 'environment' } // Cámara trasera
            });
            
            // Crear video para preview
            const video = document.createElement('video');
            video.srcObject = stream;
            video.play();
            
            // Mostrar overlay de captura
            this.showCaptureOverlay(video, type, stream);
            
        } catch (error) {
            console.error('Error al acceder a la cámara:', error);
            alert('No se pudo acceder a la cámara. Verifique los permisos.');
        }
    }

    // Mostrar overlay de captura
    showCaptureOverlay(video, type, stream) {
        const overlay = document.createElement('div');
        overlay.className = 'capture-overlay';
        overlay.innerHTML = `
            <div class="capture-container">
                <video autoplay class="capture-video"></video>
                <div class="capture-controls">
                    <button class="capture-btn" id="takePhoto">📷</button>
                    <button class="capture-btn" id="cancelCapture">❌</button>
                </div>
                <div class="capture-info">
                    <span>Tomando foto para: ${this.getTypeLabel(type)}</span>
                </div>
            </div>
        `;

        // Agregar estilos del overlay
        const style = document.createElement('style');
        style.textContent = `
            .capture-overlay {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: black;
                z-index: 2000;
                display: flex;
                align-items: center;
                justify-content: center;
            }
            .capture-container {
                width: 100%;
                height: 100%;
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
            }
            .capture-video {
                width: 100%;
                height: 70%;
                object-fit: cover;
            }
            .capture-controls {
                display: flex;
                gap: 20px;
                margin: 20px 0;
            }
            .capture-btn {
                width: 60px;
                height: 60px;
                border-radius: 50%;
                border: none;
                font-size: 24px;
                cursor: pointer;
                transition: all 0.2s ease;
            }
            .capture-btn:hover {
                transform: scale(1.1);
            }
            .capture-info {
                color: white;
                font-size: 16px;
                text-align: center;
            }
        `;
        document.head.appendChild(style);

        document.body.appendChild(overlay);

        // Configurar video
        overlay.querySelector('.capture-video').srcObject = stream;

        // Event listeners
        overlay.querySelector('#takePhoto').addEventListener('click', async () => {
            const canvas = document.createElement('canvas');
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(video, 0, 0);
            
            // Obtener coordenadas GPS
            const coords = await this.getCurrentLocation();
            
            // Convertir a blob
            canvas.toBlob((blob) => {
                this.savePhoto(blob, type, coords);
                this.closeCaptureOverlay(overlay, stream);
            }, 'image/jpeg', 0.8);
        });

        overlay.querySelector('#cancelCapture').addEventListener('click', () => {
            this.closeCaptureOverlay(overlay, stream);
        });
    }

    // Cerrar overlay de captura
    closeCaptureOverlay(overlay, stream) {
        // Detener stream de video
        stream.getTracks().forEach(track => track.stop());
        
        // Remover overlay
        overlay.remove();
    }

    // Obtener coordenadas GPS actuales
    async getCurrentLocation() {
        return new Promise((resolve) => {
            if (!navigator.geolocation) {
                resolve(null);
                return;
            }

            navigator.geolocation.getCurrentPosition(
                (position) => {
                    resolve({
                        latitude: position.coords.latitude,
                        longitude: position.coords.longitude,
                        accuracy: position.coords.accuracy
                    });
                },
                (error) => {
                    console.error('Error al obtener ubicación:', error);
                    resolve(null);
                },
                {
                    enableHighAccuracy: true,
                    timeout: 10000,
                    maximumAge: 60000
                }
            );
        });
    }

    // Guardar foto
    async savePhoto(blob, type, coords) {
        try {
            console.log('Guardando foto de cámara:', type, 'con coords:', coords);
            
            const photo = {
                id: Date.now(),
                blob: blob,
                type: type,
                coords: coords,
                timestamp: new Date().toISOString(),
                trabajoId: this.trabajoActual?.id || null
            };

            // Inicializar trabajoActual si no existe
            if (!this.trabajoActual) {
                this.trabajoActual = {
                    id: Date.now(),
                    fechaCreacion: new Date().toISOString(),
                    estado: 'en_progreso',
                    usuario: this.getUserProfile(),
                    fotos: []
                };
            }

            // Inicializar array de fotos si no existe
            if (!this.trabajoActual.fotos) {
                this.trabajoActual.fotos = [];
            }

            // AGREGAR FOTO DIRECTAMENTE AL TRABAJO ACTUAL
            this.trabajoActual.fotos.push(photo);
            console.log('Foto de cámara agregada a trabajoActual:', this.trabajoActual.fotos.length);

            // Guardar en IndexedDB (como backup)
            await this.saveToDB('fotos', photo);

            // Mostrar en la interfaz
            this.addPhotoToGrid(photo);

            // AUTO-GUARDAR inmediatamente el trabajo completo
            await this.saveTrabajo();
            console.log('Trabajo guardado con foto de cámara');

            alert(`Foto de ${type} guardada exitosamente`);

        } catch (error) {
            console.error('Error al guardar foto:', error);
            alert('Error al guardar la foto');
        }
    }

    // Agregar foto a la grilla
    addPhotoToGrid(photo) {
        const gridMap = {
            'antes': 'fotosAntes',
            'durante': 'fotosDurante',
            'despues': 'fotosDespues',
            'transformador_antiguo': 'fotosTransformadorAntiguo',
            'transformador_nuevo': 'fotosTransformadorNuevo',
            'placa_antigua': 'fotosPlacaAntigua',
            'placa_nueva': 'fotosPlacaNueva',
            'poste': 'fotosPoste'
        };

        const gridId = gridMap[photo.type];
        if (!gridId) return;

        const grid = document.getElementById(gridId);
        const photoCard = document.createElement('div');
        photoCard.className = 'photo-card';
        
        // Crear URL de la imagen - manejar tanto blob como imageData (base64)
        let imageUrl;
        if (photo.imageData) {
            // Para fotos de galería (base64)
            imageUrl = photo.imageData;
        } else if (photo.blob) {
            // Para fotos de cámara (blob)
            imageUrl = URL.createObjectURL(photo.blob);
        } else {
            console.error('Foto no válida - no tiene imageData ni blob:', photo);
            return;
        }
        
        photoCard.innerHTML = `
            <img src="${imageUrl}" alt="Foto ${photo.type}">
            <div class="photo-overlay">
                <div class="gps-info">
                    <span class="gps-icon">📍</span>
                    <span>${photo.coords ? `${photo.coords.latitude.toFixed(6)}, ${photo.coords.longitude.toFixed(6)}` : 'Sin GPS'}</span>
                </div>
                <div class="timestamp-info">
                    <span class="time-icon">🕒</span>
                    <span>${new Date(photo.timestamp).toLocaleString()}</span>
                </div>
            </div>
        `;

        // Event listener para ver foto
        photoCard.addEventListener('click', () => this.showPhotoModal(imageUrl, photo));

        // Insertar antes del botón "agregar foto"
        const addButton = grid.querySelector('.add-photo');
        if (addButton) {
            grid.insertBefore(photoCard, addButton);
        } else {
            grid.appendChild(photoCard);
        }
    }

    // Limpiar todas las grillas de fotos
    limpiarGrillasFotos() {
        const gridIds = [
            'fotosAntes', 'fotosDurante', 'fotosDespues',
            'fotosTransformadorAntiguo', 'fotosTransformadorNuevo',
            'fotosPlacaAntigua', 'fotosPlacaNueva', 'fotosPoste'
        ];
        
        gridIds.forEach(gridId => {
            const grid = document.getElementById(gridId);
            if (grid) {
                // Eliminar todas las tarjetas de foto (pero no el botón agregar)
                const photoCards = grid.querySelectorAll('.photo-card');
                photoCards.forEach(card => card.remove());
            }
        });
    }

    // Mostrar modal de foto
    showPhotoModal(imageUrl, photo) {
        const modal = document.getElementById('photoModal');
        const modalImg = document.getElementById('modalPhoto');
        const photoGPS = document.getElementById('photoGPS');
        const photoTimestamp = document.getElementById('photoTimestamp');

        modalImg.src = imageUrl;
        photoGPS.textContent = photo.coords ? 
            `Coordenadas: ${photo.coords.latitude.toFixed(6)}, ${photo.coords.longitude.toFixed(6)}` : 
            'Coordenadas: No disponibles';
        photoTimestamp.textContent = `Fecha: ${new Date(photo.timestamp).toLocaleString()}`;

        modal.style.display = 'block';
    }

    // Cerrar modal de foto
    closePhotoModal() {
        document.getElementById('photoModal').style.display = 'none';
    }

    // Guardar orden de trabajo
    async saveOrdenTrabajo() {
        const formData = this.getFormData('ordenForm');
        
        // Validar campos obligatorios básicos
        if (!this.validateForm(formData, ['tipoEvento', 'zona', 'circuito'])) {
            alert('Por favor complete los campos obligatorios (Tipo de Evento, Zona, Circuito)');
            return;
        }

        // Validar que al menos uno de los códigos esté seleccionado (opcional)
        if (!formData.codigoTrabajo && !formData.codigoFalla) {
            if (!confirm('¿Desea continuar sin seleccionar código de trabajo ni código de falla?')) {
                return;
            }
        }

        if (!this.trabajoActual) {
            this.trabajoActual = {
                fechaCreacion: new Date().toISOString(),
                estado: 'en_progreso',
                usuario: this.getUserProfile()
            };
        }

        this.trabajoActual.ordenTrabajo = formData;
        this.trabajoActual.estado = 'orden_completa';

        await this.saveTrabajo();
        alert('Orden de trabajo guardada exitosamente');
    }

    // Guardar permiso de trabajo
    async savePermisoTrabajo() {
        const formData = this.getFormData('permisoForm');
        
        if (!this.trabajoActual) {
            alert('Primero debe guardar la orden de trabajo');
            return;
        }

        this.trabajoActual.permisoTrabajo = formData;
        this.trabajoActual.estado = 'permiso_completo';

        await this.saveTrabajo();
        alert('Permiso de trabajo guardado exitosamente');
    }

    // Guardar trabajo completo
    async saveTrabajoCompleto() {
        if (!this.trabajoActual) {
            alert('No hay trabajo en progreso');
            return;
        }

        if (!this.trabajoActual.ordenTrabajo) {
            alert('Debe completar la orden de trabajo primero');
            return;
        }

        this.trabajoActual.estado = 'completado';
        this.trabajoActual.fechaFinal = new Date().toISOString();

        await this.saveTrabajo();
        alert('Trabajo completado y guardado exitosamente');
        
        // Limpiar formulario para nuevo trabajo
        this.resetForms();
        this.trabajoActual = null;
    }

    // Guardar trabajo en base de datos
    async saveTrabajo() {
        try {
            console.log('💾 Guardando trabajo...', this.trabajoActual);
            
            if (!this.trabajoActual) {
                console.error('❌ No hay trabajo actual para guardar');
                return;
            }

            // Asegurar que el trabajo tenga ID
            if (!this.trabajoActual.id) {
                this.trabajoActual.id = Date.now();
                console.log(`🆔 Asignado ID: ${this.trabajoActual.id}`);
            }

            // ⚡ GARANTIZAR DATOS COMPLETOS ANTES DE GUARDAR
            // 1. SOLO recopilar materiales si NO existen ya guardados
            if (!this.trabajoActual.materiales || this.trabajoActual.materiales.length === 0) {
                console.log('📦 No hay materiales en trabajoActual, recopilando desde interfaz...');
                const materialesRecopilados = this.recopilarMateriales();
                if (materialesRecopilados.length > 0) {
                    this.trabajoActual.materiales = materialesRecopilados;
                    console.log(`✅ ${materialesRecopilados.length} materiales recopilados desde interfaz`);
                }
            } else {
                console.log(`✅ Usando ${this.trabajoActual.materiales.length} materiales ya guardados en trabajoActual`);
            }
            
            // 2. Asegurar que fotos estén en trabajoActual (nunca sobrescribir fotos)
            if (!this.trabajoActual.fotos) {
                this.trabajoActual.fotos = [];
                console.log('🆕 Inicializando array de fotos vacío');
            } else {
                console.log(`✅ Manteniendo ${this.trabajoActual.fotos.length} fotos ya guardadas en trabajoActual`);
            }
            
            // 3. Recopilar datos de formularios principales
            const ordenData = this.getFormData('ordenForm');
            this.trabajoActual.orden = ordenData.orden || this.trabajoActual.orden;
            this.trabajoActual.circuito = ordenData.circuito || this.trabajoActual.circuito;
            this.trabajoActual.municipio = ordenData.municipio || this.trabajoActual.municipio;
            this.trabajoActual.zona = ordenData.zona || this.trabajoActual.zona;
            this.trabajoActual.coordinador = ordenData.coordinadorAsignado || this.trabajoActual.coordinador;
            this.trabajoActual.fechaInicio = ordenData.fechaInicio || this.trabajoActual.fechaInicio;
            this.trabajoActual.fechaFin = ordenData.fechaFin || this.trabajoActual.fechaFin;
            this.trabajoActual.horaFin = ordenData.horaFin || this.trabajoActual.horaFin;

            // Log del contenido del trabajo antes de guardar
            console.log('📋 Contenido del trabajo a guardar:');
            console.log(`- Materiales: ${this.trabajoActual.materiales ? this.trabajoActual.materiales.length : 0}`);
            console.log(`- Fotos: ${this.trabajoActual.fotos ? this.trabajoActual.fotos.length : 0}`);
            console.log(`- Fotos por categoría:`, this.trabajoActual.fotos?.reduce((acc, foto) => {
                acc[foto.type] = (acc[foto.type] || 0) + 1;
                return acc;
            }, {}));
            
            // DETALLADO: Mostrar primeros materiales para debug
            if (this.trabajoActual.materiales && this.trabajoActual.materiales.length > 0) {
                console.log('📋 Primeros materiales a guardar:', this.trabajoActual.materiales.slice(0, 2));
            }
            
            // DETALLADO: Mostrar primeras fotos para debug
            if (this.trabajoActual.fotos && this.trabajoActual.fotos.length > 0) {
                console.log('📋 Primeras fotos a guardar:', this.trabajoActual.fotos.slice(0, 2).map(f => ({
                    id: f.id, type: f.type, hasImageData: !!f.imageData, hasBlob: !!f.blob
                })));
            }
            
            // Guardar en IndexedDB
            await this.saveToDB('trabajos', this.trabajoActual);
            console.log('✅ Trabajo guardado exitosamente en IndexedDB');
            
            // Recargar lista de trabajos
            await this.loadTrabajos();
            console.log('✅ Lista de trabajos actualizada');
            
            // Actualizar panel de debug si existe
            if (this.updateDebugInfo) {
                this.updateDebugInfo();
            }
            
        } catch (error) {
            console.error('❌ Error guardando trabajo:', error);
            alert('Error al guardar el trabajo. Por favor, inténtelo de nuevo.');
        }
    }

    // Renderizar materiales en la interfaz
    renderizarMateriales() {
        try {
            const listaContainer = document.getElementById('listaMaterialesSeleccionados');
            if (!listaContainer) return;

            // Limpiar contenedor
            listaContainer.innerHTML = '';
            
            if (!this.trabajoActual || !this.trabajoActual.materiales || this.trabajoActual.materiales.length === 0) {
                listaContainer.innerHTML = '<p class="placeholder">No hay materiales seleccionados</p>';
                listaContainer.classList.add('lista-materiales-vacia');
                listaContainer.classList.remove('lista-materiales-con-items');
                return;
            }
            
            console.log(`🎨 Renderizando ${this.trabajoActual.materiales.length} materiales en interfaz`);
            
            // Renderizar cada material
            this.trabajoActual.materiales.forEach((material, index) => {
                const materialElement = document.createElement('div');
                materialElement.className = 'material-seleccionado';
                materialElement.setAttribute('data-material-id', material.id);
                
                materialElement.innerHTML = `
                    <div class="material-info">
                        <span class="material-bullet">•</span>
                        <div class="material-detalle">
                            <div class="material-codigo">${material.codigo || ''}</div>
                            <div class="material-nombre">${material.nombre || ''}</div>
                        </div>
                    </div>
                    <div class="material-cantidad">${material.cantidad || 0} ${material.tipo || 'Unidades'}</div>
                    <button type="button" class="btn-remover-material" onclick="app.removerMaterialDeLista('${material.id}')">
                        ×
                    </button>
                `;
                
                listaContainer.appendChild(materialElement);
            });
            
            listaContainer.classList.remove('lista-materiales-vacia');
            listaContainer.classList.add('lista-materiales-con-items');
            
            console.log('✅ Materiales renderizados correctamente');
            
        } catch (error) {
            console.error('❌ Error renderizando materiales:', error);
        }
    }

    // Recopilar materiales desde la interfaz
    recopilarMateriales() {
        try {
            const materiales = [];
            const materialElements = document.querySelectorAll('#listaMaterialesSeleccionados .material-seleccionado');
            
            console.log(`📦 Recopilando ${materialElements.length} materiales desde la interfaz`);
            
            materialElements.forEach((element, index) => {
                try {
                    const codigoElement = element.querySelector('.material-codigo');
                    const nombreElement = element.querySelector('.material-nombre');
                    const cantidadElement = element.querySelector('.material-cantidad');
                    const materialId = element.getAttribute('data-material-id');
                    
                    if (codigoElement && nombreElement) {
                        const codigo = codigoElement.textContent.trim();
                        const nombre = nombreElement.textContent.trim();
                        const cantidadText = cantidadElement ? cantidadElement.textContent.trim() : '1';
                        
                        // Extraer cantidad y tipo del texto
                        const cantidadMatch = cantidadText.match(/^(\d+(?:\.\d+)?)\s*(.+)?$/);
                        const cantidad = cantidadMatch ? parseFloat(cantidadMatch[1]) : 1;
                        const tipo = cantidadMatch && cantidadMatch[2] ? cantidadMatch[2].trim() : 'Unidades';
                        
                        const material = {
                            id: materialId || `mat-${Date.now()}-${index}`,
                            codigo: codigo,
                            nombre: nombre,
                            cantidad: cantidad,
                            tipo: tipo,
                            timestamp: new Date().toISOString()
                        };
                        
                        materiales.push(material);
                        console.log(`📦 Material ${index + 1}:`, material);
                    }
                } catch (error) {
                    console.error(`❌ Error procesando material ${index}:`, error);
                }
            });
            
            console.log(`✅ ${materiales.length} materiales recopilados exitosamente`);
            return materiales;
            
        } catch (error) {
            console.error('❌ Error recopilando materiales:', error);
            return [];
        }
    }

    // Cargar trabajos
    async loadTrabajos() {
        try {
            const trabajos = await this.getAllFromDB('trabajos');
            this.trabajos = trabajos.sort((a, b) => new Date(b.fechaCreacion) - new Date(a.fechaCreacion));
            this.renderTrabajosList();
        } catch (error) {
            console.error('Error al cargar trabajos:', error);
        }
    }

    // Renderizar lista de trabajos
    renderTrabajosList() {
        const container = document.getElementById('trabajosList');
        
        if (this.trabajos.length === 0) {
            container.innerHTML = `
                <div class="no-trabajos">
                    <p>No hay trabajos registrados</p>
                    <button class="btn-primary" onclick="app.switchTab('nuevo')">Crear Primer Trabajo</button>
                </div>
            `;
            return;
        }

        container.innerHTML = this.trabajos.map(trabajo => `
            <div class="trabajo-item" onclick="console.log('🔍 Clic en trabajo:', ${trabajo.id}); app.viewOnlyTrabajo(${trabajo.id});">
                <div class="trabajo-header">
                    <h3 class="trabajo-title">${trabajo.ordenTrabajo?.descripcionTrabajos || 'Sin descripción'}</h3>
                    <span class="trabajo-status ${trabajo.estado}">${this.getStatusLabel(trabajo.estado)}</span>
                </div>
                <div class="trabajo-meta">
                    <span>📅 ${new Date(trabajo.fechaCreacion).toLocaleDateString()}</span>
                    <span>📍 ${trabajo.ordenTrabajo?.municipio || 'Sin municipio'}</span>
                    <span>⚡ ${trabajo.ordenTrabajo?.circuito || 'Sin circuito'}</span>
                </div>
                <div class="trabajo-desc">
                    ${trabajo.ordenTrabajo?.observaciones || 'Sin observaciones'}
                </div>
                <div class="trabajo-actions">
                    <button class="btn-small btn-pdf-export" onclick="event.stopPropagation(); console.log('🔍 Clic en PDF:', ${trabajo.id}); app.exportarPDFDirecto(${trabajo.id});">📄 PDF</button>
                    <button class="btn-small" onclick="event.stopPropagation(); console.log('🔍 Clic en Editar:', ${trabajo.id}); app.editTrabajo(${trabajo.id})">✏️ Editar</button>
                    <button class="btn-small btn-danger" onclick="event.stopPropagation(); console.log('🔍 Clic en Eliminar:', ${trabajo.id}); app.deleteTrabajo(${trabajo.id})">🗑️ Eliminar</button>
                </div>
            </div>
        `).join('');
    }

    // Ver trabajo
    async viewTrabajo(id) {
        console.log(`🔄 Cargando trabajo ${id} desde base de datos...`);
        
        try {
            // Recargar desde IndexedDB para obtener datos más actualizados
            const trabajo = await this.getFromDB('trabajos', id);
            
            if (trabajo) {
                console.log('✅ Trabajo recargado desde IndexedDB:', {
                    id: trabajo.id,
                    materiales: trabajo.materiales ? trabajo.materiales.length : 0,
                    fotos: trabajo.fotos ? trabajo.fotos.length : 0
                });
                
                this.trabajoActual = trabajo;
                this.populateForms(trabajo);
                this.switchTab('nuevo');
                this.switchForm('orden');
                
                // Actualizar panel debug si existe
                if (this.updateDebugInfo) {
                    this.updateDebugInfo();
                }
            } else {
                console.error('❌ No se pudo cargar el trabajo desde la base de datos');
                alert('Error al cargar el trabajo desde la base de datos');
            }
        } catch (error) {
            console.error('❌ Error al cargar trabajo:', error);
            alert('Error al cargar el trabajo: ' + error.message);
        }
    }

    // Editar trabajo
    async editTrabajo(id) {
        console.log(`✏️ Función editTrabajo llamada con ID: ${id}`);
        
        try {
            // Verificar que el trabajo existe
            const trabajo = await this.getFromDB('trabajos', id);
            if (!trabajo) {
                alert('❌ Error: No se encontró el trabajo en la base de datos');
                return;
            }
            
            console.log(`✅ Trabajo encontrado para edición:`, {
                id: trabajo.id,
                fecha: trabajo.fechaCreacion,
                orden: trabajo.ordenTrabajo?.ordenTrabajo
            });
            
            // Cambiar a la pestaña de nuevo trabajo
            this.switchTab('nuevo');
            
            // Cargar el trabajo en el formulario
            await this.viewTrabajo(id);
            
            // Asegurar que estamos en el formulario de orden de trabajo
            this.switchForm('orden');
            
            console.log('✅ Trabajo cargado para edición');
        } catch (error) {
            console.error('❌ Error al cargar trabajo para edición:', error);
            alert('❌ Error al cargar el trabajo para edición: ' + error.message);
        }
    }

    // Ver trabajo sin editar (solo visualización)
    async viewOnlyTrabajo(id) {
        console.log(`👁️ Cargando trabajo ${id} para visualización...`);
        await this.viewTrabajo(id);
        // Los campos ya estarán llenos pero se podrá navegar entre pestañas
        console.log('✅ Trabajo cargado para visualización');
    }

    // Exportar PDF directamente desde ID sin problemas de timeout
    async exportarPDFDirecto(id) {
        try {
            console.log(`📄 Generando PDF para trabajo ${id}...`);
            
            // Mostrar indicador de carga
            const button = event?.target;
            if (button) {
                button.disabled = true;
                button.textContent = '⏳ Generando PDF...';
            }
            
            const trabajo = await this.getFromDB('trabajos', id);
            if (trabajo) {
                console.log(`✅ Trabajo encontrado para PDF:`, {
                    id: trabajo.id,
                    materiales: trabajo.materiales?.length || 0,
                    fotos: trabajo.fotos?.length || 0
                });
                
                await this.exportarPDF(trabajo);
                console.log('✅ PDF generado exitosamente');
                alert('✅ PDF generado exitosamente');
            } else {
                alert('❌ Error: No se encontró el trabajo en la base de datos');
            }
        } catch (error) {
            console.error('❌ Error generando PDF:', error);
            alert('❌ Error al generar el PDF: ' + error.message);
        } finally {
            // Restaurar el botón
            if (event?.target) {
                event.target.disabled = false;
                event.target.textContent = '📄 PDF';
            }
        }
    }

    // Eliminar trabajo
    async deleteTrabajo(id) {
        console.log(`🗑️ Función deleteTrabajo llamada con ID: ${id}`);
        
        if (confirm('¿Está seguro de que desea eliminar este trabajo?\nEsta acción no se puede deshacer.')) {
            try {
                // Mostrar indicador de carga
                const button = event?.target;
                if (button) {
                    button.disabled = true;
                    button.textContent = '⏳ Eliminando...';
                }
                
                // Eliminar de la base de datos
                await this.deleteFromDB('trabajos', id);
                
                // Actualizar la lista en memoria
                this.trabajos = this.trabajos.filter(t => t.id !== id);
                
                // Re-renderizar la lista
                this.renderTrabajosList();
                
                alert('✅ Trabajo eliminado exitosamente');
                console.log('✅ Trabajo eliminado correctamente');
            } catch (error) {
                console.error('❌ Error al eliminar trabajo:', error);
                alert('❌ Error al eliminar el trabajo: ' + error.message);
            } finally {
                // Restaurar el botón si hay error
                if (event?.target) {
                    event.target.disabled = false;
                    event.target.textContent = '🗑️ Eliminar';
                }
            }
        }
    }

    // Buscar trabajos
    searchTrabajos(query) {
        const filtered = this.trabajos.filter(trabajo => {
            const searchText = query.toLowerCase();
            return (
                trabajo.ordenTrabajo?.descripcionTrabajos?.toLowerCase().includes(searchText) ||
                trabajo.ordenTrabajo?.municipio?.toLowerCase().includes(searchText) ||
                trabajo.ordenTrabajo?.circuito?.toLowerCase().includes(searchText)
            );
        });

        this.renderFilteredTrabajos(filtered);
    }

    // Exportar trabajo actual
    exportCurrentTrabajo() {
        if (!this.trabajoActual) {
            alert('No hay trabajo para exportar');
            return;
        }
        // Usar la función principal de exportar PDF
        this.exportarPDF(this.trabajoActual);
    }

    // Nota: La función exportTrabajo ha sido eliminada ya que no es necesaria
    // La funcionalidad de mostrar datos del trabajo se removió por solicitud del usuario

    // Nota: La función mostrarDatosTrabajo ha sido eliminada por solicitud del usuario

    // Exportar todos los trabajos
    exportAllTrabajos() {
        if (this.trabajos.length === 0) {
            alert('No hay trabajos para exportar');
            return;
        }
        
        // Crear un PDF compilado con todos los trabajos
        this.generateCombinedPDF();
    }



    // Limpiar todos los datos
    async clearAllData() {
        if (confirm('¿Está seguro de que desea eliminar todos los datos? Esta acción no se puede deshacer.')) {
            try {
                await this.clearDB();
                this.trabajos = [];
                this.renderTrabajosList();
                this.resetForms();
                alert('Todos los datos han sido eliminados');
            } catch (error) {
                console.error('Error al limpiar datos:', error);
                alert('Error al limpiar los datos');
            }
        }
    }

    // Sincronizar datos
    async syncData() {
        if (!this.isOnline) return;
        
        try {
            // Aquí se implementaría la sincronización con el servidor
            // Por ahora, solo actualizamos el estado
            this.updateStatusBar();
        } catch (error) {
            console.error('Error al sincronizar datos:', error);
        }
    }

    // Actualizar barra de estado
    updateStatusBar() {
        const statusText = document.getElementById('statusText');
        const syncIcon = document.getElementById('syncIcon');
        
        if (this.isOnline) {
            statusText.textContent = 'Sincronizado';
            syncIcon.textContent = '✓';
            syncIcon.className = 'sync-icon success';
        } else {
            statusText.textContent = 'Modo Offline';
            syncIcon.textContent = '☁';
            syncIcon.className = 'sync-icon warning';
        }
    }

    // Verificar instalación PWA
    checkPWAInstall() {
        let deferredPrompt;
        
        window.addEventListener('beforeinstallprompt', (e) => {
            e.preventDefault();
            deferredPrompt = e;
            this.showInstallButton(deferredPrompt);
        });
    }

    // Mostrar botón de instalación
    showInstallButton(deferredPrompt) {
        // Implementar lógica de instalación PWA
        console.log('PWA se puede instalar');
    }

    // Funciones auxiliares
    getFormData(formId) {
        const form = document.getElementById(formId);
        const formData = new FormData(form);
        const data = {};
        
        for (let [key, value] of formData.entries()) {
            if (key.includes('[')) {
                // Manejar arrays (como materiales)
                const [arrayName, index, field] = key.replace(/\]/g, '').split('[');
                if (!data[arrayName]) data[arrayName] = [];
                if (!data[arrayName][index]) data[arrayName][index] = {};
                data[arrayName][index][field] = value;
            } else {
                data[key] = value;
            }
        }
        
        // Capturar TODOS los checkboxes (marcados y no marcados)
        const checkboxes = form.querySelectorAll('input[type="checkbox"]');
        checkboxes.forEach(checkbox => {
            data[checkbox.name] = checkbox.checked;
        });
        
        return data;
    }

    populateForms(trabajo) {
        console.log('🔄 POBLANDO FORMULARIOS - Trabajo:', trabajo.id);
        
        if (trabajo.ordenTrabajo) {
            this.populateForm('ordenForm', trabajo.ordenTrabajo);
        }
        if (trabajo.permisoTrabajo) {
            this.populateForm('permisoForm', trabajo.permisoTrabajo);
        }
        
        // Cargar códigos seleccionados si existen
        if (trabajo.codigosSeleccionados) {
            this.codigosSeleccionados = trabajo.codigosSeleccionados;
            this.actualizarVisualizacionCodigos();
        }
        
        // Cargar materiales guardados
        if (trabajo.materiales) {
            console.log(`📦 Cargando ${trabajo.materiales.length} materiales`);
            this.trabajoActual.materiales = [...trabajo.materiales]; // Copia profunda
            this.renderizarMateriales();
        } else {
            console.log('⚠️ No hay materiales para cargar');
            this.trabajoActual.materiales = [];
        }
        
        // Cargar fotos guardadas y mostrarlas en la interfaz
        if (trabajo.fotos && trabajo.fotos.length > 0) {
            console.log(`📸 Cargando ${trabajo.fotos.length} fotos del trabajo guardado`);
            this.trabajoActual.fotos = [...trabajo.fotos]; // Copia profunda del array
            
            // Limpiar grillas de fotos antes de cargar
            this.limpiarGrillasFotos();
            
            // Mostrar cada foto en su grilla correspondiente
            trabajo.fotos.forEach((foto, index) => {
                console.log(`📷 Cargando foto ${index + 1}: ${foto.type}`, {
                    id: foto.id,
                    hasImageData: !!foto.imageData,
                    hasBlob: !!foto.blob,
                    type: foto.type
                });
                this.addPhotoToGrid(foto);
            });
            
            console.log('✅ Todas las fotos cargadas correctamente');
        } else {
            console.log('⚠️ No hay fotos para cargar en el trabajo');
            this.trabajoActual.fotos = [];
        }
        
        // Actualizar debug panel si existe
        if (this.updateDebugInfo) {
            this.updateDebugInfo();
        }
    }

    populateForm(formId, data) {
        const form = document.getElementById(formId);
        Object.keys(data).forEach(key => {
            const element = form.querySelector(`[name="${key}"]`);
            if (element) {
                if (element.type === 'checkbox') {
                    element.checked = data[key];
                } else {
                    element.value = data[key];
                }
            }
        });
    }

    resetForms() {
        document.querySelectorAll('form').forEach(form => form.reset());
        
        // Limpiar códigos seleccionados
        this.codigosSeleccionados = [];
        this.actualizarVisualizacionCodigos();
        
        // Limpiar grillas de fotos
        const photoGrids = ['fotosAntes', 'fotosDurante', 'fotosDespues', 'fotosTransformadorAntiguo', 'fotosTransformadorNuevo', 'fotosPoste'];
        photoGrids.forEach(gridId => {
            const grid = document.getElementById(gridId);
            if (grid) {
                const photos = grid.querySelectorAll('.photo-card:not(.add-photo)');
                photos.forEach(photo => photo.remove());
            }
        });
    }

    addMaterialField() {
        const container = document.getElementById('materialesContainer');
        const index = container.children.length;
        
        const materialDiv = document.createElement('div');
        materialDiv.className = 'material-item';
        materialDiv.innerHTML = `
            <div class="form-row">
                <div class="form-field">
                    <label>Material y Código</label>
                    <input type="text" name="materiales[${index}][material_combinado]" list="materialesCombinadosList" placeholder="Seleccionar código y material..." required>
                </div>
                <!-- Campos ocultos para almacenar código y nombre por separado -->
                <input type="hidden" name="materiales[${index}][codigo]" id="codigo_hidden_${index}">
                <input type="hidden" name="materiales[${index}][nombre]" id="nombre_hidden_${index}">
                <div class="form-field">
                    <label>Cantidad</label>
                    <input type="number" name="materiales[${index}][cantidad]" placeholder="0">
                </div>
                <div class="form-field">
                    <label>Tipo</label>
                    <select name="materiales[${index}][tipo]" class="form-select">
                        <option value="Unidades">Unidades</option>
                        <option value="Metros">Metros</option>
                    </select>
                </div>
                <div class="form-field">
                    <label>&nbsp;</label>
                    <button type="button" class="btn-add-material" onclick="app.agregarMaterialEspecifico(this.closest('.material-item'))">Agregar</button>
                </div>
                <div class="form-field">
                    <label>&nbsp;</label>
                    <button type="button" class="btn-small btn-danger" onclick="app.eliminarFilaMaterial(this.closest('.material-item'))">Eliminar Fila</button>
                </div>
            </div>
        `;
        
        container.appendChild(materialDiv);
        
        // Los event listeners se configuran automáticamente mediante MutationObserver
        
        // Scroll hacia el nuevo elemento
        materialDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    // Verificar si se necesita agregar un nuevo campo de material
    verificarYAgregarNuevoCampoMaterial() {
        const container = document.getElementById('materialesContainer');
        const materialItems = container.querySelectorAll('.material-item');
        
        // Verificar si todos los campos combinados están llenos
        let todosLlenos = true;
        let camposVacios = 0;
        
        materialItems.forEach(item => {
            const materialCombinadoInput = item.querySelector('select[name*="[material_combinado]"]');
            
            if (!materialCombinadoInput.value.trim()) {
                todosLlenos = false;
                camposVacios++;
            }
        });
        
        // Si todos están llenos y hay al menos un campo usado, agregar uno nuevo
        if (todosLlenos && materialItems.length > 0) {
            this.addMaterialField();
        }
    }

    // Configurar event listeners para un material específico


    addCodigoTrabajoField() {
        const container = document.getElementById('codigosTrabajoContainer');
        const index = container.children.length;
        
        const codigoDiv = document.createElement('div');
        codigoDiv.className = 'codigo-trabajo-item';
        codigoDiv.innerHTML = `
            <div class="form-row">
                <div class="form-field" style="flex: 1;">
                    <label>Código de Trabajo</label>
                    <input type="text" name="codigosTrabajo[${index}][codigo]" list="codigosTrabajoList" placeholder="Escribir o seleccionar código..." required>
                </div>
            </div>
        `;
        
        container.appendChild(codigoDiv);
        
        // Agregar event listeners para el nuevo campo
        this.agregarEventListenersCampoCodigo(codigoDiv);
        
        // Agregar botón de eliminar dinámicamente
        const removeBtn = document.createElement('button');
        removeBtn.type = 'button';
        removeBtn.className = 'remove-codigo-trabajo';
        removeBtn.innerHTML = '×';
        removeBtn.title = 'Eliminar código de trabajo';
        removeBtn.addEventListener('click', () => {
            codigoDiv.remove();
            // Actualizar índices de los demás campos
            this.actualizarIndicesCodigosTrabajo();
        });
        
        codigoDiv.appendChild(removeBtn);
        
        // Scroll hacia el nuevo elemento
        codigoDiv.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    actualizarIndicesCodigosTrabajo() {
        const container = document.getElementById('codigosTrabajoContainer');
        const items = container.querySelectorAll('.codigo-trabajo-item');
        
        items.forEach((item, index) => {
            const codigoInput = item.querySelector(`input[name*="codigo"]`);
            const descripcionTextarea = item.querySelector(`textarea[name*="descripcion"]`);
            
            if (codigoInput) {
                codigoInput.name = `codigosTrabajo[${index}][codigo]`;
            }
            if (descripcionTextarea) {
                descripcionTextarea.name = `codigosTrabajo[${index}][descripcion]`;
            }
        });
    }

    toggleActivoSection(tipo) {
        const transformadorSection = document.getElementById('transformadorSection');
        const posteSection = document.getElementById('posteSection');
        
        transformadorSection.style.display = tipo === 'transformador' ? 'block' : 'none';
        posteSection.style.display = tipo === 'poste' ? 'block' : 'none';
    }

    getTypeLabel(type) {
        const labels = {
            'antes': 'Antes del Trabajo',
            'durante': 'Durante el Trabajo',
            'despues': 'Después del Trabajo',
            'transformador_antiguo': 'Transformador Anterior',
            'transformador_nuevo': 'Transformador Nuevo',
            'poste': 'Poste'
        };
        return labels[type] || type;
    }

    getStatusLabel(estado) {
        const labels = {
            'en_progreso': 'En Progreso',
            'orden_completa': 'Orden Completa',
            'permiso_completo': 'Permiso Completo',
            'completado': 'Completado'
        };
        return labels[estado] || estado;
    }

    validateForm(data, requiredFields) {
        return requiredFields.every(field => data[field] && data[field].trim() !== '');
    }

    // Gestión del perfil de usuario
    getUserProfile() {
        return {
            nombre: document.getElementById('nombreUsuario')?.value || 'Usuario',
            cedula: document.getElementById('cedulaUsuario')?.value || '',
            empresa: document.getElementById('empresaUsuario')?.value || 'Centrales Eléctricas de Nariño S.A.E.S.P.',
            cargo: document.getElementById('cargoUsuario')?.value || ''
        };
    }

    saveProfile() {
        const profile = {
            nombre: document.getElementById('nombreUsuario').value,
            cedula: document.getElementById('cedulaUsuario').value,
            empresa: document.getElementById('empresaUsuario').value,
            cargo: document.getElementById('cargoUsuario').value
        };
        
        localStorage.setItem('userProfile', JSON.stringify(profile));
        alert('Perfil guardado exitosamente');
    }

    loadProfile() {
        const profile = localStorage.getItem('userProfile');
        if (profile) {
            const data = JSON.parse(profile);
            document.getElementById('nombreUsuario').value = data.nombre || '';
            document.getElementById('cedulaUsuario').value = data.cedula || '';
            document.getElementById('empresaUsuario').value = data.empresa || 'Centrales Eléctricas de Nariño S.A.E.S.P.';
            document.getElementById('cargoUsuario').value = data.cargo || '';
        }
    }

    // Función para exportar trabajo a PDF
    async exportarPDF(trabajo) {
        console.log('🎯 INICIANDO EXPORTACIÓN DE PDF');
        console.log('🔍 Parámetro trabajo recibido:', trabajo ? {
            id: trabajo.id,
            materialesCount: trabajo.materiales ? trabajo.materiales.length : 0,
            fotosCount: trabajo.fotos ? trabajo.fotos.length : 0
        } : 'null');
        
        // 🚀 FORZAR RECARGA DE DATOS ACTUALES
        // Si no se proporciona trabajo específico, usar trabajoActual
        if (!trabajo) {
            console.log('⚠️ No se proporcionó trabajo, usando trabajoActual');
            trabajo = this.trabajoActual;
        }
        
        if (!trabajo) {
            alert('No hay trabajo para exportar');
            return;
        }

        // DEBUG: Verificar datos del trabajo
        console.log('📊 DATOS DEL TRABAJO PARA PDF:', {
            id: trabajo.id,
            orden: trabajo.orden,
            materiales: trabajo.materiales ? trabajo.materiales.length : 0,
            fotos: trabajo.fotos ? trabajo.fotos.length : 0,
            fotosTypes: trabajo.fotos ? trabajo.fotos.map(f => f.type) : []
        });

        if (trabajo.materiales && trabajo.materiales.length > 0) {
            console.log('📦 MATERIALES A INCLUIR EN PDF:', trabajo.materiales);
        }
        
        if (trabajo.fotos && trabajo.fotos.length > 0) {
            console.log('📸 FOTOS A INCLUIR EN PDF:', trabajo.fotos.map(f => ({
                id: f.id, type: f.type, hasImageData: !!f.imageData, hasBlob: !!f.blob
            })));
        }

        // 🔄 RECARGAR DATOS COMPLETOS SI ES UN TRABAJO EXISTENTE
        if (trabajo.id && trabajo !== this.trabajoActual) {
            console.log('🔄 Recargando trabajo desde base de datos...');
            try {
                const trabajoCompleto = await this.getFromDB('trabajos', trabajo.id);
                if (trabajoCompleto) {
                    trabajo = trabajoCompleto;
                    console.log('✅ Trabajo recargado con datos completos');
                }
            } catch (error) {
                console.error('❌ Error recargando trabajo:', error);
            }
        }

        // 💾 FORZAR GUARDADO DE DATOS ACTUALES ANTES DE EXPORTAR
        if (this.trabajoActual) {
            console.log('💾 Guardando datos actuales antes de exportar PDF...');
            this.trabajoActual.materiales = this.recopilarMateriales();
            this.trabajoActual.permisoTrabajo = this.getFormData('permisoForm');
            await this.saveToDB('trabajos', this.trabajoActual);
            trabajo = this.trabajoActual;
        }

        const { jsPDF } = window.jspdf;
        const doc = new jsPDF('p', 'mm', 'a4');
        
        // Configuración de fuentes y colores
        doc.setFont('helvetica');
        doc.setFontSize(10);
        
        // Título principal
        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.text('ORDEN DE TRABAJO DISTRIBUIDOR PROGRAMADO', 105, 20, { align: 'center' });
        
        doc.setFontSize(8);
        doc.setFont('helvetica', 'normal');
        doc.text('OBJETO DEL FORMATO: Describir las características de las actividades de mantenimiento a realizar, el lugar preciso y los responsables de la ejecución.', 105, 28, { align: 'center' });
        
        // 1. PLANIFICACIÓN DEL EVENTO
        doc.setFontSize(10);
        doc.setFont('helvetica', 'bold');
        doc.text('1. PLANIFICACIÓN DEL EVENTO', 20, 40);
        doc.setFont('helvetica', 'normal');
        doc.text('TIPO DE EVENTO: PROGRAMADO ☐ EVENTUAL EMERGENCIA ☒', 20, 48);
        doc.text(`ORDEN TRABAJO No. ${trabajo.orden || 'CEN55417CDN'}`, 20, 56);
        doc.text(`FECHA INICIO PROG.: ${trabajo.fechaInicio || '10/11/2025'}`, 20, 64);
        doc.text(`CIRCUITO: ${trabajo.circuito || '15CH02'}`, 20, 72);
        doc.text(`FECHA FINAL PROG.: ${trabajo.fechaFin || '10/11/2025'}`, 20, 80);
        doc.text(`HORA FINAL PROG.: ${trabajo.horaFin || '16:00:00'}`, 20, 88);
        doc.text(`ZONA: ${trabajo.zona || 'Centro'}`, 20, 96);
        doc.text(`MUNICIPIO: ${trabajo.municipio || 'CHACHAGUI'}`, 20, 104);
        doc.text(`COORDINADOR ASIGNADO: ${trabajo.coordinador || 'Hugo Jurado Grijalba'}`, 20, 112);
        
        // Tipo de trabajo y códigos seleccionados
        const codigoTrabajo = trabajo.codigoTrabajo || '';
        const descripcionCompleta = codigoTrabajo ? `${codigoTrabajo} - ${trabajo.descripcionTrabajo || ''}` : (trabajo.descripcionTrabajo || '');
        
        // Agregar códigos seleccionados al PDF
        let textoDescripcion = descripcionCompleta;
        if (trabajo.codigosSeleccionados && trabajo.codigosSeleccionados.length > 0) {
            const codigosTexto = trabajo.codigosSeleccionados.map(c => {
                const tipoTexto = c.tipo === 'trabajo' ? 'TRABAJO' : 'FALLA';
                return `${tipoTexto}: ${c.codigo} - ${c.descripcion}`;
            }).join(' | ');
            textoDescripcion += `\n\nCÓDIGOS SELECCIONADOS:\n${codigosTexto}`;
        }
        
        doc.text(`DESCRIPCIÓN DE TRABAJOS A REALIZAR: ${textoDescripcion}`, 20, 120, { maxWidth: 170 });
        doc.text(`OBSERVACIONES: ${trabajo.observaciones || ''}`, 20, 128, { maxWidth: 170 });
        
        // 2. EJECUCIÓN DEL EVENTO
        doc.setFont('helvetica', 'bold');
        doc.text('2. EJECUCIÓN DEL EVENTO', 20, 140);
        doc.setFont('helvetica', 'normal');
        doc.text('CARGA: NO SUSPENDIDA ☒ SUSPENDIDA ☐ LINEA VIVA ☐', 20, 148);
        doc.text(`CÓDIGO DE FALLA: ${trabajo.codigoFalla || 'P104'}`, 20, 156);
        doc.text(`SUBESTACIÓN: ${trabajo.subestacion || ''}`, 20, 164);
        doc.text(`CÓD. ESTRUCTURA/TRANSFORMADOR: ${trabajo.codigoEstructura || '15CH'}`, 20, 172);
        doc.text(`OBSERVACIONES: ${trabajo.obsEjecucion || ''}`, 20, 180);
        doc.text(`PENDIENTES: ${trabajo.pendientes || ''}`, 20, 188);
        
        // Nueva página para materiales
        doc.addPage();
        
        // 3. MATERIALES
        doc.setFont('helvetica', 'bold');
        doc.text('3. MATERIALES REQUISICIÓN', 20, 20);
        doc.setFont('helvetica', 'normal');
        doc.text('MATERIALES', 20, 28);
        
        console.log('🔍 PROCESANDO MATERIALES PARA PDF:', trabajo.materiales);
        
        if (trabajo.materiales && trabajo.materiales.length > 0) {
            let yPos = 36;
            console.log(`📦 Agregando ${trabajo.materiales.length} materiales al PDF`);
            
            trabajo.materiales.forEach((material, index) => {
                const codigo = material.codigo || '';
                const nombre = material.nombre || '';
                const cantidad = material.cantidad || 0;
                const tipo = material.tipo || 'Unidades';
                
                // Formato más claro: Código - Nombre | Cantidad
                const linea1 = `${codigo} ${nombre}`;
                const linea2 = `CANT: ${cantidad} ${tipo}`;
                
                // Mostrar el nombre completo en una línea
                doc.text(linea1, 20, yPos);
                
                // En la siguiente línea mostrar cantidad con indentación
                doc.text(linea2, 60, yPos + 6);
                
                console.log(`📦 Material ${index + 1}: Código=${codigo}, Nombre=${nombre}, Cantidad=${cantidad} ${tipo}`);
                yPos += 16; // Más espacio entre materiales
            });
        } else {
            console.log('⚠️ NO HAY MATERIALES para agregar al PDF');
            doc.text('No se han registrado materiales', 20, 36);
        }
        
        // Nueva página para evidencias
        doc.addPage();
        
        // 4. EVIDENCIAS
        this.addEvidenciasSection(doc, trabajo);
        
        // Nueva página para permisos
        doc.addPage();
        
        // PERMISO DE TRABAJO SEGURO
        doc.setFontSize(12);
        doc.setFont('helvetica', 'bold');
        doc.text('PERMISO: TRABAJO SEGURO EN ALTURAS Y CONTROL DE RIESGO ELÉCTRICO', 105, 30, { align: 'center' });
        
        doc.setFontSize(8);
        doc.text('OBJETO DEL FORMATO: Prevenir la ocurrencia de accidentes durante la realización de trabajos en alturas y con exposición a riesgo eléctrico.', 105, 38, { align: 'center' });
        
        // Obtener datos del permiso
        const permiso = trabajo.permisoTrabajo || {};
        
        // 1. INFORMACIÓN PRELIMINAR
        doc.setFontSize(10);
        doc.setFont('helvetica', 'bold');
        doc.text('1. INFORMACIÓN PRELIMINAR', 20, 50);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        doc.text(`Orden de trabajo N°: ${trabajo.orden || ''}`, 20, 58);
        doc.text(`Zona o Seccional: ${permiso.zonaSeccional || ''}`, 20, 66);
        doc.text(`Ubicación del sitio: ${permiso.ubicacionSitio || trabajo.ubicacion || ''}`, 20, 74);
        doc.text(`Municipio: ${trabajo.municipio || ''} - Departamento: ${trabajo.departamento || 'Nariño'}`, 20, 82);
        doc.text(`Tipo de Trabajo: ${permiso.tipoTrabajo || ''}`, 20, 90);
        doc.text(`Altura promedio: ${permiso.alturaPromedio || '___'} metros`, 20, 98);
        
        const descripcionActividad = permiso.descripcionActividad || '';
        if (descripcionActividad) {
            doc.text(`Descripción: ${descripcionActividad}`, 20, 106, { maxWidth: 170 });
        }
        
        // 2. DESCRIPCIÓN DE PROCEDIMIENTO
        let yProc = descripcionActividad ? 122 : 110;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.text('2. DESCRIPCIÓN DE PROCEDIMIENTO', 20, yProc);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        
        yProc += 8;
        const actividades = permiso.actividadesEjecutar || '';
        if (actividades) {
            doc.text(`Actividades: ${actividades}`, 20, yProc, { maxWidth: 170 });
            yProc += Math.ceil(actividades.length / 80) * 5 + 8;
        }
        
        const peligros = permiso.peligrosRiesgos || '';
        if (peligros) {
            doc.text(`Peligros/Riesgos: ${peligros}`, 20, yProc, { maxWidth: 170 });
            yProc += Math.ceil(peligros.length / 80) * 5 + 8;
        }
        
        const controles = permiso.controlesImplementar || '';
        if (controles) {
            doc.text(`Controles: ${controles}`, 20, yProc, { maxWidth: 170 });
            yProc += Math.ceil(controles.length / 80) * 5 + 8;
        }
        
        if (!actividades && !peligros && !controles) {
            doc.text('El Coordinador de Trabajo En Alturas con su grupo de trabajo deberá describir las actividades a realizar, identificar los peligros, valorar los riesgos y establecer los controles relacionados con caída de personas, caída de objetos, riesgos de origen eléctrico, la señalización y delimitación del área a intervenir.', 20, yProc, { maxWidth: 170 });
            yProc += 20;
        }
        
        // 3. CONDICIONES Y APTITUD DEL TRABAJADOR
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.text('3. CONDICIONES Y APTITUD DEL TRABAJADOR', 20, yProc + 5);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        
        const condicionesTrabajador = [
            { nombre: 'verificoAfiliacion', texto: 'Se verificó afiliación vigente a Seguridad Social y constancia capacitación en trabajo en alturas' },
            { nombre: 'reunionPlanificacion', texto: 'Se realizó reunión inicial y se explicó temática de planificación' },
            { nombre: 'procedimientoCapacitado', texto: 'Le explicaron el procedimiento y se siente capaz de ejecutarlo' },
            { nombre: 'primerosAuxilios', texto: 'Recibió entrenamiento en primeros auxilios y técnicas RCP en el último año' },
            { nombre: 'noIngirioLicor', texto: 'No ingirió licor en las últimas 24 horas' },
            { nombre: 'comioReciente', texto: 'Ha comido en las últimas 4 horas' },
            { nombre: 'durmoSuficiente', texto: 'Durmió más de 6 horas antes de iniciar esta jornada' },
            { nombre: 'sinObjetosPersonales', texto: 'Se retiró cadenas, relojes, pulseras, celulares' },
            { nombre: 'noMedicamentos', texto: 'No está tomando medicamentos que afecten sus condiciones' },
            { nombre: 'condicionesOptimas', texto: 'Se encuentra en condiciones de realizar las actividades asignadas' }
        ];
        
        let yCondicion = yProc + 13;
        if (yCondicion > 250) {
            doc.addPage();
            yCondicion = 30;
        }
        
        condicionesTrabajador.forEach(condicion => {
            const checked = permiso[condicion.nombre] === true;
            const checkbox = checked ? '☑' : '☐';
            doc.text(`${checkbox} ${condicion.texto}`, 20, yCondicion, { maxWidth: 170 });
            yCondicion += 6;
        });
        
        // 4. ELEMENTOS DE PROTECCIÓN PERSONAL
        if (yCondicion + 60 > 280) {
            doc.addPage();
            yCondicion = 20;
        }
        
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.text('4. ELEMENTOS DE PROTECCIÓN PERSONAL', 20, yCondicion + 10);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        
        const eppList = [
            { nombre: 'cascoDielectrico', texto: 'Casco Dieléctrico con Barbuquejo Tipo II' },
            { nombre: 'gafasSeguridad', texto: 'Gafas de Seguridad' },
            { nombre: 'proteccionRespiratoria', texto: 'Protección Respiratoria' },
            { nombre: 'ropaTrabajo', texto: 'Dotación (Ropa de Trabajo)' },
            { nombre: 'guantesSeguridad', texto: 'Guantes de Seguridad' },
            { nombre: 'botasDielectricas', texto: 'Botas Dieléctricas' },
            { nombre: 'balaclava', texto: 'Balaclava o Monja' },
            { nombre: 'proteccionSolar', texto: 'Protección Solar' }
        ];
        
        let yEpp = yCondicion + 18;
        eppList.forEach(epp => {
            const checked = permiso[epp.nombre] === true;
            const checkbox = checked ? '☑' : '☐';
            doc.text(`${checkbox} ${epp.texto}`, 20, yEpp);
            yEpp += 6;
        });
        
        // Nueva página para firmas
        doc.addPage();
        
        // 5. FIRMAS
        doc.setFont('helvetica', 'bold');
        doc.text('5. FIRMAS EN CONSTANCIA', 20, 30);
        doc.setFont('helvetica', 'normal');
        
        doc.text('Quien Autoriza:', 20, 45);
        doc.text('Coordinador de Grupo:', 20, 75);
        doc.text('Fdo. Hugo Jurado Grijalba', 20, 83);
        
        doc.text('Técnico Responsable:', 20, 105);
        doc.text(`Fdo. ${trabajo.tecnico || '________________'}`, 20, 113);
        doc.text(`C.C. ${trabajo.cedula || '_______________'}`, 20, 121);
        
        // Observaciones finales
        doc.setFont('helvetica', 'bold');
        doc.text('OBSERVACIONES:', 20, 140);
        doc.setFont('helvetica', 'normal');
        doc.text(`${trabajo.observacionesFinales || ''}`, 20, 148, { maxWidth: 170 });
        
        // Pie de página
        doc.setFontSize(8);
        doc.text('Centrales Eléctricas de Nariño S.A.E.S.P.', 105, 280, { align: 'center' });
        
        // Descargar el PDF
        const fileName = `Orden_Trabajo_${trabajo.circuito || 'Sin_Circuito'}_${new Date().toISOString().split('T')[0]}.pdf`;
        doc.save(fileName);
    }

    // Función para agregar sección de evidencias con fotos organizadas
    addEvidenciasSection(doc, trabajo) {
        console.log('🔍 GENERANDO EVIDENCIAS - Trabajo:', trabajo.id);
        console.log('🔍 FOTOS DISPONIBLES:', trabajo.fotos ? trabajo.fotos.length : 0);
        
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(12);
        doc.text('4. EVIDENCIAS', 105, 20, { align: 'center' });
        
        let yPos = 30;
        
        // DEBUG: Log detallado de fotos
        if (trabajo.fotos) {
            trabajo.fotos.forEach((foto, index) => {
                console.log(`📸 Foto ${index + 1}:`, {
                    id: foto.id,
                    type: foto.type,
                    hasImageData: !!foto.imageData,
                    hasBlob: !!foto.blob,
                    timestamp: foto.timestamp
                });
            });
        }
        
        if (!trabajo.fotos || trabajo.fotos.length === 0) {
            console.log('⚠️ NO HAY FOTOS para procesar en evidencias');
            doc.setFont('helvetica', 'normal');
            doc.text('No se han registrado evidencias fotográficas', 105, yPos, { align: 'center' });
            return;
        }
        
        console.log('🎯 PROCESANDO FOTOS PARA PDF - Total:', trabajo.fotos.length);

        console.log(`🎯 PROCESANDO ${trabajo.fotos.length} FOTOS para PDF`);

        // Organizar fotos por categorías
        const fotosPorCategoria = {
            'antes': [],
            'durante': [], 
            'despues': [],
            'transformador_antiguo': [],
            'transformador_nuevo': [],
            'placa_antigua': [],
            'placa_nueva': [],
            'poste': []
        };

        // Clasificar fotos
        trabajo.fotos.forEach(foto => {
            if (fotosPorCategoria[foto.type]) {
                fotosPorCategoria[foto.type].push(foto);
                console.log(`📸 Foto agregada a categoría "${foto.type}"`);
            } else {
                console.warn(`⚠️ Foto con tipo no reconocido: ${foto.type}`);
            }
        });

        // Mapeo de títulos para el PDF
        const titulosPDF = {
            'antes': 'FOTOS ANTES',
            'durante': 'FOTOS DURANTE',
            'despues': 'FOTOS DESPUÉS',
            'transformador_antiguo': 'FOTO DE TRAFO ANTIGUA',
            'transformador_nuevo': 'FOTO DE TRAFO NUEVA',
            'placa_antigua': 'FOTO DE PLACA ANTIGUA',
            'placa_nueva': 'FOTO DE PLACA NUEVA',
            'poste': 'FOTO POSTE NUEVO'
        };

        // Procesar cada categoría
        Object.keys(fotosPorCategoria).forEach(categoria => {
            const fotos = fotosPorCategoria[categoria];
            const titulo = titulosPDF[categoria];

            if (fotos.length === 0) return;

            console.log(`📋 Procesando ${fotos.length} fotos de ${categoria}`);

            // Nueva página si es necesario
            if (yPos > 200) {
                doc.addPage();
                yPos = 30;
            }

            // Título de la sección
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(11);
            doc.text(titulo, 20, yPos);
            yPos += 10;

            // Procesar cada foto de la categoría
            fotos.forEach((foto, index) => {
                if (yPos > 250) {
                    doc.addPage();
                    yPos = 30;
                }

                try {
                    console.log(`🖼️ Procesando foto ${index + 1} de ${categoria}`);

                    // Verificar datos de la foto
                    if (!foto.imageData && !foto.blob) {
                        console.error(`❌ Foto sin datos de imagen:`, foto);
                        doc.setFont('helvetica', 'normal');
                        doc.setFontSize(8);
                        doc.text(`Error: Foto sin datos válidos`, 20, yPos);
                        yPos += 10;
                        return;
                    }

                    let imgData = foto.imageData;

                    // Para fotos de cámara (blob), intentar convertir
                    if (!imgData && foto.blob) {
                        try {
                            // Crear URL temporal para el blob
                            const blobUrl = URL.createObjectURL(foto.blob);
                            imgData = blobUrl;
                            console.log(`🔄 Blob convertido para foto ${index + 1}`);
                        } catch (blobError) {
                            console.error(`❌ Error convirtiendo blob:`, blobError);
                        }
                    }

                    if (imgData) {
                        // Agregar imagen al PDF (más grande: 120x90 pixels)
                        doc.addImage(imgData, 'JPEG', 20, yPos, 120, 90);
                        
                        // Información adicional
                        doc.setFont('helvetica', 'normal');
                        doc.setFontSize(8);
                        
                        // Timestamp
                        if (foto.timestamp) {
                            const timestamp = new Date(foto.timestamp).toLocaleString();
                            doc.text(`Timestamp: ${timestamp}`, 20, yPos + 100);
                        }
                        
                        // Coordenadas para fotos de poste
                        if (categoria === 'poste' && foto.coords) {
                            const coords = foto.coords;
                            doc.text(`Coordenadas: ${coords.latitude?.toFixed(6) || coords.lat}, ${coords.longitude?.toFixed(6) || coords.lng}`, 20, yPos + 110);
                        }
                        
                        yPos += 125; // Más espacio para foto más grande
                        console.log(`✅ Foto ${index + 1} de ${categoria} procesada exitosamente`);
                    } else {
                        // Fallback para fotos sin datos válidos
                        doc.setFont('helvetica', 'normal');
                        doc.setFontSize(8);
                        doc.text(`⚠️ Foto ${index + 1}: Datos no disponibles`, 20, yPos);
                        yPos += 10;
                    }

                } catch (error) {
                    console.error(`❌ Error procesando foto ${index + 1}:`, error);
                    doc.setFont('helvetica', 'normal');
                    doc.setFontSize(8);
                    doc.text(`Error cargando foto ${index + 1}`, 20, yPos);
                    yPos += 10;
                }
            });

            yPos += 15; // Espacio entre categorías
        });

        console.log('🎉 Procesamiento de evidencias completado');
    }

    // Función para exportar todos los trabajos
    async exportarTodosPDF() {
        const trabajos = await this.getAllFromDB('trabajos');
        if (trabajos.length === 0) {
            alert('No hay trabajos para exportar');
            return;
        }

        const { jsPDF } = window.jspdf;
        const doc = new jsPDF('p', 'mm', 'a4');
        
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(16);
        doc.text('REPORTE GENERAL DE TRABAJOS', 105, 20, { align: 'center' });
        
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.text(`Total de trabajos: ${trabajos.length}`, 105, 30, { align: 'center' });
        doc.text(`Fecha de generación: ${new Date().toLocaleDateString()}`, 105, 38, { align: 'center' });
        
        // Tabla resumen
        let yPos = 50;
        doc.setFont('helvetica', 'bold');
        doc.text('RESUMEN DE TRABAJOS:', 20, yPos);
        yPos += 10;
        
        doc.setFont('helvetica', 'normal');
        trabajos.forEach((trabajo, index) => {
            if (yPos > 270) {
                doc.addPage();
                yPos = 20;
            }
            doc.text(`${index + 1}. Orden: ${trabajo.orden || 'N/A'} | Circuito: ${trabajo.circuito || 'N/A'} | Fecha: ${trabajo.fechaCreacion || 'N/A'}`, 20, yPos);
            yPos += 8;
        });
        
        const fileName = `Reporte_Trabajos_${new Date().toISOString().split('T')[0]}.pdf`;
        doc.save(fileName);
    }

    // Obtener datos del trabajo actual desde los formularios
    getCurrentTrabajoData() {
        const ordenData = this.getFormData('ordenForm');
        const permisoData = this.getFormData('permisoForm');
        const profile = this.getUserProfile();
        
        return {
            tipoEvento: ordenData.tipoEvento || '',
            consignacion: `SGC-CDC-${ordenData.consignacion || ''}`,
            zona: ordenData.zona || '',
            circuito: ordenData.circuito || '',
            codigoTrabajo: ordenData.codigoTrabajo || '',
            fechaInicio: ordenData.fechaInicio || '',
            fechaFin: ordenData.fechaFin || '',
            horaFin: ordenData.horaFin || '',
            municipio: ordenData.municipio || '',
            coordinador: ordenData.coordinadorAsignado || '',
            descripcionTrabajo: ordenData.descripcionTrabajos || '',
            observaciones: ordenData.observaciones || '',
            codigoFalla: ordenData.codigoFalla || '',
            subestacion: ordenData.subestacion || '',
            codigoEstructura: ordenData.codigoEstructura || '',
            obsEjecucion: ordenData.observacionesEjecucion || '',
            alturaPromedio: permisoData.alturaPromedio || '',
            ubicacion: permisoData.ubicacion || '',
            tecnico: profile.nombre || '',
            cedula: profile.cedula || '',
            materiales: ordenData.materiales || [],
            observacionesFinales: ordenData.observaciones || '',
            // Agregar códigos seleccionados
            codigosSeleccionados: this.codigosSeleccionados || []
        };
    }

    // Funciones de base de datos
    async saveToDB(storeName, data) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readwrite');
            const store = transaction.objectStore(storeName);
            const request = store.put(data);
            
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    async getAllFromDB(storeName) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readonly');
            const store = transaction.objectStore(storeName);
            const request = store.getAll();
            
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    async deleteFromDB(storeName, id) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([storeName], 'readwrite');
            const store = transaction.objectStore(storeName);
            const request = store.delete(id);
            
            request.onsuccess = () => resolve();
            request.onerror = () => reject(request.error);
        });
    }

    async clearDB() {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction(['trabajos', 'fotos'], 'readwrite');
            const stores = ['trabajos', 'fotos'];
            
            let completed = 0;
            stores.forEach(storeName => {
                const store = transaction.objectStore(storeName);
                const request = store.clear();
                
                request.onsuccess = () => {
                    completed++;
                    if (completed === stores.length) {
                        resolve();
                    }
                };
                request.onerror = () => reject(request.error);
            });
        });
    }

    // ========================================
    // PANEL DE DEBUG - PARA DIAGNÓSTICO
    // ========================================

    initDebugPanel() {
        // Referencias a elementos del debug
        this.debugPanel = document.getElementById('debugPanel');
        this.debugContent = document.getElementById('debugContent');
        
        // Botones
        const showDebugBtn = document.getElementById('showDebugBtn');
        const toggleDebugBtn = document.getElementById('toggleDebug');
        const refreshDebugBtn = document.getElementById('refreshDebug');
        const forceSaveBtn = document.getElementById('forceSave');

        // Event listeners
        if (showDebugBtn) {
            showDebugBtn.addEventListener('click', () => this.toggleDebugPanel());
        }
        
        if (toggleDebugBtn) {
            toggleDebugBtn.addEventListener('click', () => this.toggleDebugPanel());
        }
        
        if (refreshDebugBtn) {
            refreshDebugBtn.addEventListener('click', () => this.updateDebugInfo());
        }
        
        if (forceSaveBtn) {
            forceSaveBtn.addEventListener('click', () => this.forceSaveTrabajo());
        }

        // Actualizar info de debug cada 3 segundos
        setInterval(() => {
            if (this.debugPanel.style.display !== 'none') {
                this.updateDebugInfo();
            }
        }, 3000);

        console.log('🔧 Panel de debug inicializado');
    }

    toggleDebugPanel() {
        if (this.debugPanel.style.display === 'none') {
            this.debugPanel.style.display = 'block';
            this.updateDebugInfo();
            console.log('🔧 Panel de debug activado');
        } else {
            this.debugPanel.style.display = 'none';
            console.log('🔧 Panel de debug desactivado');
        }
    }

    updateDebugInfo() {
        const trabajo = this.trabajoActual;
        
        // Elementos de debug
        const trabajoId = document.getElementById('debugTrabajoId');
        const materiales = document.getElementById('debugMateriales');
        const fotos = document.getElementById('debugFotos');
        const estado = document.getElementById('debugEstado');
        const actualizacion = document.getElementById('debugActualizacion');

        if (trabajoId) {
            trabajoId.textContent = trabajo ? trabajo.id : 'No cargado';
        }
        
        if (materiales) {
            materiales.textContent = trabajo && trabajo.materiales ? trabajo.materiales.length : 0;
        }
        
        if (fotos) {
            fotos.textContent = trabajo && trabajo.fotos ? trabajo.fotos.length : 0;
            console.log(`🔍 Debug: ${trabajo && trabajo.fotos ? trabajo.fotos.length : 0} fotos en trabajo actual`);
        }
        
        if (estado) {
            estado.textContent = trabajo ? (trabajo.estado || 'Sin estado') : 'No iniciado';
        }
        
        if (actualizacion) {
            actualizacion.textContent = new Date().toLocaleTimeString();
        }
    }

    async forceSaveTrabajo() {
        console.log('🔧 Forzando guardado de trabajo...');
        if (this.trabajoActual) {
            try {
                await this.saveTrabajo();
                console.log('✅ Guardado forzado completado');
                this.updateDebugInfo();
                alert('✅ Trabajo guardado forzosamente');
            } catch (error) {
                console.error('❌ Error en guardado forzado:', error);
                alert('❌ Error en guardado forzado');
            }
        } else {
            alert('⚠️ No hay trabajo actual para guardar');
        }
    }
    
    // Verificar que las funciones estén disponibles globalmente
    console.log('✅ Aplicación inicializada correctamente');
    console.log('✅ Funciones del historial disponibles:', {
        exportarPDFDirecto: typeof this.exportarPDFDirecto,
        editTrabajo: typeof this.editTrabajo,
        deleteTrabajo: typeof this.deleteTrabajo,
        viewTrabajo: typeof this.viewTrabajo
    });
}

    // Verificar que las funciones estén disponibles globalmente
    console.log('✅ Aplicación inicializada correctamente');
    console.log('✅ Funciones del historial disponibles:', {
        exportarPDFDirecto: typeof this.exportarPDFDirecto,
        editTrabajo: typeof this.editTrabajo,
        deleteTrabajo: typeof this.deleteTrabajo,
        viewTrabajo: typeof this.viewTrabajo
    });
}

// Inicializar la aplicación y crear instancia global
const app = new OrdenesTrabajoApp();
// También crear una referencia global adicional por compatibilidad
window.app = app;