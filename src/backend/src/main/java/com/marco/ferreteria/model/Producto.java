package com.marco.ferreteria.model;

import jakarta.persistence.*;

@Entity
@Table(name = "producto")

public class Producto {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String nombre;

    @Column(name = "dias_max_sin_venta")
    private Integer diasMaxSinVenta;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getNombre() {
        return nombre;
    }

    public void setNombre(String nombre) {
        this.nombre = nombre;
    }

    public Integer getDiasMaxSinVenta() {
        return diasMaxSinVenta;
    }

    public void setDiasMaxSinVenta(Integer diasMaxSinVenta) {
        this.diasMaxSinVenta = diasMaxSinVenta;
    }
}