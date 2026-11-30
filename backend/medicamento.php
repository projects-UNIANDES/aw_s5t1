<?php

require_once "conexion.php";

class Medicamento
{
    private $conexion;

    public $id;
    public $nombre;
    public $laboratorio;
    public $presentacion;
    public $precio;
    public $stock;
    public $fecha_vencimiento;
    public $requiere_receta;

    public function __construct()
    {
        $db = new Conexion();
        $this->conexion = $db->conectar();
    }


    public function listar()
    {
        $sql = "SELECT * FROM medicamentos ORDER BY nombre";
        $resultado = $this->conexion->query($sql);

        return array_map(fn($fila) => $this->tipar($fila), $resultado->fetch_all(MYSQLI_ASSOC));
    }


    public function buscar()
    {
        $sql = "SELECT * FROM medicamentos WHERE id = ?";
        $stmt = $this->conexion->prepare($sql);
        $stmt->bind_param("i", $this->id);
        $stmt->execute();
        $fila = $stmt->get_result()->fetch_assoc();

        return $fila ? $this->tipar($fila) : null;
    }


    public function insertar()
    {
        $sql = "INSERT INTO medicamentos
                (nombre, laboratorio, presentacion, precio, stock, fecha_vencimiento, requiere_receta)
                VALUES (?, ?, ?, ?, ?, ?, ?)";
        $stmt = $this->conexion->prepare($sql);
        $stmt->bind_param(
            "sssdisi",
            $this->nombre,
            $this->laboratorio,
            $this->presentacion,
            $this->precio,
            $this->stock,
            $this->fecha_vencimiento,
            $this->requiere_receta
        );
        $stmt->execute();

        return $this->conexion->insert_id;
    }


    public function actualizar()
    {
        $sql = "UPDATE medicamentos SET
                nombre = ?,
                laboratorio = ?,
                presentacion = ?,
                precio = ?,
                stock = ?,
                fecha_vencimiento = ?,
                requiere_receta = ?
                WHERE id = ?";
        $stmt = $this->conexion->prepare($sql);
        $stmt->bind_param(
            "sssdisii",
            $this->nombre,
            $this->laboratorio,
            $this->presentacion,
            $this->precio,
            $this->stock,
            $this->fecha_vencimiento,
            $this->requiere_receta,
            $this->id
        );

        return $stmt->execute();
    }


    public function eliminar()
    {
        $sql = "DELETE FROM medicamentos WHERE id = ?";
        $stmt = $this->conexion->prepare($sql);
        $stmt->bind_param("i", $this->id);
        $stmt->execute();

        return $stmt->affected_rows > 0;
    }


    private function tipar(array $fila)
    {
        return [
            "id" => (int) $fila["id"],
            "nombre" => $fila["nombre"],
            "laboratorio" => $fila["laboratorio"],
            "presentacion" => $fila["presentacion"],
            "precio" => (float) $fila["precio"],
            "stock" => (int) $fila["stock"],
            "fecha_vencimiento" => $fila["fecha_vencimiento"],
            "requiere_receta" => (bool) $fila["requiere_receta"],
        ];
    }
}
