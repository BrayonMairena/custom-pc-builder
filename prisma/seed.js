const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

async function main() {
    console.log('Iniciando seeding...');

    // 1. Crear Usuarios (Admin y Cliente)
    const salt = await bcrypt.genSalt(10);
    const pass = await bcrypt.hash('123456', salt);

    await prisma.usuario.upsert({
        where: { email: 'admin@test.com' },
        update: {},
        create: { nombre: 'Admin', email: 'admin@test.com', password: pass, rol: 'ADMIN' }
    });
    
    await prisma.usuario.upsert({
        where: { email: 'cliente@test.com' },
        update: {},
        create: { nombre: 'Cliente', email: 'cliente@test.com', password: pass, rol: 'CLIENTE' }
    });

    // 2. Crear Proveedor
    const prov = await prisma.proveedor.create({
        data: { nombre: 'Proveedor Global', telefono: '555-0000' }
    });

    // 3. Crear 20 Componentes
    const componentes = [
        { nombre: 'Ryzen 5', tipo: 'CPU', marca: 'AMD', precio: 150, stock: 10 },
        { nombre: 'Core i5', tipo: 'CPU', marca: 'Intel', precio: 160, stock: 8 },
        { nombre: 'RTX 3060', tipo: 'GPU', marca: 'Nvidia', precio: 300, stock: 5 },
        { nombre: 'RTX 4070', tipo: 'GPU', marca: 'Nvidia', precio: 600, stock: 3 },
        { nombre: 'RX 6600', tipo: 'GPU', marca: 'AMD', precio: 220, stock: 7 },
        { nombre: 'RAM 16GB', tipo: 'RAM', marca: 'Corsair', precio: 60, stock: 20 },
        { nombre: 'RAM 8GB', tipo: 'RAM', marca: 'Kingston', precio: 35, stock: 15 },
        { nombre: 'B550M', tipo: 'Motherboard', marca: 'MSI', precio: 100, stock: 10 },
        { nombre: 'Z690', tipo: 'Motherboard', marca: 'Asus', precio: 200, stock: 5 },
        { nombre: 'SSD 1TB', tipo: 'Almacenamiento', marca: 'Samsung', precio: 90, stock: 15 },
        { nombre: 'SSD 500GB', tipo: 'Almacenamiento', marca: 'Kingston', precio: 50, stock: 25 },
        { nombre: 'Fuente 750W', tipo: 'Fuente', marca: 'EVGA', precio: 80, stock: 10 },
        { nombre: 'Fuente 600W', tipo: 'Fuente', marca: 'Corsair', precio: 60, stock: 12 },
        { nombre: 'Gabinete RGB', tipo: 'Gabinete', marca: 'NZXT', precio: 90, stock: 8 },
        { nombre: 'Gabinete Mid', tipo: 'Gabinete', marca: 'Lian Li', precio: 70, stock: 10 },
        { nombre: 'Monitor 24"', tipo: 'Monitor', marca: 'LG', precio: 150, stock: 6 },
        { nombre: 'Monitor 27"', tipo: 'Monitor', marca: 'Asus', precio: 250, stock: 4 },
        { nombre: 'Teclado Mecánico', tipo: 'Periférico', marca: 'Razer', precio: 80, stock: 15 },
        { nombre: 'Mouse Gamer', tipo: 'Periférico', marca: 'Logitech', precio: 50, stock: 20 },
        { nombre: 'Cooler CPU', tipo: 'Refrigeración', marca: 'Cooler Master', precio: 40, stock: 12 },
    ];

    for (let c of componentes) {
        await prisma.componente.create({
            data: { ...c, proveedorId: prov.id }
        });
    }

    console.log(' Seeding completado: 2 Usuarios, 1 Proveedor y 20 Componentes creados.');
}

main()
    .catch((e) => console.error(e))
    .finally(async () => await prisma.$disconnect());