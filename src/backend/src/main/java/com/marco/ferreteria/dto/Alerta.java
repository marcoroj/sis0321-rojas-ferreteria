package com.marco.ferreteria.dto;

public record Alerta(Long productoId, String nombre, long diasSinVenta, long brecha) {}
