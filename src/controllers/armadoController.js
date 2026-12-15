const prisma = require('../lib/prisma');

// 1. Crear una Solicitud de Compra (CLIENTE)
exports.createArmado = async (req, res) => {
    try {
        // Recibimos los nuevos campos del cliente
        const { nombre, clienteId, componentes, metodoEntrega, contactoEntrega } = req.body; 

        if (!componentes || componentes.length === 0) {
            return res.status(400).json({ error: 'Debe incluir al menos un componente' });
        }

        let subtotal = 0;
        const detallesData = [];

        // Validar existencia y stock
        for (let item of componentes) {
            const comp = await prisma.componente.findUnique({ where: { id: parseInt(item.componenteId) } });
            
            if (!comp) return res.status(404).json({ error: `Componente ID ${item.componenteId} no existe` });
            if (comp.stock < item.cantidad) {
                return res.status(400).json({ error: `Stock insuficiente para ${comp.nombre}. Disponible: ${comp.stock}, Solicitado: ${item.cantidad}` });
            }

            subtotal += Number(comp.precio) * item.cantidad;
            
            detallesData.push({
                componenteId: parseInt(item.componenteId),
                cantidad: parseInt(item.cantidad)
            });
        }

        // Cálculos de la Factura (IVA 15%)
        const impuesto = subtotal * 0.15; 
        const total = subtotal + impuesto;

        // TRANSACCIÓN: Todo o nada
        const nuevoArmado = await prisma.$transaction(async (tx) => {
            // 1. Crear la solicitud con los datos de entrega
            const armado = await tx.armado.create({
                data: {
                    nombre,
                    clienteId: parseInt(clienteId),
                    subtotal: subtotal,
                    impuesto: impuesto,
                    total: total,
                    estadoSolicitud: "SOLICITADO",
                    metodoEntrega: metodoEntrega || "EMAIL",
                    contactoEntrega: contactoEntrega || "No especificado",
                    detalles: { create: detallesData }
                },
                include: { 
                    cliente: true,
                    detalles: { include: { componente: true } } 
                }
            });

            // 2. Descontar stock
            for (let item of componentes) {
                await tx.componente.update({
                    where: { id: parseInt(item.componenteId) },
                    data: { stock: { decrement: parseInt(item.cantidad) } }
                });
            }

            return armado;
        });

        res.status(201).json({ 
            mensaje: 'Solicitud de compra generada y stock actualizado correctamente', 
            factura: { ...nuevoArmado, subtotal: Number(nuevoArmado.subtotal), impuesto: Number(nuevoArmado.impuesto), total: Number(nuevoArmado.total) }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error interno al crear el armado (Transacción revertida)' });
    }
};

// 2. Obtener todas las solicitudes/facturas
exports.getAllArmados = async (req, res) => {
    try {
        const armados = await prisma.armado.findMany({
            include: { cliente: true, detalles: { include: { componente: true } } }
        });
        const respuesta = armados.map(a => ({ 
            ...a, 
            subtotal: Number(a.subtotal), 
            impuesto: Number(a.impuesto), 
            total: Number(a.total) 
        }));
        res.status(200).json(respuesta);
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener armados' });
    }
};

// 3. Obtener una solicitud por ID
exports.getArmadoById = async (req, res) => {
    try {
        const { id } = req.params;
        const armado = await prisma.armado.findUnique({
            where: { id: parseInt(id) },
            include: { cliente: true, detalles: { include: { componente: true } } }
        });
        if (!armado) return res.status(404).json({ error: 'Armado no encontrado' });
        res.status(200).json({ 
            ...armado, 
            subtotal: Number(armado.subtotal), 
            impuesto: Number(armado.impuesto), 
            total: Number(armado.total) 
        });
    } catch (error) {
        res.status(500).json({ error: 'Error al buscar armado' });
    }
};

// 4. VENDEDOR/GERENTE - Recepcionar la solicitud
exports.recepcionarSolicitud = async (req, res) => {
    try {
        const { id } = req.params;
        
        const armado = await prisma.armado.findUnique({ where: { id: parseInt(id) } });
        if (!armado) return res.status(404).json({ error: 'Solicitud no encontrada' });
        if (armado.estadoSolicitud !== 'SOLICITADO') {
            return res.status(400).json({ error: 'La solicitud ya fue procesada o facturada' });
        }

        const actualizado = await prisma.armado.update({
            where: { id: parseInt(id) },
            data: { estadoSolicitud: 'RECEPCIONADO' }
        });

        res.status(200).json({ mensaje: 'Solicitud recepcionada correctamente', armado: actualizado });
    } catch (error) {
        res.status(500).json({ error: 'Error al recepcionar la solicitud' });
    }
};

// 5. VENDEDOR/GERENTE - Generar Factura Final (Con validación de método de pago)
exports.facturarSolicitud = async (req, res) => {
    try {
        const { id } = req.params;
        const { metodoPago } = req.body;

        const metodosValidos = [
            "Tarjeta de Crédito", 
            "Tarjeta de Débito", 
            "Efectivo", 
            "Transferencia Bancaria"
        ];

        if (metodoPago && !metodosValidos.includes(metodoPago)) {
            return res.status(400).json({ 
                error: `Método de pago no válido. Use uno de: ${metodosValidos.join(', ')}` 
            });
        }

        const armado = await prisma.armado.findUnique({ where: { id: parseInt(id) } });
        if (!armado) return res.status(404).json({ error: 'Solicitud no encontrada' });
        if (armado.estadoSolicitud !== 'RECEPCIONADO') {
            return res.status(400).json({ error: 'La solicitud debe ser recepcionada antes de facturar' });
        }

        const numeroFactura = `FAC-${Date.now()}`;

        const facturado = await prisma.armado.update({
            where: { id: parseInt(id) },
            data: { 
                estadoSolicitud: 'FACTURADO',
                numeroFactura: numeroFactura,
                metodoPago: metodoPago || "Efectivo"
            }
        });

        // SIMULACIÓN DE ENVÍO DE FACTURA
        if (facturado.metodoEntrega === "SMS") {
            console.log(`\n [SMS ENVIADO] Factura ${numeroFactura} enviada al celular: ${facturado.contactoEntrega}\n`);
        } else {
            console.log(`\n [EMAIL ENVIADO] Factura ${numeroFactura} enviada al correo: ${facturado.contactoEntrega}\n`);
        }

        res.status(200).json({ 
            mensaje: `Factura generada exitosamente (${facturado.metodoPago}) y enviada por ${facturado.metodoEntrega}`, 
            factura: facturado 
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Error al facturar la solicitud' });
    }
};

// 6. Obtener los métodos de pago disponibles (Público para clientes)
exports.getMetodosPago = async (req, res) => {
    try {
        const metodosValidos = [
            "Tarjeta de Crédito", 
            "Tarjeta de Débito", 
            "Efectivo", 
            "Transferencia Bancaria"
        ];

        res.status(200).json({
            mensaje: "Métodos de pago disponibles",
            metodosPago: metodosValidos
        });
    } catch (error) {
        res.status(500).json({ error: 'Error al obtener los métodos de pago' });
    }
};