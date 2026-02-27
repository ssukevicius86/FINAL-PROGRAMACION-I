/**
 * ========================================
 * VENOM STORE - MAIN.JS
 * ========================================
 * Script principal de la tienda
 * Maneja: Navegación, Productos, Carrito
 * 
 * Autor: Samanta Sukevicius
 * Proyecto: IDM Parcial 2 - Parte 2
 * Fecha: 2025
 * ========================================
 */

'use strict';

// Auxiliar reusable: crea un <path> SVG con el d especificado.
// Se define fuera del IIFE para poder usarlo también en el bloque de login.
function crearPathSVG(d) {
    const ruta = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    ruta.setAttribute('d', d);
    return ruta;
}

// ========================================
// MÓDULO PRINCIPAL (IIFE para evitar contaminar window)
// ========================================

const VenomStore = (function() {
    
    // ========================================
    // VARIABLES PRIVADAS DEL MÓDULO
    // ========================================
    const LS_CLAVE_CARRITO = 'venomstore_carrito';
    let temporizadorBanner = null;  // Referencia al setTimeout del banner para poder limpiarlo
    
    
    // ========================================
    // FUNCIONES DE UTILIDAD
    // ========================================
    
    /**
     * Obtiene el carrito desde localStorage
     * @returns {Array} Array de productos en el carrito
     */
    function obtenerCarrito() {
        return JSON.parse(localStorage.getItem(LS_CLAVE_CARRITO)) || [];
    }
    
    /**
     * Guarda el carrito en localStorage
     * @param {Array} carrito - Array de productos
     */
    function guardarCarrito(carrito) {
        localStorage.setItem(LS_CLAVE_CARRITO, JSON.stringify(carrito));
    }
    
    // ========================================
    // INICIALIZACIÓN
    // ========================================
    
    /**
     * Inicializa la aplicación
     */
    function init() {
        initNavegacion();
        initProductos();
        initEventosGlobales();
        verificarNavegacionHash();
    }
    
    /**
     * Verifica si la URL tiene un hash y navega a esa sección
     */
    function verificarNavegacionHash() {
        const hash = window.location.hash;
        if (hash) {
            const target = hash.replace('#', '');
            const menuItem = document.querySelector('.menu-left-item[data-content="' + target + '"]');
            if (menuItem) {
                menuItem.click();
            }
        }
    }

    // Permite navegar desde los links del footer (y cualquier enlace con hash)
    window.addEventListener('hashchange', verificarNavegacionHash);
    
    
    // ========================================
    // NAVEGACIÓN
    // ========================================
    
    /**
     * Inicializa la navegación entre secciones
     */
    function initNavegacion() {
        const menuItems = document.querySelectorAll('.menu-left-item');
        
        menuItems.forEach(function(item) {
            item.addEventListener('click', function(e) {
                e.preventDefault();
                
                const target = this.getAttribute('data-content');
                
                // Quitar clase 'active' de todos los items del menú
                menuItems.forEach(function(i) { 
                    i.classList.remove('active'); 
                });
                this.classList.add('active');
                
                // Eliminar la sección del carrito del DOM si existe (destrucción dinámica)
                const carritoExistente = document.getElementById('content-carrito');
                if (carritoExistente) {
                    carritoExistente.remove();
                }
                
                // Desactivar todas las secciones estáticas
                document.querySelectorAll('.content-section').forEach(function(s) { 
                    s.classList.remove('active'); 
                });
                
                if (target === 'carrito') {
                    // Crear la sección del carrito dinámicamente
                    const seccionCarrito = crearSeccionCarrito();
                    seccionCarrito.classList.add('active');
                    const contentCenter = document.querySelector('.content-center');
                    const footerVenom = contentCenter.querySelector('.footer-venom');
                    if (footerVenom) {
                        contentCenter.insertBefore(seccionCarrito, footerVenom);
                    } else {
                        contentCenter.append(seccionCarrito);
                    }
                    renderCarrito();
                } else {
                    const targetSection = document.getElementById('content-' + target);
                    if (targetSection) {
                        targetSection.classList.add('active');
                    }
                }
            });
        });
    }
    
    
    // ========================================
    // CREACIÓN DINÁMICA DE LA SECCIÓN CARRITO
    // ========================================
    
    /**
     * Llena un contenedor con los elementos estándar del carrito.
     * Reutilizable al crear la sección y al cancelar el checkout.
     * @param {HTMLElement} contenedor
     */
    function crearContenidoCarritoEstandar(contenedor) {
        contenedor.textContent = '';
        
        const carritoVacio = document.createElement('div');
        carritoVacio.id = 'carrito-vacio';
        carritoVacio.className = 'carrito-vacio';
        const svgVacio = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svgVacio.setAttribute('width', '80'); svgVacio.setAttribute('height', '80');
        svgVacio.setAttribute('fill', 'currentColor'); svgVacio.setAttribute('viewBox', '0 0 16 16'); svgVacio.setAttribute('aria-hidden', 'true');
        svgVacio.append(crearPathSVG('M8 1a2.5 2.5 0 0 1 2.5 2.5V4h-5v-.5A2.5 2.5 0 0 1 8 1m3.5 3v-.5a3.5 3.5 0 1 0-7 0V4H1v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V4z'));
        const h3Vacio = document.createElement('h3');
        h3Vacio.textContent = 'Tu carrito está vacío';
        const pVacio = document.createElement('p');
        pVacio.textContent = 'Agrega productos desde la sección de PRODUCTOS';
        carritoVacio.append(svgVacio, h3Vacio, pVacio);
        
        const carritoItems = document.createElement('div');
        carritoItems.id = 'carrito-items';
        
        const carritoAcciones = document.createElement('div');
        carritoAcciones.id = 'carrito-acciones';
        carritoAcciones.className = 'carrito-acciones oculto';
        const btnVaciar = document.createElement('button');
        btnVaciar.id = 'btn-vaciar-carrito';
        btnVaciar.className = 'btn-vaciar';
        const svgVaciar = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svgVaciar.setAttribute('width', '16'); svgVaciar.setAttribute('height', '16');
        svgVaciar.setAttribute('fill', 'currentColor'); svgVaciar.setAttribute('viewBox', '0 0 16 16'); svgVaciar.setAttribute('aria-hidden', 'true');
        svgVaciar.append(
            crearPathSVG('M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5m2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5m3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0z'),
            crearPathSVG('M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4zM2.5 3h11V2h-11z')
        );
        btnVaciar.append(svgVaciar, document.createTextNode(' Vaciar carrito'));
        btnVaciar.addEventListener('click', function() {
            vaciarCarrito();
            renderCarrito();
            actualizarContador();
        });
        carritoAcciones.append(btnVaciar);
        
        const carritoTotal = document.createElement('div');
        carritoTotal.id = 'carrito-total';
        carritoTotal.className = 'carrito-total oculto';
        const totalH3 = document.createElement('h3');
        const totalSpan = document.createElement('span');
        totalSpan.id = 'total-precio'; totalSpan.className = 'total-precio'; totalSpan.textContent = '$0';
        totalH3.append(document.createTextNode('TOTAL: '), totalSpan);
        const btnFinalizar = document.createElement('button');
        btnFinalizar.id = 'btn-finalizar-compra';
        btnFinalizar.className = 'btn-agregar btn-finalizar';
        btnFinalizar.textContent = 'FINALIZAR COMPRA';
        carritoTotal.append(totalH3, btnFinalizar);
        
        contenedor.append(carritoVacio, carritoItems, carritoAcciones, carritoTotal);
    }
    
    /**
     * Crea y retorna la sección del carrito dinámicamente.
     * Se llama cuando el usuario navega al carrito y se destruye al salir.
     * @returns {HTMLElement} Sección del carrito lista para insertar en el DOM
     */
    function crearSeccionCarrito() {
        const section = document.createElement('div');
        section.className = 'content-section';
        section.id = 'content-carrito';
        
        const titulo = document.createElement('h2');
        titulo.className = 'content-title';
        titulo.textContent = '🛒 TU CARRITO';
        
        const subtitulo = document.createElement('p');
        subtitulo.className = 'content-subtitle';
        subtitulo.textContent = 'Tus productos seleccionados';
        
        const contenido = document.createElement('div');
        contenido.className = 'carrito-contenido';
        contenido.id = 'carrito-contenido';
        
        crearContenidoCarritoEstandar(contenido);
        
        section.append(titulo, subtitulo, contenido);
        return section;
    }
    
    
    // ========================================
    // PRODUCTOS
    // ========================================
    
    /**
     * Inicializa los productos
     */
    function initProductos() {
        if (!window.productos || window.productos.length === 0) {
            console.error('❌ No se encontraron productos');
            return;
        }
        
        // Renderizar productos pasando el array como argumento
        const destacados = window.productos.slice(0, 3);
        renderProductos(destacados, 'productos-destacados-home', true);
        renderProductos(window.productos, 'productos-grid', false);
        
        // Renderizar ofertas en home y en la sección Ofertas
        renderOfertasHome();
        renderOfertasSeccion();
        
        // Inicializar filtros de categoría
        initFiltrosCategorias();
        
        actualizarContador();
    }

    /**
     * Renderiza las tarjetas de ofertas fijas en el home.
     * Cada tarjeta enlaza a la sección Productos filtrada por categoría.
     */
    function renderOfertasHome() {
        const contenedor = document.getElementById('ofertas-home');
        if (!contenedor) {
            console.error('❌ No se encontró el elemento #ofertas-home en el DOM');
            return;
        }
        contenedor.textContent = '';

        const OFERTAS_HOME = [
            { categoria: 'Ropa',          emoji: '👕', titulo: '20% OFF en Ropa',          descripcion: 'Remeras y buzos exclusivos del simbionte con descuento especial.',          clase: 'oferta-roja'   },
            { categoria: 'Coleccionables',emoji: '🔥', titulo: 'Oferta Coleccionables',     descripcion: 'Figuras y Funkos del universo Venom a precio especial por tiempo limitado.',clase: 'oferta-naranja'},
            { categoria: 'Accesorios',    emoji: '⚡', titulo: 'Flash Sale Accesorios',     descripcion: 'Envío gratis en tazas, llaveros y mochilas de la colección.',              clase: 'oferta-morada' },
            { categoria: 'Decoración',    emoji: '🕷️', titulo: 'Decorá tu espacio',         descripcion: 'Posters y decoración del universo Venom con envío gratis.',               clase: 'oferta-azul'   },
            { categoria: 'Peliculas',     emoji: '🎬', titulo: 'Pack Películas',             descripcion: 'Completá tu colección con los DVDs exclusivos del simbionte.',             clase: 'oferta-dorada' }
        ];

        const grid = document.createElement('div');
        grid.className = 'ofertas-grid';

        OFERTAS_HOME.forEach(function(oferta) {
            const card = document.createElement('div');
            card.className = 'oferta-card ' + oferta.clase;

            const emojiEl = document.createElement('span');
            emojiEl.className = 'oferta-emoji';
            emojiEl.textContent = oferta.emoji;

            const titulo = document.createElement('h3');
            titulo.className = 'oferta-titulo';
            titulo.textContent = oferta.titulo;

            const desc = document.createElement('p');
            desc.className = 'oferta-desc';
            desc.textContent = oferta.descripcion;

            const btn = document.createElement('button');
            btn.className = 'oferta-btn';
            btn.textContent = 'Ver oferta';
            btn.addEventListener('click', function() {
                // Navegar a la sección Ofertas
                const menuOfertas = document.querySelector('.menu-left-item[data-content="ofertas"]');
                if (menuOfertas) menuOfertas.click();
            });

            card.append(emojiEl, titulo, desc, btn);
            grid.append(card);
        });

        contenedor.append(grid);
    }

    /**
     * Renderiza las tarjetas de oferta en la sección dedicada #ofertas-seccion.
     * Cada tarjeta enlaza a Productos filtrado por su categoría.
     */
    function renderOfertasSeccion() {
        const contenedor = document.getElementById('ofertas-seccion');
        if (!contenedor) return;
        contenedor.textContent = '';

        const OFERTAS = [
            { categoria: 'Ropa',           emoji: '👕', titulo: '20% OFF en Ropa',       descripcion: 'Remeras y buzos exclusivos del simbionte con descuento especial por tiempo limitado.',         clase: 'oferta-roja'    },
            { categoria: 'Coleccionables', emoji: '🔥', titulo: 'Oferta Coleccionables', descripcion: 'Figuras articuladas y Funkos del universo Venom a precio especial. ¡Pocas unidades!',        clase: 'oferta-naranja' },
            { categoria: 'Accesorios',     emoji: '⚡', titulo: 'Flash Sale Accesorios', descripcion: 'Envío gratis en tazas, llaveros y mochilas de la colección. Solo por hoy.',                   clase: 'oferta-morada'  },
            { categoria: 'Decoración',     emoji: '🕷️', titulo: 'Decorá tu espacio',     descripcion: 'Posters y decoración del universo Venom con envío gratis a todo el país.',                   clase: 'oferta-azul'    },
            { categoria: 'Peliculas',      emoji: '🎬', titulo: 'Pack Películas',         descripcion: 'Completá tu colección con los DVDs exclusivos del simbionte y contenido extra.',            clase: 'oferta-dorada'  }
        ];

        const grid = document.createElement('div');
        grid.className = 'ofertas-grid ofertas-seccion-grid';

        OFERTAS.forEach(function(oferta) {
            const card = document.createElement('div');
            card.className = 'oferta-card oferta-card-grande ' + oferta.clase;

            const emojiEl = document.createElement('span');
            emojiEl.className = 'oferta-emoji';
            emojiEl.textContent = oferta.emoji;

            const titulo = document.createElement('h3');
            titulo.className = 'oferta-titulo';
            titulo.textContent = oferta.titulo;

            const cat = document.createElement('span');
            cat.className = 'oferta-cat-badge';
            cat.textContent = oferta.categoria;

            const desc = document.createElement('p');
            desc.className = 'oferta-desc';
            desc.textContent = oferta.descripcion;

            const btn = document.createElement('button');
            btn.className = 'oferta-btn';
            btn.textContent = 'Ver ' + oferta.categoria;
            btn.setAttribute('data-cat', oferta.categoria);
            btn.addEventListener('click', function() {
                const menuProductos = document.querySelector('.menu-left-item[data-content="productos"]');
                if (menuProductos) menuProductos.click();
                setTimeout(function() {
                    aplicarFiltroCat(oferta.categoria);
                }, 150);
            });

            card.append(emojiEl, titulo, cat, desc, btn);
            grid.append(card);
        });

        contenedor.append(grid);
    }
    
    /**
     * Renderiza productos en un contenedor
     * @param {Array} listaProductos - Array de productos a mostrar
     * @param {string} containerId - ID del contenedor
     * @param {boolean} esDestacados - Si es la sección de destacados (menos columnas)
     */
    function renderProductos(listaProductos, containerId, esDestacados) {
        const container = document.getElementById(containerId);
        if (!container) return;
        
        // Limpiar contenedor usando textContent (más eficiente)
        container.textContent = '';
        
        // Crear row de Bootstrap con UL para accesibilidad
        const row = document.createElement('ul');
        row.className = 'row productos-lista g-4';
        
        // Crear cada producto como LI con columnas Bootstrap
        listaProductos.forEach(function(producto) {
            const li = crearProductoElemento(producto, esDestacados);
            row.append(li);
        });
        
        container.append(row);
    }
    
    /**
     * Crea el elemento DOM de un producto
     * @param {Object} producto - Datos del producto
     * @param {boolean} esDestacados - Si es para sección destacados
     * @returns {HTMLElement} Elemento LI del producto
     */
    function crearProductoElemento(producto, esDestacados) {
        // LI con clases de columna Bootstrap
        const li = document.createElement('li');
        // Destacados: 3 columnas, Productos: 3 columnas en lg, 2 en md
        if (esDestacados) {
            li.className = 'col-lg-4 col-md-6 col-sm-6 col-12';
        } else {
            li.className = 'col-lg-4 col-md-6 col-sm-6 col-12';
        }
        
        // Card del producto
        const card = document.createElement('div');
        card.className = 'producto-card';
        card.setAttribute('data-producto-id', producto.id);
        
        // Crear link (navega a la página de detalle)
        const link = document.createElement('a');
        link.href = 'detalle-producto.html?id=' + producto.id;
        link.className = 'producto-link';
        
        // Imagen
        const img = document.createElement('img');
        img.src = producto.rutaImagen || producto.imagen;
        img.alt = producto.nombre;
        img.addEventListener('error', function() {
            this.src = 'img/iconos/logo-removebg-preview.png';
        });
        
        // Título
        const h3 = document.createElement('h3');
        h3.textContent = producto.nombre;
        
        // Precio
        const precio = document.createElement('p');
        precio.className = 'precio';
        precio.textContent = '$' + producto.precio.toLocaleString('es-AR');
        
        // Armar link
        const catBadge = document.createElement('span');
        catBadge.className = 'producto-categoria-badge';
        catBadge.textContent = producto.categoria;
        link.append(img, h3, precio, catBadge);
        
        // Botón: se le agrega el evento aquí mismo (sin buscar el botón después por ID/clase)
        const btn = document.createElement('button');
        btn.className = 'btn-agregar';
        btn.textContent = 'Agregar al Carrito';
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            agregarAlCarrito(producto);
        });
        
        // Armar card
        card.append(link, btn);
        
        // Armar LI
        li.append(card);
        
        return li;
    }
    
    // ========================================
    // FILTROS DE CATEGORÍA + BANNER OFERTA
    // ========================================
    
    /**
     * Genera los botones de filtro por categoría en #filtros-wrapper.
     * Cumple requisito: catálogo filtrable por categoría.
     */
    function initFiltrosCategorias() {
        const wrapper = document.getElementById('filtros-wrapper');
        if (!wrapper) return;
        wrapper.textContent = '';
        
        const categorias = Array.from(
            new Set(window.productos.map(function(p) { return p.categoria; }))
        );
        
        const contenedor = document.createElement('div');
        contenedor.className = 'filtros-categoria';
        
        // Botón "Todos"
        const btnTodos = document.createElement('button');
        btnTodos.className = 'btn-filtro active';
        btnTodos.textContent = 'Todos';
        btnTodos.setAttribute('data-cat', 'todos');
        btnTodos.addEventListener('click', function() {
            aplicarFiltroCat('todos');
        });
        contenedor.append(btnTodos);
        
        // Botones por categoría
        categorias.forEach(function(cat) {
            const btn = document.createElement('button');
            btn.className = 'btn-filtro';
            btn.textContent = cat;
            btn.setAttribute('data-cat', cat);
            btn.addEventListener('click', function() {
                aplicarFiltroCat(cat);
                // Banner obligatorio: aparece 10s y se elimina del DOM con .remove()
                mostrarBannerOferta(cat);
            });
            contenedor.append(btn);
        });
        
        wrapper.append(contenedor);
    }
    
    /**
     * Aplica el filtro de categoría sin mostrar el banner.
     * Se usa tanto desde los botones (que después muestran el banner)
     * como desde el botón de acción del banner (para evitar loop de banners).
     * @param {string} cat - Categoría a filtrar, o 'todos'
     */
    function aplicarFiltroCat(cat) {
        const contenedor = document.querySelector('.filtros-categoria');
        const btn = contenedor
            ? contenedor.querySelector('.btn-filtro[data-cat="' + cat + '"]')
            : null;
        if (contenedor && btn) actualizarFiltroActivo(contenedor, btn);
        
        const filtrados = cat === 'todos'
            ? window.productos
            : window.productos.filter(function(p) { return p.categoria === cat; });
        renderProductos(filtrados, 'productos-grid', false);
    }
    
    /**
     * Marca el botón de filtro activo y quita la clase del resto.
     */
    function actualizarFiltroActivo(contenedor, btnActivo) {
        contenedor.querySelectorAll('.btn-filtro').forEach(function(b) {
            b.classList.remove('active');
        });
        btnActivo.classList.add('active');
    }
    
    /**
     * Muestra un banner flotante de oferta especial por categoría.
     * El banner se elimina del DOM automáticamente después de 10 segundos.
     * Cumple requisito obligatorio del enunciado.
     * @param {string} categoria - Nombre de la categoría seleccionada
     */
    /**
     * Muestra un banner flotante de oferta especial por categoría.
     * El banner rota aleatoriamente entre distintos tipos de oferta.
     * Tiene un botón de interacción: navega a la sección Productos con el filtro activo.
     * Se elimina del DOM con .remove() a los 10 segundos.
     * @param {string} categoria - Nombre de la categoría seleccionada
     */
    function mostrarBannerOferta(categoria) {
        // Eliminar banner anterior si ya existe
        const bannerExistente = document.getElementById('banner-oferta');
        if (bannerExistente) bannerExistente.remove();
        
        // Limpiar temporizador anterior para evitar acumulación de timers
        if (temporizadorBanner) {
            clearTimeout(temporizadorBanner);
            temporizadorBanner = null;
        }
        
        // Tipos de banner — se elige uno al azar cada vez que cambia la categoría
        const TIPOS_BANNER = [
            {
                titulo:  '🔥 OFERTA DEL DÍA',
                mensaje: '¡20% OFF en toda la categoría ' + categoria + ' por tiempo limitado!',
                accion:  'Ver ' + categoria,
                clase:   'banner-rojo'
            },
            {
                titulo:  '⚡ FLASH SALE',
                mensaje: 'Envío GRATIS en todos los productos de ' + categoria + ' hoy.',
                accion:  'Comprar ahora',
                clase:   'banner-naranja'
            },
            {
                titulo:  '🕷️ UNIVERSO VENOM',
                mensaje: 'Los mejores artículos de ' + categoria + ' con hasta 12 cuotas sin interés.',
                accion:  'Explorar ' + categoria,
                clase:   'banner-morado'
            },
            {
                titulo:  '💥 NUEVO STOCK',
                mensaje: '¡Llegaron nuevos productos de ' + categoria + ' al universo del simbionte!',
                accion:  'Ver novedades',
                clase:   'banner-azul'
            },
            {
                titulo:  '🏆 TOP VENTAS',
                mensaje: 'Los ' + categoria + ' favoritos de nuestros clientes. ¡Antes que se agoten!',
                accion:  'Ver ranking',
                clase:   'banner-dorado'
            }
        ];
        
        // Elegir tipo aleatoriamente
        const tipo = TIPOS_BANNER[Math.floor(Math.random() * TIPOS_BANNER.length)];
        
        const banner = document.createElement('div');
        banner.id = 'banner-oferta';
        banner.className = 'banner-oferta ' + tipo.clase;
        
        const btnCerrar = document.createElement('button');
        btnCerrar.className = 'banner-cerrar';
        btnCerrar.textContent = '✕';
        btnCerrar.setAttribute('aria-label', 'Cerrar oferta');
        btnCerrar.addEventListener('click', function() { banner.remove(); });
        
        const tituloBanner = document.createElement('h3');
        tituloBanner.textContent = tipo.titulo + ' — ' + categoria.toUpperCase();
        
        const descBanner = document.createElement('p');
        descBanner.textContent = tipo.mensaje;
        
        // Botón de interacción: navega a Productos con el filtro de la categoría activo
        const btnAccion = document.createElement('button');
        btnAccion.className = 'banner-accion';
        btnAccion.textContent = tipo.accion;
        btnAccion.addEventListener('click', function() {
            banner.remove();
            const seccionProductos = document.getElementById('content-productos');
            // Navegar a la sección Ofertas
            const menuOfertas = document.querySelector('.menu-left-item[data-content="ofertas"]');
            if (menuOfertas) menuOfertas.click();
        });
        
        const countdown = document.createElement('span');
        countdown.className = 'banner-countdown';
        countdown.textContent = '⏱ Cierra en 10s';
        
        banner.append(btnCerrar, tituloBanner, descBanner, btnAccion, countdown);
        document.body.append(banner);
        
        // Cuenta regresiva + eliminación del DOM con .remove() a los 10 segundos
        let segundos = 9;
        const intervalo = setInterval(function() {
            countdown.textContent = '⏱ Cierra en ' + segundos + 's';
            segundos--;
            if (segundos < 0) clearInterval(intervalo);
        }, 1000);
        
        temporizadorBanner = setTimeout(function() {
            clearInterval(intervalo);
            temporizadorBanner = null;
            const b = document.getElementById('banner-oferta');
            if (b) b.remove();
        }, 10000);
    }
    
    
    // ========================================
    // CARRITO - LÓGICA DE DATOS (separada de UI)
    // ========================================
    
    /**
     * Agrega un producto al carrito (solo lógica de datos).
     * Recibe el objeto producto completo, evitando una búsqueda adicional.
     * @param {Object} producto - Objeto producto
     * @returns {boolean} true si se agregó correctamente
     */
    function agregarProductoAlCarrito(producto) {
        if (!producto) return false;
        
        const carrito = obtenerCarrito();
        const existente = carrito.find(function(item) { 
            return item.producto.id === producto.id; 
        });
        
        if (existente) {
            // Usar ItemCarrito para encapsular la lógica de incremento
            const itemCarrito = ItemCarrito.fromPlainObject(existente);
            if (itemCarrito.cantidad < producto.stock) {
                itemCarrito.incrementar();
                existente.cantidad = itemCarrito.cantidad;
            } else {
                return false; // Stock máximo alcanzado
            }
        } else {
            // Crear nueva instancia con la clase constructora
            const nuevoItem = new ItemCarrito(producto, 1);
            carrito.push(nuevoItem.toPlainObject());
        }
        
        guardarCarrito(carrito);
        return true;
    }
    
    /**
     * Modifica la cantidad de un producto (solo lógica de datos)
     * @param {number} id - ID del producto
     * @param {number} cambio - Cantidad a sumar/restar
     * @returns {boolean} true si se modificó
     */
    function modificarCantidadEnCarrito(id, cambio) {
        const carrito = obtenerCarrito();
        const item = carrito.find(function(i) { return i.producto.id === id; });
        
        if (!item) return false;
        
        const nuevaCantidad = item.cantidad + cambio;
        const stockMax = item.producto.stock || 10;
        
        if (nuevaCantidad < 1 || nuevaCantidad > stockMax) {
            return false;
        }
        
        item.cantidad = nuevaCantidad;
        guardarCarrito(carrito);
        return true;
    }
    
    /**
     * Elimina un producto del carrito (solo lógica de datos)
     * @param {number} id - ID del producto
     */
    function eliminarProductoDelCarrito(id) {
        let carrito = obtenerCarrito();
        carrito = carrito.filter(function(i) { return i.producto.id !== id; });
        guardarCarrito(carrito);
    }
    
    /**
     * Vacía el carrito completamente
     */
    function vaciarCarrito() {
        localStorage.removeItem(LS_CLAVE_CARRITO);
    }
    
    
    // ========================================
    // CARRITO - INTERFAZ DE USUARIO (separada de lógica)
    // ========================================
    
    /**
     * Agrega al carrito y actualiza UI.
     * Recibe el objeto producto completo para evitar una búsqueda adicional.
     * @param {Object} producto - Objeto producto
     */
    function agregarAlCarrito(producto) {
        if (!producto) {
            console.error('❌ Producto no válido');
            return;
        }
        
        const agregado = agregarProductoAlCarrito(producto);
        
        if (agregado) {
            actualizarContador();
            mostrarToast('✅ ' + producto.nombre + ' agregado al carrito');
        } else {
            mostrarToast('⚠️ Stock máximo alcanzado');
        }
    }
    
    /**
     * Muestra un toast de Bootstrap con el mensaje.
     * Reutiliza la instancia existente para evitar conflictos al presionar rápido.
     * @param {string} mensaje - Mensaje a mostrar
     */
    function mostrarToast(mensaje) {
        const toastEl = document.getElementById('toastCarrito');
        const toastMensaje = document.getElementById('toastMensaje');
        if (toastEl && toastMensaje) {
            toastMensaje.textContent = mensaje;
            // Reutilizar instancia existente o crear una nueva
            const toastActual = bootstrap.Toast.getInstance(toastEl) || new bootstrap.Toast(toastEl, { delay: 2500 });
            toastActual.show();
        }
    }
    
    /**
     * Modifica cantidad y actualiza UI
     * @param {number} id - ID del producto
     * @param {number} cambio - Cantidad a cambiar
     */
    function modificarCantidad(id, cambio) {
        modificarCantidadEnCarrito(id, cambio);
        renderCarrito();
        actualizarContador();
    }
    
    /**
     * Elimina del carrito y actualiza UI
     * @param {number} id - ID del producto
     */
    function eliminarDelCarrito(id) {
        eliminarProductoDelCarrito(id);
        renderCarrito();
        actualizarContador();
    }
    
    /**
     * Renderiza el contenido del carrito
     */
    function renderCarrito() {
        const carrito = obtenerCarrito();
        
        const carritoVacio    = document.getElementById('carrito-vacio');
        const carritoItems    = document.getElementById('carrito-items');
        const carritoTotal    = document.getElementById('carrito-total');
        const carritoAcciones = document.getElementById('carrito-acciones');
        
        // Si el carrito está vacío
        if (carrito.length === 0) {
            if (carritoVacio)    carritoVacio.classList.remove('oculto');
            if (carritoItems)    carritoItems.textContent = '';
            if (carritoTotal)    carritoTotal.classList.add('oculto');
            if (carritoAcciones) carritoAcciones.classList.add('oculto');
            return;
        }
        
        // Si hay productos
        if (carritoVacio)    carritoVacio.classList.add('oculto');
        if (carritoTotal)    carritoTotal.classList.remove('oculto');
        if (carritoAcciones) carritoAcciones.classList.remove('oculto');
        
        // Limpiar y crear lista
        if (carritoItems) {
            carritoItems.textContent = '';
            
            const lista = document.createElement('ul');
            lista.className = 'carrito-lista';
            
            let total = 0;
            
            carrito.forEach(function(item) {
                const subtotal = item.producto.precio * item.cantidad;
                total += subtotal;
                
                const li = crearCarritoItemElemento(item, subtotal);
                lista.append(li);
            });
            
            carritoItems.append(lista);
            
            // Mostrar total
            const totalPrecio = document.getElementById('total-precio');
            if (totalPrecio) {
                totalPrecio.textContent = '$' + total.toLocaleString('es-AR');
            }
        }
    }
    
    /**
     * Crea el elemento DOM de un item del carrito
     * @param {Object} item - Datos del item
     * @param {number} subtotal - Subtotal calculado
     * @returns {HTMLElement} Elemento LI del item
     */
    function crearCarritoItemElemento(item, subtotal) {
        const li = document.createElement('li');
        li.className = 'carrito-item';
        
        // Imagen
        const img = document.createElement('img');
        img.src = item.producto.rutaImagen || item.producto.imagen;
        img.alt = item.producto.nombre;
        img.className = 'carrito-item-img';
        img.addEventListener('error', function() {
            this.src = 'img/iconos/logo-removebg-preview.png';
        });
        
        // Info
        const info = document.createElement('div');
        info.className = 'carrito-item-info';
        
        const h3 = document.createElement('h3');
        h3.className = 'carrito-item-nombre';
        h3.textContent = item.producto.nombre;
        
        const precio = document.createElement('p');
        precio.className = 'precio';
        precio.textContent = '$' + item.producto.precio.toLocaleString('es-AR');
        
        info.append(h3, precio);
        
        // Controles
        const controles = document.createElement('div');
        controles.className = 'carrito-item-controles';
        
        const btnMenos = document.createElement('button');
        btnMenos.className = 'btn-cantidad menos';
        btnMenos.textContent = '−';
        btnMenos.disabled = item.cantidad <= 1;
        btnMenos.addEventListener('click', function() {
            modificarCantidad(item.producto.id, -1);
        });
        
        const cantidadSpan = document.createElement('span');
        cantidadSpan.className = 'cantidad-display';
        cantidadSpan.textContent = item.cantidad;
        
        const btnMas = document.createElement('button');
        btnMas.className = 'btn-cantidad mas';
        btnMas.textContent = '+';
        btnMas.disabled = item.cantidad >= (item.producto.stock || 10);
        btnMas.addEventListener('click', function() {
            modificarCantidad(item.producto.id, 1);
        });
        
        controles.append(btnMenos, cantidadSpan, btnMas);
        
        // Total y eliminar
        const totalDiv = document.createElement('div');
        totalDiv.className = 'carrito-item-total';
        
        const subtotalP = document.createElement('p');
        subtotalP.className = 'subtotal';
        subtotalP.textContent = '$' + subtotal.toLocaleString('es-AR');
        
        const btnEliminar = document.createElement('button');
        btnEliminar.className = 'btn-eliminar';
        btnEliminar.textContent = 'Eliminar';
        btnEliminar.addEventListener('click', function() {
            eliminarDelCarrito(item.producto.id);
        });
        
        totalDiv.append(subtotalP, btnEliminar);
        
        // Armar LI
        li.append(img, info, controles, totalDiv);
        
        return li;
    }
    
    /**
     * Actualiza el contador visual del carrito
     */
    function actualizarContador() {
        const carrito = obtenerCarrito();
        const totalItems = carrito.reduce(function(sum, item) { return sum + item.cantidad; }, 0);
        const totalMonto = carrito.reduce(function(sum, item) { return sum + item.producto.precio * item.cantidad; }, 0);
        
        // Badge de cantidad
        const contador = document.getElementById('contador-carrito');
        if (contador) contador.textContent = totalItems;
        
        // Badge de monto total visible en el menú izquierdo
        const totalBadge = document.getElementById('total-carrito-badge');
        if (totalBadge) {
            if (totalMonto > 0) {
                totalBadge.textContent = '$' + totalMonto.toLocaleString('es-AR');
                totalBadge.classList.remove('oculto');
            } else {
                totalBadge.textContent = '';
                totalBadge.classList.add('oculto');
            }
        }
    }
    
    /**
     * Inicializa eventos globales con delegación
     */
    function initEventosGlobales() {
        // Usar delegación de eventos para el botón finalizar
        document.addEventListener('click', function(e) {
            if (e.target && e.target.id === 'btn-finalizar-compra') {
                mostrarCheckout();
            }
        });
    }


    // ========================================
    // CHECKOUT - PROCESO DE PAGO
    // ========================================
    
    /**
     * Reemplaza el contenido del carrito con el formulario de checkout.
     * Cumple requisito: solicitar datos del comprador antes de confirmar.
     */
    function mostrarCheckout() {
        const carrito = obtenerCarrito();
        if (carrito.length === 0) return;
        
        const total = carrito.reduce(function(s, i) { return s + i.producto.precio * i.cantidad; }, 0);
        const contenido = document.getElementById('carrito-contenido');
        if (!contenido) return;
        
        contenido.textContent = '';
        contenido.append(crearFormularioCheckout(carrito, total));
    }
    
    /**
     * Cancela el checkout y vuelve a la vista estándar del carrito.
     * Cumple requisito: el proceso puede cancelarse para seguir comprando.
     */
    function cancelarCheckout() {
        const contenido = document.getElementById('carrito-contenido');
        if (!contenido) return;
        crearContenidoCarritoEstandar(contenido);
        renderCarrito();
    }
    
    /**
     * Construye el formulario de checkout con todos los campos requeridos.
     * @param {Array} carrito - Productos en el carrito
     * @param {number} total - Monto total
     * @returns {HTMLElement}
     */
    function crearFormularioCheckout(carrito, total) {
        const wrapper = document.createElement('div');
        wrapper.className = 'checkout-wrapper';
        
        const h3 = document.createElement('h3');
        h3.className = 'checkout-titulo';
        h3.textContent = '📦 DATOS DE ENVÍO Y PAGO';
        
        // Resumen del pedido
        const resumen = document.createElement('div');
        resumen.className = 'checkout-resumen';
        const resumenP = document.createElement('p');
        resumenP.textContent = carrito.length + ' producto(s) — ';
        const resumenStrong = document.createElement('strong');
        resumenStrong.textContent = 'Total: $' + total.toLocaleString('es-AR');
        resumenP.append(resumenStrong);
        resumen.append(resumenP);
        
        const form = document.createElement('form');
        form.id = 'form-checkout';
        form.className = 'checkout-form';
        form.noValidate = true;
        
        // Helper para crear un campo (input o select)
        function crearCampo(id, labelTxt, tipo, requerido, opciones) {
            const grupo = document.createElement('div');
            grupo.className = 'checkout-campo';
            const lbl = document.createElement('label');
            lbl.htmlFor = id;
            lbl.textContent = labelTxt;
            let input;
            if (tipo === 'select') {
                input = document.createElement('select');
                opciones.forEach(function(op) {
                    const opt = document.createElement('option');
                    opt.value = op.value; opt.textContent = op.label;
                    input.append(opt);
                });
            } else {
                input = document.createElement('input');
                input.type = tipo;
            }
            input.id = id; input.name = id;
            if (requerido) input.required = true;
            // Validación en vivo: quita la clase de error cuando el campo se completa
            input.addEventListener('input', function() {
                if (this.value.trim()) {
                    grupo.classList.remove('campo-error');
                    this.removeAttribute('aria-invalid');
                }
            });
            input.addEventListener('change', function() {
                if (this.value.trim()) {
                    grupo.classList.remove('campo-error');
                    this.removeAttribute('aria-invalid');
                }
            });
            grupo.append(lbl, input);
            return grupo;
        }
        
        // --- Sección: Datos del cliente ---
        const secCliente = document.createElement('div');
        secCliente.className = 'checkout-seccion';
        const h4Cliente = document.createElement('h4');
        h4Cliente.textContent = '👤 Datos del cliente';
        secCliente.append(
            h4Cliente,
            crearCampo('co-nombre',   'Nombre completo', 'text',  true),
            crearCampo('co-telefono', 'Teléfono',         'tel',   true),
            crearCampo('co-email',    'Email',             'email', true)
        );
        
        // --- Sección: Datos de entrega ---
        const secEnvio = document.createElement('div');
        secEnvio.className = 'checkout-seccion';
        const h4Envio = document.createElement('h4');
        h4Envio.textContent = '📍 Datos de entrega';
        secEnvio.append(
            h4Envio,
            crearCampo('co-direccion', 'Dirección de entrega', 'text', true),
            crearCampo('co-fecha',     'Fecha de entrega',      'date', true)
        );
        
        // --- Sección: Método de pago ---
        const secPago = document.createElement('div');
        secPago.className = 'checkout-seccion';
        const h4Pago = document.createElement('h4');
        h4Pago.textContent = '💳 Método de pago';
        
        const campoMetodo = crearCampo('co-metodo', 'Método de pago', 'select', true, [
            { value: '',         label: 'Seleccioná un método' },
            { value: 'efectivo', label: 'Efectivo' },
            { value: 'debito',   label: 'Tarjeta de débito' },
            { value: 'credito',  label: 'Tarjeta de crédito' }
        ]);
        
        const campoCuotas = crearCampo('co-cuotas', 'Cuotas', 'select', false, [
            { value: '1',  label: '1 cuota (sin interés)' },
            { value: '3',  label: '3 cuotas' },
            { value: '6',  label: '6 cuotas' },
            { value: '12', label: '12 cuotas' }
        ]);
        campoCuotas.id = 'grupo-cuotas';
        campoCuotas.classList.add('oculto');
        
        // Sección de datos de tarjeta (débito o crédito)
        const seccionTarjeta = document.createElement('div');
        seccionTarjeta.id = 'seccion-tarjeta';
        seccionTarjeta.className = 'checkout-seccion oculto';
        const h4Tarjeta = document.createElement('h4');
        h4Tarjeta.textContent = '💳 Datos de la tarjeta';
        seccionTarjeta.append(
            h4Tarjeta,
            crearCampo('co-num-tarjeta',   'Número de tarjeta (16 dígitos)', 'text',  false),
            crearCampo('co-vencimiento',   'Fecha de vencimiento (MM/AA)',    'text',  false),
            crearCampo('co-cvv',           'Código de seguridad (CVV)',       'text',  false),
            crearCampo('co-titular',       'Nombre del titular',              'text',  false)
        );
        
        // Mostrar/ocultar sección de tarjeta y cuotas según método
        campoMetodo.querySelector('select').addEventListener('change', function() {
            const esTarjeta = this.value === 'credito' || this.value === 'debito';
            seccionTarjeta.classList.toggle('oculto', !esTarjeta);
            campoCuotas.classList.toggle('oculto', this.value !== 'credito');
            // Marcar campos de tarjeta como requeridos dinámicamente
            seccionTarjeta.querySelectorAll('input').forEach(function(inp) {
                inp.required = esTarjeta;
            });
        });
        
        secPago.append(h4Pago, campoMetodo, seccionTarjeta, campoCuotas);
        
        // Mensaje de error de validación
        const errorMsg = document.createElement('p');
        errorMsg.id = 'checkout-error';
        errorMsg.className = 'checkout-error oculto';
        errorMsg.textContent = '⚠️ Por favor completá todos los campos requeridos.';
        
        // --- Botones: cancelar y confirmar ---
        const botonesDiv = document.createElement('div');
        botonesDiv.className = 'checkout-botones';
        
        const btnCancelar = document.createElement('button');
        btnCancelar.type = 'button';
        btnCancelar.className = 'btn-cancelar-checkout';
        btnCancelar.textContent = '← Volver al carrito';
        btnCancelar.addEventListener('click', cancelarCheckout);
        
        const btnConfirmar = document.createElement('button');
        btnConfirmar.type = 'submit';
        btnConfirmar.className = 'btn-confirmar-checkout';
        btnConfirmar.textContent = '✅ CONFIRMAR COMPRA';
        
        botonesDiv.append(btnCancelar, btnConfirmar);
        
        form.append(secCliente, secEnvio, secPago, errorMsg, botonesDiv);
        
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            procesarCompra(form, total);
        });
        
        wrapper.append(h3, resumen, form);
        return wrapper;
    }
    
    /**
     * Valida y procesa la compra.
     * Marca visualmente con .campo-error los campos vacíos (requisito: destacar campos inválidos).
     * Cumple requisito: validación de DOM, no solo atributo required.
     * @param {HTMLFormElement} form
     * @param {number} total
     */
    function procesarCompra(form, total) {
        // Limpiar errores visuales previos
        form.querySelectorAll('.checkout-campo').forEach(function(campo) {
            campo.classList.remove('campo-error');
        });
        
        // Definir campos requeridos y sus valores
        const camposRequeridos = [
            { selector: '#co-nombre',    valor: form.querySelector('#co-nombre').value.trim() },
            { selector: '#co-telefono',  valor: form.querySelector('#co-telefono').value.trim() },
            { selector: '#co-email',     valor: form.querySelector('#co-email').value.trim() },
            { selector: '#co-direccion', valor: form.querySelector('#co-direccion').value.trim() },
            { selector: '#co-fecha',     valor: form.querySelector('#co-fecha').value },
            { selector: '#co-metodo',    valor: form.querySelector('#co-metodo').value }
        ];
        
        // Marcar visualmente los campos vacíos (validación DOM)
        let hayErrores = false;
        camposRequeridos.forEach(function(campo) {
            if (!campo.valor) {
                hayErrores = true;
                const input = form.querySelector(campo.selector);
                if (input) {
                    input.setAttribute('aria-invalid', 'true');
                    if (input.closest('.checkout-campo')) {
                        input.closest('.checkout-campo').classList.add('campo-error');
                    }
                }
            }
        });
        
        const errorMsg = document.getElementById('checkout-error');
        if (hayErrores) {
            errorMsg.classList.remove('oculto');
            // Scroll al primer campo con error
            const primerError = form.querySelector('.campo-error');
            if (primerError) primerError.scrollIntoView({ behavior: 'smooth', block: 'center' });
            return;
        }
        errorMsg.classList.add('oculto');
        
        vaciarCarrito();
        actualizarContador();
        
        const modal = new bootstrap.Modal(document.getElementById('graciasModal'));
        modal.show();
        
        // Al cerrar el modal de éxito volver al Home
        document.getElementById('graciasModal').addEventListener('hidden.bs.modal', function() {
            const menuHome = document.querySelector('.menu-left-item[data-content="home"]');
            if (menuHome) menuHome.click();
        }, { once: true });
    }
    
    
    // ========================================
    // API PÚBLICA DEL MÓDULO
    // ========================================
    // "evitar contaminar window"
    return {
        init,
        renderCarrito,
        actualizarContador,
        mostrarToastPublico: mostrarToast   // nombre distinto → no se puede abreviar
    };
    
})();


// ========================================
// INICIALIZAR + EVENTOS LOGIN
// Los scripts usan el atributo defer → el DOM ya está construido cuando se ejecutan.
// DOMContentLoaded sería redundante aquí, por lo que se llama directamente.
// El bloque se envuelve en IIFE para no contaminar el scope global.
// ========================================

VenomStore.init();

(function() {

    // --- Toggle mostrar/ocultar contraseña (sin innerHTML) ---
    function alternarPassword() {
        const inputPassword = document.getElementById('loginPassword');
        const iconoOjo = document.getElementById('eyeIcon');
        
        // Limpiar paths anteriores del SVG
        iconoOjo.textContent = '';
        
        if (inputPassword.type === 'password') {
            inputPassword.type = 'text';
            // Ojo tachado (password visible)
            iconoOjo.append(
                crearPathSVG('M13.359 11.238C15.06 9.72 16 8 16 8s-3-5.5-8-5.5a7 7 0 0 0-2.79.588l.77.771A6 6 0 0 1 8 3.5c2.12 0 3.879 1.168 5.168 2.457A13 13 0 0 1 14.828 8q-.086.13-.195.288c-.335.48-.83 1.12-1.465 1.755q-.247.248-.517.486z'),
                crearPathSVG('M11.297 9.176a3.5 3.5 0 0 0-4.474-4.474l.823.823a2.5 2.5 0 0 1 2.829 2.829zm-2.943 1.299.822.822a3.5 3.5 0 0 1-4.474-4.474l.823.823a2.5 2.5 0 0 0 2.829 2.829'),
                crearPathSVG('M3.35 5.47q-.27.24-.518.487A13 13 0 0 0 1.172 8l.195.288c.335.48.83 1.12 1.465 1.755C4.121 11.332 5.881 12.5 8 12.5c.716 0 1.39-.133 2.02-.36l.77.772A7 7 0 0 1 8 13.5C3 13.5 0 8 0 8s.939-1.721 2.641-3.238l.708.709zm10.296 8.884-12-12 .708-.708 12 12z')
            );
        } else {
            inputPassword.type = 'password';
            // Ojo normal (password oculto)
            iconoOjo.append(
                crearPathSVG('M16 8s-3-5.5-8-5.5S0 8 0 8s3 5.5 8 5.5S16 8 16 8M1.173 8a13 13 0 0 1 1.66-2.043C4.12 4.668 5.88 3.5 8 3.5s3.879 1.168 5.168 2.457A13 13 0 0 1 14.828 8q-.086.13-.195.288c-.335.48-.83 1.12-1.465 1.755C11.879 11.332 10.119 12.5 8 12.5s-3.879-1.168-5.168-2.457A13 13 0 0 1 1.172 8z'),
                crearPathSVG('M8 5.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5M4.5 8a3.5 3.5 0 1 1 7 0 3.5 3.5 0 0 1-7 0')
            );
        }
    }
    
    // Adjuntar evento al botón con addEventListener (sin onclick en el HTML)
    const btnAlternarPassword = document.getElementById('btnTogglePassword');
    if (btnAlternarPassword) {
        btnAlternarPassword.addEventListener('click', alternarPassword);
    }
    
    // --- Submit del formulario login (maquetado) ---
    const formularioLogin = document.getElementById('loginForm');
    if (formularioLogin) {

        // Validación en vivo: quita el error cuando el usuario escribe
        ['loginEmail', 'loginPassword'].forEach(function(idCampo) {
            const input = document.getElementById(idCampo);
            if (input) {
                input.addEventListener('input', function() {
                    const grupo = this.closest('.form-group');
                    if (grupo && this.value.trim()) {
                        grupo.classList.remove('campo-error');
                        this.removeAttribute('aria-invalid');
                        const msg = grupo.querySelector('.login-error-msg');
                        if (msg) msg.remove();
                    }
                });
            }
        });

        formularioLogin.addEventListener('submit', function(e) {
            e.preventDefault();

            const inputEmail    = document.getElementById('loginEmail');
            const inputPassword = document.getElementById('loginPassword');
            let hayErrores = false;

            // Limpiar errores previos
            formularioLogin.querySelectorAll('.form-group').forEach(function(g) {
                g.classList.remove('campo-error');
                const msg = g.querySelector('.login-error-msg');
                if (msg) msg.remove();
            });
            formularioLogin.querySelectorAll('input').forEach(function(inp) {
                inp.removeAttribute('aria-invalid');
            });

            // Validar email
            if (!inputEmail.value.trim()) {
                marcarErrorLogin(inputEmail, 'El email es obligatorio');
                hayErrores = true;
            }

            // Validar password
            if (!inputPassword.value.trim()) {
                marcarErrorLogin(inputPassword, 'La contraseña es obligatoria');
                hayErrores = true;
            }

            if (hayErrores) return;

            // Éxito: cerrar modal y mostrar toast
            const modalEl = document.getElementById('modalLogin');
            const instanciaModal = bootstrap.Modal.getInstance(modalEl);
            if (instanciaModal) instanciaModal.hide();
            VenomStore.mostrarToastPublico('✅ Sesión iniciada correctamente');
        });
    }

    /**
     * Marca un campo del login con error visual, mensaje DOM y aria-invalid.
     * @param {HTMLElement} input
     * @param {string} mensaje
     */
    function marcarErrorLogin(input, mensaje) {
        const grupo = input.closest('.form-group');
        if (!grupo) return;
        grupo.classList.add('campo-error');
        input.setAttribute('aria-invalid', 'true');
        const msg = document.createElement('span');
        msg.className = 'login-error-msg';
        msg.textContent = mensaje;
        grupo.append(msg);
    }

})();
