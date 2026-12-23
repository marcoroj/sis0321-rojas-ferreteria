package com.marco.ferreteria.dto;


import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public record ProductoRequest(
        @NotBlank @Size(max = 150) String nombre,
        @Positive Integer diasMaxSinVenta,            // opcional (null = sin umbral)
        @Size(max = 50) String codigo,
        @Size(max = 255) String descripcion,
        @Size(max = 20) String unidadMedida,          // si es null se usa "unidad"
        @PositiveOrZero BigDecimal precioVenta,
        @PositiveOrZero Integer stockActual           // si es null se usa 0
) {}
