package com.marco.ferreteria.dto;

import java.time.LocalDate;

public record VentaRequest(Long productoId, int cantidad, LocalDate fecha) {}
