# Ferretería — Sistema de detección de productos sin rotación

## 1. Título y descripción

Sistema backend para la gestión y análisis de productos sin rotación en una ferretería. Su propósito es identificar los productos que superaron el tiempo máximo permitido sin registrar ventas, permitiendo al propietario tomar decisiones sobre la liquidación de inventario o la suspensión de futuras compras.

El sistema utiliza los registros de productos, ventas y compras para calcular los días transcurridos desde la última venta y compararlos con el umbral máximo de días sin venta definido para cada producto.

**Dominio:** Gestión y análisis de inventario comercial.

**Stack tecnológico:** Java, Spring Boot y PostgreSQL.

**Datos:** Datos ficticios utilizados con fines académicos y de demostración.

## 2. Datos generales del proyecto

| Campo | Descripción |
|---|---|
| Nombre del proyecto | Ferretería — Sistema de detección de productos sin rotación |
| Código de asignatura | SIS-0321 |
| Código del proyecto | P-XX |
| Estudiante | [Nombre completo del estudiante] |
| Tipo de proyecto | Sistema backend de análisis de inventario |
| Caso de negocio | Identificación de productos que superaron el tiempo máximo permitido sin registrar ventas. |
| Solución propuesta | Calcular los días sin venta de cada producto, compararlos con su umbral y generar alertas cuando se supere dicho límite. |
| Arquitectura | Clean Architecture (Arquitectura Limpia) |
| Backend | Java con Spring Boot |
| Base de datos | PostgreSQL |
| Acceso a datos | Spring Data JPA / Hibernate |
| Contenedores | Docker |
| Documentación | Diagramas UML y documentación técnica del proyecto. |

## 3. Objetivo general

Desarrollar un sistema backend que permita identificar productos sin rotación en una ferretería mediante el análisis de los registros de ventas y productos, calculando los días transcurridos desde la última venta y comparándolos con un umbral máximo establecido para cada producto, con el propósito de generar alertas que apoyen la toma de decisiones sobre la liquidación de inventario y la planificación de futuras compras.

## 4. Objetivos específicos

- Diseñar una estructura de base de datos relacional que permita almacenar y relacionar la información de productos, ventas y compras.
- Registrar y consultar la información de los productos, incluyendo su tiempo máximo permitido sin registrar ventas.
- Calcular los días transcurridos desde la última venta de cada producto tomando como referencia una fecha de corte.
- Comparar los días sin venta con el umbral máximo establecido para identificar productos que superaron el tiempo permitido.
- Generar alertas para los productos que excedan su umbral y calcular la brecha de días correspondiente.
- Validar la integridad de los datos de ventas, evitando registrar cantidades superiores al stock disponible.
