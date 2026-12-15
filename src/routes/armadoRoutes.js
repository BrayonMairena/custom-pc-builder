const express = require('express');
const router = express.Router();
const armadoController = require('../controllers/armadoController');
const { checkRole } = require('../middlewares/authMiddleware');

/**
 * @swagger
 * tags:
 *   name: Armados
 *   description: Flujo de Solicitudes y Facturación
 */

/**
 * @swagger
 * /api/armados/metodos-pago:
 *   get:
 *     summary: Obtiene la lista de métodos de pago disponibles
 *     tags: [Armados]
 *     responses:
 *       200:
 *         description: Lista de métodos de pago válidos
 *       401:
 *         description: No autorizado
 */
// Ruta para consultar métodos de pago (antes de /:id)
router.get('/metodos-pago', checkRole(['CLIENTE', 'VENDEDOR', 'GERENTE', 'ADMIN']), armadoController.getMetodosPago);

/**
 * @swagger
 * /api/armados:
 *   post:
 *     summary: CLIENTE - Genera una solicitud de compra (Arma equipo)
 *     tags: [Armados]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               nombre:
 *                 type: string
 *                 example: "PC Gamer de Cliente"
 *               clienteId:
 *                 type: integer
 *                 example: 1
 *               metodoEntrega:
 *                 type: string
 *                 enum: [EMAIL, SMS]
 *                 example: "SMS"
 *               contactoEntrega:
 *                 type: string
 *                 example: "8888-7777"
 *               componentes:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     componenteId:
 *                       type: integer
 *                       example: 1
 *                     cantidad:
 *                       type: integer
 *                       example: 1
 *     responses:
 *       201:
 *         description: Solicitud generada
 */
// Solo CLIENTE y ADMIN pueden generar la solicitud
router.post('/', checkRole(['CLIENTE', 'ADMIN']), armadoController.createArmado);

/**
 * @swagger
 * /api/armados/{id}/recepcionar:
 *   put:
 *     summary: VENDEDOR/GERENTE - Recepciona la solicitud del cliente
 *     tags: [Armados]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Solicitud recepcionada
 */
// Solo VENDEDOR, GERENTE y ADMIN pueden recepcionar
router.put('/:id/recepcionar', checkRole(['VENDEDOR', 'GERENTE', 'ADMIN']), armadoController.recepcionarSolicitud);

/**
 * @swagger
 * /api/armados/{id}/facturar:
 *   put:
 *     summary: VENDEDOR/GERENTE - Genera la factura final y la envía por EMAIL o SMS
 *     tags: [Armados]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               metodoPago:
 *                 type: string
 *                 enum: ["Tarjeta de Crédito", "Tarjeta de Débito", "Efectivo", "Transferencia Bancaria"]
 *                 example: "Tarjeta de Crédito"
 *     responses:
 *       200:
 *         description: Factura generada y enviada
 *       400:
 *         description: La solicitud debe ser recepcionada antes de facturar o método de pago inválido
 *       404:
 *         description: Solicitud no encontrada
 */
// Solo VENDEDOR, GERENTE y ADMIN pueden facturar
router.put('/:id/facturar', checkRole(['VENDEDOR', 'GERENTE', 'ADMIN']), armadoController.facturarSolicitud);

/**
 * @swagger
 * /api/armados:
 *   get:
 *     summary: Obtiene todas las solicitudes/facturas
 *     tags: [Armados]
 *     responses:
 *       200:
 *         description: Lista de armados
 */
// Las rutas GET de armados pueden ser vistas por todos los roles autenticados
router.get('/', armadoController.getAllArmados);

/**
 * @swagger
 * /api/armados/{id}:
 *   get:
 *     summary: Obtiene una solicitud por ID
 *     tags: [Armados]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Solicitud encontrada
 *       404:
 *         description: Solicitud no encontrada
 */
router.get('/:id', armadoController.getArmadoById);

module.exports = router;