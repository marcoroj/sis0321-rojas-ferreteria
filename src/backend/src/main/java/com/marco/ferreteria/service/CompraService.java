package com.marco.ferreteria.service;

import com.marco.ferreteria.dto.CompraRequest;
import com.marco.ferreteria.model.Compra;
import com.marco.ferreteria.repository.CompraRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service

public class CompraService {
    private final CompraRepository repo;
    private final ProductoService productoService;


    public CompraService(CompraRepository repo, ProductoService productoService) {
        this.repo = repo;
        this.productoService = productoService;
    }

    public List<Compra> listar() {
        return repo.findAll();
    }

    public Compra registrar(CompraRequest req) {
        if (req.productoId() == null || req.fecha() == null || req.cantidad() <= 0)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Datos inválidos");

        Compra compra = new Compra();
        compra.setProducto(productoService.buscar(req.productoId()));
        compra.setCantidad(req.cantidad());
        compra.setFecha(req.fecha());
        return repo.save(compra);
    }
}
