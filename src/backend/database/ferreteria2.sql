CREATE TABLE producto (
                          id                 BIGSERIAL PRIMARY KEY,
                          nombre             VARCHAR(100) NOT NULL,
                          dias_max_sin_venta INT CHECK (dias_max_sin_venta >= 0)  -- puede ser NULL
);

CREATE TABLE compra (
                        id          BIGSERIAL PRIMARY KEY,
                        producto_id BIGINT NOT NULL REFERENCES producto(id),
                        cantidad    INT NOT NULL CHECK (cantidad > 0),
                        fecha       DATE NOT NULL
);

CREATE TABLE venta (
                       id          BIGSERIAL PRIMARY KEY,
                       producto_id BIGINT NOT NULL REFERENCES producto(id),
                       cantidad    INT NOT NULL CHECK (cantidad > 0),
                       fecha       DATE NOT NULL
);