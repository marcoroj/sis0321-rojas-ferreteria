package com.marco.ferreteria.controllers;

import com.marco.ferreteria.dto.CompraRequest;
import com.marco.ferreteria.model.Compra;
import com.marco.ferreteria.service.CompraService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/compras")

public class CompraController {
    private final CompraService service;

    public CompraController(CompraService service) {
        this.service = service;
    }

    @GetMapping
    public List<Compra> listar() {
        return service.listar();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Compra registrar(@RequestBody CompraRequest req) {
        return service.registrar(req);
    }
}
