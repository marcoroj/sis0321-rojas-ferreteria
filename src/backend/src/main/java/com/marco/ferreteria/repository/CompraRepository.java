package com.marco.ferreteria.repository;

import com.marco.ferreteria.model.Compra;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface CompraRepository extends JpaRepository<Compra, Long> {
    @Query("select coalesce(sum(c.cantidad), 0) from Compra c where c.producto.id = :id")
    long totalComprado(@Param("id") Long productoId);
}