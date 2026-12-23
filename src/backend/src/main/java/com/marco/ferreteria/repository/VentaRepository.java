package com.marco.ferreteria.repository;

import com.marco.ferreteria.model.Venta;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;

public interface VentaRepository extends JpaRepository<Venta, Long> {
    @Query("select coalesce(sum(v.cantidad), 0) from Venta v where v.producto.id = :id")
    long totalVendido(@Param("id") Long productoId);

    @Query("select max(v.fecha) from Venta v where v.producto.id = :id and v.fecha <= :corte")
    LocalDate ultimaVenta(@Param("id") Long productoId, @Param("corte") LocalDate corte);
}
