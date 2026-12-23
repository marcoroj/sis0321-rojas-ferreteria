CREATE TABLE categoria (                       -- opcional, pero útil para filtrar el reporte
                           id      BIGSERIAL PRIMARY KEY,
                           nombre  VARCHAR(100) NOT NULL UNIQUE
);



CREATE TABLE producto (
    id                  BIGSERIAL PRIMARY KEY,
    nombre              VARCHAR(150) NOT NULL,
    dias_max_sin_venta  INTEGER NULL,
    codigo              VARCHAR(50) UNIQUE,
    descripcion         VARCHAR(255),
    unidad_medida       VARCHAR(20) NOT NULL DEFAULT 'unidad',
    precio_venta        NUMERIC(12,2) CHECK (precio_venta >= 0),
    stock_actual        INTEGER NOT NULL DEFAULT 0,
    activo              BOOLEAN NOT NULL DEFAULT TRUE,
    creado_en           TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,


    CONSTRAINT chk_producto_dias_max
        CHECK (dias_max_sin_venta IS NULL OR dias_max_sin_venta > 0),

    CONSTRAINT chk_producto_precio
        CHECK (precio_venta IS NULL OR precio_venta >= 0),

    CONSTRAINT chk_producto_stock_actual
        CHECK (stock_actual >= 0)
);



CREATE TABLE venta (
    id BIGSERIAL PRIMARY KEY,
    fecha TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    total NUMERIC(12, 2) NOT NULL DEFAULT 0,
    CONSTRAINT chk_venta_total
        CHECK (total >= 0)
 
);

CREATE TABLE detalle_venta (
    id BIGSERIAL PRIMARY KEY,
    venta_id BIGINT NOT NULL,
    producto_id BIGINT NOT NULL,
    cantidad INTEGER NOT NULL,
    precio_unitario NUMERIC(12, 2) NOT NULL,
    subtotal NUMERIC(12, 2) NOT NULL,

    CONSTRAINT fk_detalle_venta_venta
        FOREIGN KEY (venta_id)
        REFERENCES venta(id),

    CONSTRAINT fk_detalle_venta_producto
        FOREIGN KEY (producto_id)
        REFERENCES producto(id),

    CONSTRAINT chk_detalle_venta_cantidad
        CHECK (cantidad > 0),

    CONSTRAINT chk_detalle_venta_precio
        CHECK (precio_unitario >= 0),

    CONSTRAINT chk_detalle_venta_subtotal
        CHECK (subtotal >= 0),

    CONSTRAINT uq_venta_producto
        UNIQUE (venta_id, producto_id)
);