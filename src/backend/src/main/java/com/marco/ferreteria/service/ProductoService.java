package com.marco.ferreteria.service;


import com.marco.ferreteria.model.Producto;
import com.marco.ferreteria.repository.ProductoRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;


@Service
public class ProductoService {

    private final ProductoRepository repo;

    public ProductoService(ProductoRepository repo) {
        this.repo = repo;
    }

    public List<Producto> listar() {
        return repo.findAll();
    }

    public Producto buscar(Long id) {
        return repo.findById(id).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.NOT_FOUND, "Producto no existe"));
    }

    public Producto crear(Producto datos) {
        datos.setId(null);
        validar(datos);
        return repo.save(datos);
    }

    public Producto actualizar(Long id, Producto datos) {
        validar(datos);
        Producto producto = buscar(id);
        producto.setNombre(datos.getNombre());
        producto.setDiasMaxSinVenta(datos.getDiasMaxSinVenta());
        return repo.save(producto);
    }

    public void eliminar(Long id) {
        repo.delete(buscar(id));
    }

    private void validar(Producto p) {
        if (p.getNombre() == null || p.getNombre().isBlank())
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Nombre obligatorio");
        if (p.getDiasMaxSinVenta() != null && p.getDiasMaxSinVenta() < 0)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Días inválidos");
    }
}