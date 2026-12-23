package com.marco.ferreteria.controllers;

import com.marco.ferreteria.dto.ResumenAlertas;
import com.marco.ferreteria.service.AlertaService;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@CrossOrigin(origins = "http://localhost:4200")
@RequestMapping("/api/alertas")
public class AlertaController {
    private final AlertaService service;

    public AlertaController(AlertaService service) {
        this.service = service;
    }

    @GetMapping
    public ResumenAlertas alertas(@RequestParam("fechaCorte") LocalDate fechaCorte) {
        return service.calcular(fechaCorte);
    }
}
