package com.marco.ferreteria.controllers;

import com.marco.ferreteria.dto.VentaRequest;
import com.marco.ferreteria.model.Venta;
import com.marco.ferreteria.service.VentaService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/ventas")

public class VentaController {
    private final VentaService service;


    public VentaController(VentaService service) {
        this.service = service;
    }

    @GetMapping
    public List<Venta> listar() {
        return service.listar();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Venta registrar(@RequestBody VentaRequest req) {
        return service.registrar(req);
    }
}
