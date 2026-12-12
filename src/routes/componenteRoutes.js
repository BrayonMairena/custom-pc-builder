const express = require('express');
const router = express.Router();
const componenteController = require('../controllers/componenteController');
const { checkRole } = require('../middlewares/authMiddleware');

/**
 * @swagger
 * tags:
 *   name: Componentes
 *   description: Catálogo de piezas y gestión de inventario
 */

/**
 * @swagger
 * /api/componentes/catalogo:
 *   get:
 *     summary: Catálogo de piezas para clientes (Solo muestra piezas con stock disponible)
 *     tags: [Componentes]
 *     responses:
 *       200:
 *         description: Lista de piezas disponibles para armar PCs
 *       401:
 *         description: No autorizado
 *       403:
 *         description: Prohibido (Requiere rol de usuario)
 */
// Esta ruta debe ir ANTES de /:id para que Express no confunda "catalogo" con un ID
router.get('/catalogo', checkRole(['CLIENTE', 'VENDEDOR', 'GERENTE', 'ADMIN']), componenteController.getCatalogo);

/**
 * @swagger
 * /api/componentes:
 *   get:
 *     summary: Obtiene todos los componentes (Inventario completo)
 *     tags: [Componentes]
 *     responses:
 *       200:
 *         description: Lista de componentes exitosa
 *       401:
 *         description: No autorizado
 *   post:
 *     summary: Crea un nuevo componente (Solo Admin/Gerente)
 *     tags: [Componentes]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - nombre
 *               - tipo
 *               - marca
 *               - precio
 *               - stock
 *             properties:
 *               nombre:
 *                 type: string
 *                 example: "RTX 4090"
 *               tipo:
 *                 type: string
 *                 example: "GPU"
 *               marca:
 *                 type: string
 *                 example: "Nvidia"
 *               precio:
 *                 type: number
 *                 example: 1500.50
 *               stock:
 *                 type: integer
 *                 example: 10
 *               proveedorId:
 *                 type: integer
 *                 example: 1
 *     responses:
 *       201:
 *         description: Componente creado exitosamente
 *       403:
 *         description: Prohibido (No tiene el rol adecuado)
 */
router.get('/', checkRole(['VENDEDOR', 'GERENTE', 'ADMIN']), componenteController.getAll);
router.post('/', checkRole(['ADMIN', 'GERENTE']), componenteController.create);

/**
 * @swagger
 * /api/componentes/{id}:
 *   get:
 *     summary: Obtiene un componente por ID
 *     tags: [Componentes]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Componente encontrado
 *       404:
 *         description: Componente no encontrado
 *   put:
 *     summary: Actualiza un componente (Solo Admin/Gerente)
 *     tags: [Componentes]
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
 *               nombre:
 *                 type: string
 *               precio:
 *                 type: number
 *               stock:
 *                 type: integer
 *     responses:
 *       200:
 *         description: Componente actualizado
 *       403:
 *         description: Prohibido (No tiene el rol adecuado)
 *   delete:
 *     summary: Elimina un componente (Solo Admin/Gerente)
 *     tags: [Componentes]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Componente eliminado
 *       403:
 *         description: Prohibido (No tiene el rol adecuado)
 */
router.get('/:id', checkRole(['VENDEDOR', 'GERENTE', 'ADMIN']), componenteController.getById);
router.put('/:id', checkRole(['ADMIN', 'GERENTE']), componenteController.update);
router.delete('/:id', checkRole(['ADMIN', 'GERENTE']), componenteController.delete);

module.exports = router;