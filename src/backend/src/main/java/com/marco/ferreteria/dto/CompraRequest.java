package com.marco.ferreteria.dto;

import java.time.LocalDate;

public record CompraRequest(Long productoId, int cantidad, LocalDate fecha) {}
