package com.marco.ferreteria.service;

import com.marco.ferreteria.dto.Alerta;
import com.marco.ferreteria.dto.ResumenAlertas;
import com.marco.ferreteria.model.Producto;
import com.marco.ferreteria.repository.ProductoRepository;
import com.marco.ferreteria.repository.VentaRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;

@Service
public class AlertaService {
    private final ProductoRepository productoRepo;
    private final VentaRepository ventaRepo;

    public AlertaService(ProductoRepository productoRepo, VentaRepository ventaRepo) {
        this.productoRepo = productoRepo;
        this.ventaRepo = ventaRepo;
    }

    public ResumenAlertas calcular(LocalDate corte) {
        List<Alerta> alertas = new ArrayList<>();
        long total = 0;

        for (Producto p : productoRepo.findAll()) {
            if (p.getDiasMaxSinVenta() == null) continue;

            LocalDate ultima = ventaRepo.ultimaVenta(p.getId(), corte);
            if (ultima == null) continue; // nunca vendido

            long dias = ChronoUnit.DAYS.between(ultima, corte);
            long brecha = dias - p.getDiasMaxSinVenta();

            if (brecha > 0) {
                alertas.add(new Alerta(p.getId(), p.getNombre(), dias, brecha));
                total += brecha;
            }
        }
        return new ResumenAlertas(alertas.size(), total, alertas);
    }
}