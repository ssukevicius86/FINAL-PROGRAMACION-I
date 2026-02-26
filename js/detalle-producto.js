/**
 * ========================================
 * DETALLE DE PRODUCTO - VENOM STORE
 * ========================================
 * Funcionalidad para la página de detalle del producto
 * Usa addEventListener (no onclick)
 * 
 * Autor: Samanta Sukevicius
 * Proyecto: FINAL DE PROGRAMACIÓN I - Venom Store
 * Fecha: 2025
 * ========================================
 * 
 * NOTA SOBRE innerHTML:
 * Se utiliza innerHTML SOLO para contenido estático (SVGs, texto hardcodeado).
 * NO hay datos del usuario inyectados, por lo tanto NO hay riesgo de XSS.
 * Para estructuras complejas como SVGs, innerHTML es más legible y mantenible
 * que crear cada elemento con DOM API (createElement, setAttribute, etc.).
 * ========================================
 */

'use strict';

// ========================================
// MÓDULO DETALLE PRODUCTO (IIFE)
// ========================================

const DetalleProducto = (function() {
    
    // Variables privadas del módulo
    const LS_CLAVE_CARRITO = 'venomstore_carrito';
    let productoActual = null;
    let cantidadSeleccionada = 1;
    let indiceGaleria = 0;   // Índice de la foto activa (para navegación con teclado)
    
    
    // ========================================
    // FUNCIONES DE UTILIDAD
    // ========================================
    
    function obtenerCarrito() {
        return JSON.parse(localStorage.getItem(LS_CLAVE_CARRITO)) || [];
    }
    
    function guardarCarrito(carrito) {
        localStorage.setItem(LS_CLAVE_CARRITO, JSON.stringify(carrito));
    }
    
    
    // ========================================
    // INICIALIZACIÓN
    // ========================================
    
    function init() {
        // Obtener ID del producto desde la URL
        const urlParams = new URLSearchParams(window.location.search);
        const productoId = parseInt(urlParams.get('id'));
        
        // Buscar el producto
        const producto = window.productos ? window.productos.find(function(p) {
            return p.id === productoId;
        }) : null;
        
        if (producto) {
            productoActual = producto;
            renderDetalleProducto(producto);
            renderProductosRelacionados(producto);
            initEventos();
        } else {
            mostrarProductoNoEncontrado();
        }
        
        actualizarContadorCarrito();
    }
    
    
    // ========================================
    // RENDER DETALLE PRODUCTO
    // ========================================
    
    function renderDetalleProducto(producto) {
        const container = document.getElementById('detalle-producto');
        
        // Determinar estado del stock
        let stockClase = 'stock-disponible';
        let stockTexto = producto.stock + ' unidades disponibles';
        
        if (producto.stock === 0) {
            stockClase = 'stock-agotado';
            stockTexto = 'Sin stock';
        } else if (producto.stock <= 5) {
            stockClase = 'stock-bajo';
            stockTexto = '¡Últimas ' + producto.stock + ' unidades!';
        }
        
        // Obtener la ruta correcta de la imagen
        const imagenProducto = producto.rutaImagen || producto.imagen;
        
        // Limpiar contenedor
        container.textContent = '';
        
        // GALERÍA
        const colGaleria = document.createElement('div');
        colGaleria.className = 'col-lg-6';
        
        const galeria = document.createElement('div');
        galeria.className = 'producto-galeria';
        
        const imgPrincipal = document.createElement('img');
        imgPrincipal.src = imagenProducto;
        imgPrincipal.alt = producto.nombre;
        imgPrincipal.className = 'producto-imagen-principal';
        imgPrincipal.id = 'imagen-principal';
        imgPrincipal.addEventListener('error', function() {
            this.src = 'img/logo-removebg-preview.png';
        });
        
        const thumbsDiv = document.createElement('div');
        thumbsDiv.className = 'galeria-thumbs';
        
        // Galería dinámica: usar producto.imagenes (array de rutas) — bonus: múltiples fotos
        const listaImagenes = (producto.imagenes && producto.imagenes.length > 0)
            ? producto.imagenes
            : [imagenProducto, 'img/logo-removebg-preview.png'];
        
        listaImagenes.forEach(function(srcImg, index) {
            const thumb = document.createElement('img');
            thumb.src = srcImg;
            thumb.alt = producto.nombre + ' — foto ' + (index + 1);
            thumb.className = 'galeria-thumb' + (index === 0 ? ' active' : '');
            thumb.addEventListener('error', function() {
                this.src = 'img/logo-removebg-preview.png';
            });
            thumb.addEventListener('click', function() {
                cambiarImagen(this);
            });
            thumbsDiv.append(thumb);
        });
        
        // Indicador de navegación con teclado (UX)
        const keyHint = document.createElement('p');
        keyHint.className = 'galeria-key-hint';
        keyHint.textContent = '← → para cambiar foto';
        
        galeria.append(imgPrincipal, thumbsDiv, keyHint);
        colGaleria.append(galeria);
        
        // INFO
        const colInfo = document.createElement('div');
        colInfo.className = 'col-lg-6';
        
        const infoDiv = document.createElement('div');
        infoDiv.className = 'producto-info';
        
        // Categoría
        const categoria = document.createElement('span');
        categoria.className = 'producto-categoria';
        categoria.textContent = producto.categoria;
        
        // Título
        const titulo = document.createElement('h1');
        titulo.className = 'producto-titulo';
        titulo.textContent = producto.nombre;
        
        // Precio
        // NOTA: Se usa innerHTML para contenido estático (no hay datos del usuario).
        // Los valores son numéricos del sistema, no hay riesgo de XSS.
        // Para SVGs complejos y estructuras estáticas, innerHTML es más legible.
        const precioDiv = document.createElement('div');
        precioDiv.className = 'producto-precio';
        precioDiv.innerHTML = '$' + producto.precio.toLocaleString('es-AR') +
            '<span class="producto-precio-anterior">$' + Math.round(producto.precio * 1.2).toLocaleString('es-AR') + '</span>';
        
        // Stock
        const stockDiv = document.createElement('div');
        stockDiv.className = 'producto-stock ' + stockClase;
        stockDiv.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">' +
            '<path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14zm0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16z"/>' +
            '<path d="M10.97 4.97a.235.235 0 0 0-.02.022L7.477 9.417 5.384 7.323a.75.75 0 0 0-1.06 1.06L6.97 11.03a.75.75 0 0 0 1.079-.02l3.992-4.99a.75.75 0 0 0-1.071-1.05z"/>' +
            '</svg> ' + stockTexto;
        
        // Descripción
        const descripcion = document.createElement('p');
        descripcion.className = 'producto-descripcion';
        descripcion.textContent = producto.descripcion;
        
        // Selector de cantidad
        const cantidadSelector = document.createElement('div');
        cantidadSelector.className = 'cantidad-selector';
        
        const cantidadLabel = document.createElement('span');
        cantidadLabel.className = 'cantidad-label';
        cantidadLabel.textContent = 'Cantidad:';
        
        const controles = document.createElement('div');
        controles.className = 'cantidad-controles';
        
        const btnRestar = document.createElement('button');
        btnRestar.className = 'btn-cantidad';
        btnRestar.id = 'btn-restar';
        btnRestar.textContent = '−';
        btnRestar.disabled = producto.stock === 0;
        
        const cantidadSpan = document.createElement('span');
        cantidadSpan.className = 'cantidad-valor';
        cantidadSpan.id = 'cantidad-detalle';
        cantidadSpan.textContent = '1';
        
        const btnSumar = document.createElement('button');
        btnSumar.className = 'btn-cantidad';
        btnSumar.id = 'btn-sumar';
        btnSumar.textContent = '+';
        btnSumar.disabled = producto.stock <= 1;
        
        controles.append(btnRestar, cantidadSpan, btnSumar);
        cantidadSelector.append(cantidadLabel, controles);
        
        // Botón agregar
        const btnAgregar = document.createElement('button');
        btnAgregar.className = 'btn-agregar-carrito';
        btnAgregar.id = 'btn-agregar-detalle';
        btnAgregar.disabled = producto.stock === 0;
        btnAgregar.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" viewBox="0 0 16 16">' +
            '<path d="M0 2.5A.5.5 0 0 1 .5 2H2a.5.5 0 0 1 .485.379L2.89 4H14.5a.5.5 0 0 1 .485.621l-1.5 6A.5.5 0 0 1 13 11H4a.5.5 0 0 1-.485-.379L1.61 3H.5a.5.5 0 0 1-.5-.5z"/>' +
            '</svg> ' + (producto.stock === 0 ? 'SIN STOCK' : 'AGREGAR AL CARRITO');
        
        // Botón volver
        const btnVolver = document.createElement('a');
        btnVolver.href = 'index.html#productos';
        btnVolver.className = 'btn-volver';
        btnVolver.textContent = '← Volver a Productos';
        
        // Características
        const caracteristicasDiv = document.createElement('div');
        caracteristicasDiv.className = 'producto-caracteristicas';
        caracteristicasDiv.innerHTML = '<h2 class="caracteristicas-titulo">Características</h2>' +
            '<ul class="caracteristicas-lista">' +
            '<li>Producto oficial Marvel</li>' +
            '<li>Materiales de alta calidad</li>' +
            '<li>Envío a todo el país</li>' +
            '<li>Garantía de 30 días</li>' +
            '</ul>';
        
        // Métodos de pago
        const metodosDiv = document.createElement('div');
        metodosDiv.className = 'metodos-pago';
        metodosDiv.innerHTML = '<h3 class="metodos-titulo">' +
            '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" viewBox="0 0 16 16">' +
            '<path d="M0 4a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V4zm2.5 1a.5.5 0 0 0-.5.5v1a.5.5 0 0 0 .5.5h2a.5.5 0 0 0 .5-.5v-1a.5.5 0 0 0-.5-.5h-2zm0 3a.5.5 0 0 0 0 1h5a.5.5 0 0 0 0-1h-5zm0 2a.5.5 0 0 0 0 1h1a.5.5 0 0 0 0-1h-1zm3 0a.5.5 0 0 0 0 1h1a.5.5 0 0 0 0-1h-1zm3 0a.5.5 0 0 0 0 1h1a.5.5 0 0 0 0-1h-1zm3 0a.5.5 0 0 0 0 1h1a.5.5 0 0 0 0-1h-1z"/>' +
            '</svg> Medios de Pago</h3>' +
            '<div class="metodos-iconos">' +
            '<div class="metodo-icono">VISA</div>' +
            '<div class="metodo-icono">MC</div>' +
            '<div class="metodo-icono">AMEX</div>' +
            '<div class="metodo-icono">MP</div>' +
            '</div>' +
            '<div class="cuotas-info">💳 Hasta <strong>12 cuotas sin interés</strong> con tarjetas seleccionadas</div>';
        
        // Armar info
        infoDiv.append(categoria, titulo, precioDiv, stockDiv, descripcion, 
            cantidadSelector, btnAgregar, btnVolver, caracteristicasDiv, metodosDiv);
        colInfo.append(infoDiv);
        
        // Agregar al container
        container.append(colGaleria, colInfo);
    }
    
    
    // ========================================
    // EVENTOS
    // ========================================
    
    function initEventos() {
        // Botón restar cantidad
        const btnRestar = document.getElementById('btn-restar');
        if (btnRestar) {
            btnRestar.addEventListener('click', function() {
                modificarCantidadDetalle(-1);
            });
        }
        
        // Botón sumar cantidad
        const btnSumar = document.getElementById('btn-sumar');
        if (btnSumar) {
            btnSumar.addEventListener('click', function() {
                modificarCantidadDetalle(1);
            });
        }
        
        // Botón agregar al carrito
        const btnAgregar = document.getElementById('btn-agregar-detalle');
        if (btnAgregar) {
            btnAgregar.addEventListener('click', function() {
                agregarAlCarritoDetalle();
            });
        }
        
        // Navegación por teclado en la galería (← →)
        initTeclado();
    }
    
    function cambiarImagen(thumb) {
        const thumbs = Array.from(document.querySelectorAll('.galeria-thumb'));
        indiceGaleria = thumbs.indexOf(thumb);
        document.getElementById('imagen-principal').src = thumb.src;
        thumbs.forEach(function(t) { t.classList.remove('active'); });
        thumb.classList.add('active');
    }
    
    /**
     * Navegación por teclado para la galería.
     * Cumple requisito: detección de teclado donde se pueda implementar.
     * ← imagen anterior   → imagen siguiente
     */
    function initTeclado() {
        document.addEventListener('keydown', function(e) {
            if (!productoActual) return;
            const thumbs = Array.from(document.querySelectorAll('.galeria-thumb'));
            if (thumbs.length < 2) return;
            
            if (e.key === 'ArrowLeft') {
                e.preventDefault();
                indiceGaleria = (indiceGaleria - 1 + thumbs.length) % thumbs.length;
                cambiarImagen(thumbs[indiceGaleria]);
            } else if (e.key === 'ArrowRight') {
                e.preventDefault();
                indiceGaleria = (indiceGaleria + 1) % thumbs.length;
                cambiarImagen(thumbs[indiceGaleria]);
            }
        });
    }
    
    function modificarCantidadDetalle(cambio) {
        const cantidadSpan = document.getElementById('cantidad-detalle');
        const btnRestar = document.getElementById('btn-restar');
        const btnSumar = document.getElementById('btn-sumar');
        
        let cantidad = cantidadSeleccionada + cambio;
        
        // Límites
        if (cantidad < 1) cantidad = 1;
        if (cantidad > productoActual.stock) cantidad = productoActual.stock;
        
        cantidadSeleccionada = cantidad;
        cantidadSpan.textContent = cantidad;
        
        // Actualizar estado de botones
        btnRestar.disabled = cantidad <= 1;
        btnSumar.disabled = cantidad >= productoActual.stock;
    }
    
    
    // ========================================
    // CARRITO
    // ========================================
    
    function agregarAlCarritoDetalle() {
        const producto = productoActual;
        const cantidad = cantidadSeleccionada;
        
        if (!producto || producto.stock === 0) return;
        
        // Obtener carrito
        let carrito = obtenerCarrito();
        
        // Buscar si ya existe
        const itemExistente = carrito.find(function(item) {
            return item.id === producto.id;
        });
        
        if (itemExistente) {
            const nuevaCantidad = itemExistente.cantidad + cantidad;
            if (nuevaCantidad <= producto.stock) {
                itemExistente.cantidad = nuevaCantidad;
            } else {
                itemExistente.cantidad = producto.stock;
            }
        } else {
            carrito.push({
                id: producto.id,
                nombre: producto.nombre,
                precio: producto.precio,
                imagen: producto.rutaImagen || producto.imagen,
                cantidad: Math.min(cantidad, producto.stock),
                stock: producto.stock
            });
        }
        
        guardarCarrito(carrito);
        actualizarContadorCarrito();
        
        // Mostrar modal
        const mensaje = document.getElementById('mensaje-agregado');
        if (mensaje) {
            mensaje.textContent = '¡' + producto.nombre + ' (x' + cantidad + ') fue agregado al carrito!';
        }
        
        const modal = new bootstrap.Modal(document.getElementById('graciasModal'));
        modal.show();
    }
    
    function actualizarContadorCarrito() {
        const carrito = obtenerCarrito();
        const total = carrito.reduce(function(sum, item) {
            return sum + item.cantidad;
        }, 0);
        
        const contador = document.getElementById('contador-carrito');
        if (contador) {
            contador.textContent = total;
            // Usar clase CSS en vez de style.display
            if (total > 0) {
                contador.classList.remove('oculto');
            } else {
                contador.classList.add('oculto');
            }
        }
    }
    
    
    // ========================================
    // PRODUCTOS RELACIONADOS
    // ========================================
    
    function renderProductosRelacionados(productoActual) {
        const container = document.getElementById('productos-relacionados');
        if (!container) return;
        
        // Filtrar productos
        const relacionados = window.productos
            .filter(function(p) { return p.id !== productoActual.id; })
            .slice(0, 4);
        
        // Limpiar
        container.textContent = '';
        
        // Crear elementos
        relacionados.forEach(function(producto) {
            const col = document.createElement('div');
            col.className = 'col-lg-3 col-md-6';
            
            const link = document.createElement('a');
            link.href = 'detalle-producto.html?id=' + producto.id;
            link.className = 'producto-relacionado';
            
            const img = document.createElement('img');
            img.src = producto.rutaImagen || producto.imagen;
            img.alt = producto.nombre;
            img.addEventListener('error', function() {
                this.src = 'img/logo-removebg-preview.png';
            });
            
            const info = document.createElement('div');
            info.className = 'producto-relacionado-info';
            
            const nombre = document.createElement('h4');
            nombre.className = 'producto-relacionado-nombre';
            nombre.textContent = producto.nombre;
            
            const precio = document.createElement('p');
            precio.className = 'producto-relacionado-precio';
            precio.textContent = '$' + producto.precio.toLocaleString('es-AR');
            
            info.append(nombre, precio);
            link.append(img, info);
            col.append(link);
            container.append(col);
        });
    }
    
    
    // ========================================
    // PRODUCTO NO ENCONTRADO
    // ========================================
    
    function mostrarProductoNoEncontrado() {
        const container = document.getElementById('detalle-producto');
        container.textContent = '';
        
        const col = document.createElement('div');
        col.className = 'col-12 text-center py-5';
        
        const h2 = document.createElement('h2');
        h2.textContent = '🕷️ Producto no encontrado';
        
        const p = document.createElement('p');
        p.className = 'text-muted mb-4';
        p.textContent = 'El producto que buscas no existe o fue eliminado.';
        
        const btn = document.createElement('a');
        btn.href = 'index.html#productos';
        btn.className = 'btn btn-danger btn-lg';
        btn.textContent = 'Ver todos los productos';
        
        col.append(h2, p, btn);
        container.append(col);
        
        // Ocultar sección de relacionados usando clase CSS
        const relacionados = document.querySelector('.productos-relacionados');
        if (relacionados) {
            relacionados.classList.add('oculto');
        }
    }
    
    
    // ========================================
    // API PÚBLICA
    // ========================================
    
    return {
        init: init
    };
    
})();


// ========================================
// INICIALIZAR
// ========================================

document.addEventListener('DOMContentLoaded', function() {
    DetalleProducto.init();
});
