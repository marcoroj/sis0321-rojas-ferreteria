package com.marco.ferreteria.repository;

import com.marco.ferreteria.model.Producto;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ProductoRepository extends JpaRepository<Producto, Long> {


}
