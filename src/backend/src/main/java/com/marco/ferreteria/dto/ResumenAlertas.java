package com.marco.ferreteria.dto;

import java.util.List;

public record ResumenAlertas(int productosEnAlerta, long brechaTotal, List<Alerta> alertas) {}
