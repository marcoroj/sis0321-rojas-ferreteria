package com.marco.ferreteria.service;

import com.marco.ferreteria.dto.VentaRequest;
import com.marco.ferreteria.model.Producto;
import com.marco.ferreteria.model.Venta;
import com.marco.ferreteria.repository.CompraRepository;
import com.marco.ferreteria.repository.VentaRepository;
import jakarta.transaction.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service

public class VentaService {
    private final VentaRepository ventaRepo;
    private final CompraRepository compraRepo;
    private final ProductoService productoService;

    public VentaService(VentaRepository ventaRepo, CompraRepository compraRepo, ProductoService productoService) {
        this.ventaRepo = ventaRepo;
        this.compraRepo = compraRepo;
        this.productoService = productoService;
    }

    public List<Venta> listar() {
        return ventaRepo.findAll();
    }

    @Transactional
    public Venta registrar(VentaRequest req) {
        if (req.productoId() == null || req.fecha() == null || req.cantidad() <= 0)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Datos inválidos");

        Producto producto = productoService.buscar(req.productoId());

        long stock = compraRepo.totalComprado(producto.getId())
                - ventaRepo.totalVendido(producto.getId());

        if (req.cantidad() > stock)
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Stock insuficiente: " + stock);

        Venta venta = new Venta();
        venta.setProducto(producto);
        venta.setCantidad(req.cantidad());
        venta.setFecha(req.fecha());
        return ventaRepo.save(venta);
    }
}
