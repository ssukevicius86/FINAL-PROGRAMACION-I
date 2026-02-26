/**
 * ========================================
 * PRODUCTOS.JS - DATOS DE PRODUCTOS
 * ========================================
 * Contiene la información de todos los productos
 * de la tienda Venom Store
 * 
 * Autor: Samanta Sukevicius
 * Proyecto: IDM Parcial 2 - Parte 2
 * Fecha: 2025
 * ========================================
 */

'use strict';

// ============================================
// CONFIGURACIÓN
// ============================================

/**
 * Configuración global de la aplicación
 */
const CONFIG = {
    LS_CLAVE_CARRITO: 'venomstore_carrito',  // Clave para localStorage
    RUTA_IMAGENES: 'img/productos/'           // Ruta base de imágenes
};


// ============================================
// CLASE PRODUCTO
// ============================================

/**
 * Clase que representa un producto de la tienda
 */
class Producto {
    /**
     * Constructor del producto
     * @param {number} id - ID único del producto
     * @param {string} nombre - Nombre del producto
     * @param {number} precio - Precio en pesos argentinos
     * @param {number} stock - Cantidad disponible
     * @param {string} descripcion - Descripción del producto
     * @param {string} categoria - Categoría (Ropa, Accesorios, etc.)
     * @param {string} imagen - Nombre del archivo de imagen
     * @param {string[]} imagenes - Array de rutas de imágenes para la galería
     */
    constructor(id, nombre, precio, stock, descripcion, categoria, imagen, imagenes) {
        this.id = id;
        this.nombre = nombre;
        this.precio = precio;
        this.stock = stock;
        this.descripcion = descripcion || 'Sin descripción';
        this.categoria = categoria || 'General';
        this.imagen = imagen;
        // Galería: usar array provisto o generar fallback con imagen principal + logo
        this.imagenes = (imagenes && imagenes.length > 0)
            ? imagenes
            : [CONFIG.RUTA_IMAGENES + imagen, 'img/logo-removebg-preview.png'];
    }

    /**
     * Obtiene la ruta completa de la imagen principal
     * @returns {string} Ruta completa a la imagen
     */
    get rutaImagen() {
        return `${CONFIG.RUTA_IMAGENES}${this.imagen}`;
    }
}


// ============================================
// CLASE ITEM CARRITO
// ============================================

/**
 * Clase que representa un ítem dentro del carrito de compras.
 * Cumple requisito: clases constructoras para elementos que se crean como instancias.
 */
class ItemCarrito {
    /**
     * @param {number}  id       - ID del producto
     * @param {string}  nombre   - Nombre del producto
     * @param {number}  precio   - Precio unitario
     * @param {string}  imagen   - Ruta completa de la imagen
     * @param {number}  cantidad - Unidades en el carrito
     * @param {number}  stock    - Stock disponible del producto
     */
    constructor(id, nombre, precio, imagen, cantidad, stock) {
        this.id       = id;
        this.nombre   = nombre;
        this.precio   = precio;
        this.imagen   = imagen;
        this.cantidad = cantidad;
        this.stock    = stock;
    }

    /** Calcula el subtotal de este ítem */
    get subtotal() {
        return this.precio * this.cantidad;
    }

    /** Incrementa la cantidad (hasta el stock disponible) */
    incrementar() {
        if (this.cantidad < this.stock) this.cantidad++;
    }

    /** Disminuye la cantidad (mínimo 1) */
    decrementar() {
        if (this.cantidad > 1) this.cantidad--;
    }

    /**
     * Convierte la instancia a un objeto plano para guardar en localStorage.
     * @returns {Object}
     */
    toPlainObject() {
        return {
            id:       this.id,
            nombre:   this.nombre,
            precio:   this.precio,
            imagen:   this.imagen,
            cantidad: this.cantidad,
            stock:    this.stock
        };
    }

    /**
     * Crea una instancia de ItemCarrito a partir de un objeto plano (localStorage).
     * @param {Object} obj
     * @returns {ItemCarrito}
     */
    static fromPlainObject(obj) {
        return new ItemCarrito(obj.id, obj.nombre, obj.precio, obj.imagen, obj.cantidad, obj.stock);
    }
}


// ============================================
// DATOS DE PRODUCTOS
// ============================================

/**
 * Array con los datos de todos los productos
 * Cada objeto contiene la información necesaria
 */
const DATOS_PRODUCTOS = [
    { 
        id: 1, 
        nombre: 'Remera Venom Classic', 
        precio: 15990, 
        stock: 10, 
        descripcion: 'Remera 100% algodón con estampado de alta calidad del simbionte. Disponible en negro.', 
        categoria: 'Ropa', 
        imagen: 'remera-venom.jpg',
        imagenes: ['img/productos/remera-venom.jpg', 'img/productos/buzo-venom.jpg', 'img/logo-removebg-preview.png']
    },
    { 
        id: 2, 
        nombre: 'Poster Venom 60x90cm', 
        precio: 8990, 
        stock: 5, 
        descripcion: 'Poster de alta resolución en papel fotográfico premium. Perfecto para decorar tu espacio.', 
        categoria: 'Decoración', 
        imagen: 'poster2.jpg',
        imagenes: ['img/productos/poster2.jpg', 'img/logo-removebg-preview.png']
    },
    { 
        id: 3, 
        nombre: 'Taza Venom Térmica', 
        precio: 6490, 
        stock: 20, 
        descripcion: 'Taza de cerámica con diseño del simbionte. Apta para microondas y lavavajillas.', 
        categoria: 'Accesorios', 
        imagen: 'taza-venom.jpg',
        imagenes: ['img/productos/taza-venom.jpg', 'img/productos/llavero-venom.jpg', 'img/logo-removebg-preview.png']
    },
    { 
        id: 4, 
        nombre: 'Llavero Venom Metal', 
        precio: 3990, 
        stock: 8, 
        descripcion: 'Llavero metálico con el logo de Venom. Acabado premium con cadena resistente.', 
        categoria: 'Accesorios', 
        imagen: 'llavero-venom.jpg',
        imagenes: ['img/productos/llavero-venom.jpg', 'img/productos/taza-venom.jpg', 'img/logo-removebg-preview.png']
    },
    { 
        id: 5, 
        nombre: 'Figura Venom Deluxe 30cm', 
        precio: 45990, 
        stock: 15, 
        descripcion: 'Figura articulada de colección con accesorios intercambiables y base de exhibición.', 
        categoria: 'Coleccionables', 
        imagen: 'figura-venom.jpg',
        imagenes: ['img/productos/figura-venom.jpg', 'img/productos/funko-venom.jpg', 'img/logo-removebg-preview.png']
    },
    { 
        id: 6, 
        nombre: 'DVD Venom Colección', 
        precio: 12990, 
        stock: 30, 
        descripcion: 'Pack con ambas películas de Venom en formato físico con contenido extra exclusivo.', 
        categoria: 'Peliculas', 
        imagen: 'dvd-venom.jpg',
        imagenes: ['img/productos/dvd-venom.jpg', 'img/logo-removebg-preview.png']
    },
    { 
        id: 7, 
        nombre: 'Gorra Venom Snapback', 
        precio: 9990, 
        stock: 12, 
        descripcion: 'Gorra ajustable con bordado del simbionte en 3D. Talle único con cierre snapback.', 
        categoria: 'Ropa', 
        imagen: 'gorra-venom.jpg',
        imagenes: ['img/productos/gorra-venom.jpg', 'img/productos/remera-venom.jpg', 'img/logo-removebg-preview.png']
    },
    { 
        id: 8, 
        nombre: 'Mochila Venom Urban', 
        precio: 24990, 
        stock: 7, 
        descripcion: 'Mochila resistente al agua con compartimento para laptop 15". Diseño exclusivo del simbionte.', 
        categoria: 'Accesorios', 
        imagen: 'mochila-venom.jpg',
        imagenes: ['img/productos/mochila-venom.jpg', 'img/logo-removebg-preview.png']
    },
    { 
        id: 9, 
        nombre: 'Funko Pop Venom #363', 
        precio: 18990, 
        stock: 25, 
        descripcion: 'Figura Funko Pop oficial de Venom. Edición especial con acabado brillante.', 
        categoria: 'Coleccionables', 
        imagen: 'funko-venom.jpg',
        imagenes: ['img/productos/funko-venom.jpg', 'img/productos/figura-venom.jpg', 'img/logo-removebg-preview.png']
    },
    { 
        id: 10, 
        nombre: 'Buzo Venom Hoodie', 
        precio: 32990, 
        stock: 6, 
        descripcion: 'Buzo canguro con capucha y estampado frontal del simbionte. Interior de algodón suave.', 
        categoria: 'Ropa', 
        imagen: 'buzo-venom.jpg',
        imagenes: ['img/productos/buzo-venom.jpg', 'img/productos/gorra-venom.jpg', 'img/logo-removebg-preview.png']
    },
    {
        id: 11,
        nombre: 'Cuadro Canvas Venom',
        precio: 19990,
        stock: 8,
        descripcion: 'Impresión artística en tela estirada sobre bastidor de madera. Estilo gallery wrap, listo para colgar.',
        categoria: 'Decoración',
        imagen: 'canvas-venom.jpg',
        imagenes: ['img/productos/canvas-venom.jpg', 'img/productos/canvas-venom2.jpg', 'img/productos/canvas-venom3.jpg']
    },
    {
        id: 12,
        nombre: 'Lámpara LED Venom',
        precio: 27990,
        stock: 10,
        descripcion: 'Lámpara de escritorio con luz LED regulable y diseño del simbionte. Perfecta para el cuarto gamer.',
        categoria: 'Decoración',
        imagen: 'lampara-venom.jpg',
        imagenes: ['img/productos/lampara-venom.jpg', 'img/productos/lampara-venom2.jpg', 'img/productos/lampara-venom3.jpg']
    },
    {
        id: 13,
        nombre: 'Reloj de Pared Venom',
        precio: 14990,
        stock: 12,
        descripcion: 'Reloj de pared con diseño de la cara del simbionte. Mecanismo silencioso. Diámetro 30cm.',
        categoria: 'Decoración',
        imagen: 'reloj-venom.jpg',
        imagenes: ['img/productos/reloj-venom.jpg', 'img/logo-removebg-preview.png']
    },
    {
        id: 14,
        nombre: 'Alfombra Venom 60x90cm',
        precio: 22990,
        stock: 7,
        descripcion: 'Alfombra antideslizante con el símbolo del simbionte. Material suave y lavable. Ideal para escritorio o habitación.',
        categoria: 'Decoración',
        imagen: 'alfombra-venom.jpg',
        imagenes: ['img/productos/alfombra-venom.jpg']
    },
    {
        id: 15,
        nombre: 'Set Stickers Venom x20',
        precio: 2990,
        stock: 50,
        descripcion: 'Pack de 20 vinilos decorativos resistentes al agua. Ideales para paredes, notebooks, autos y más.',
        categoria: 'Decoración',
        imagen: 'stickers-venom.jpg',
        imagenes: ['img/productos/stickers-venom.jpg', 'img/logo-removebg-preview.png']
    },
    {
        id: 16,
        nombre: 'Cojín Venom Premium',
        precio: 11990,
        stock: 15,
        descripcion: 'Funda de almohadón con estampado sublimado del simbionte. Incluye relleno antialérgico. 45x45cm.',
        categoria: 'Decoración',
        imagen: 'cojin-venom.jpg',
        imagenes: ['img/productos/cojin-venom.jpg', 'img/productos/cojin-venom2.jpg']
    },
    {
        id: 17,
        nombre: 'Busto Venom Resina',
        precio: 38990,
        stock: 4,
        descripcion: 'Busto decorativo de Venom en resina pintada a mano. Pieza única para exhibir en repisas o estantes.',
        categoria: 'Decoración',
        imagen: 'busto-venom.jpg',
        imagenes: ['img/productos/busto-venom.jpg', 'img/productos/escultura-venom.jpg', 'img/logo-removebg-preview.png']
    },
    {
        id: 18,
        nombre: 'Marco de Foto Venom',
        precio: 7990,
        stock: 20,
        descripcion: 'Marco para foto de resina con detalles del simbionte en los bordes. Apto para foto 10x15cm.',
        categoria: 'Decoración',
        imagen: 'marco-venom.jpg',
        imagenes: ['img/productos/marco-venom.jpg', 'img/logo-removebg-preview.png']
    }
];


// ============================================
// CREAR INSTANCIAS DE PRODUCTOS
// ============================================

/**
 * Array de objetos Producto creados a partir de DATOS_PRODUCTOS
 * Usamos map() para transformar cada objeto plano en una instancia de Producto
 */
const productos = DATOS_PRODUCTOS.map(data => 
    new Producto(
        data.id, 
        data.nombre, 
        data.precio, 
        data.stock, 
        data.descripcion, 
        data.categoria, 
        data.imagen,
        data.imagenes
    )
);


// ============================================
// EXPONER EN WINDOW
// ============================================
// window.productos es un dato compartido entre scripts (no una función),
// necesario para que main.js y detalle-producto.js accedan al catálogo.
// La alternativa (ES Modules) requiere servidor HTTP y no funciona con file://.
window.productos = productos;

console.log('✅ Productos cargados:', productos.length);


// ============================================
// FIN DEL ARCHIVO
// ============================================
