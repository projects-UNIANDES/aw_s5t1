<?php

header("Access-Control-Allow-Origin: http://localhost:4200");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER["REQUEST_METHOD"] === "OPTIONS") {
    http_response_code(200);
    exit();
}

require_once "medicamento.php";

function responder($codigo, $cuerpo)
{
    http_response_code($codigo);
    echo json_encode($cuerpo);
    exit();
}


function validar($datos)
{
    foreach (["nombre", "laboratorio", "presentacion", "fecha_vencimiento"] as $campo) {
        if (!isset($datos[$campo]) || trim((string) $datos[$campo]) === "") {
            return "El campo $campo es requerido";
        }
    }
    if (!isset($datos["precio"]) || !is_numeric($datos["precio"]) || $datos["precio"] < 0.01 || $datos["precio"] > 99999.99) {
        return "El precio debe ser un número entre 0.01 y 99999.99";
    }
    if (!isset($datos["stock"]) || filter_var($datos["stock"], FILTER_VALIDATE_INT, ["options" => ["min_range" => 0, "max_range" => 999999]]) === false) {
        return "El stock debe ser un número entero entre 0 y 999999";
    }
    $fecha = DateTime::createFromFormat("Y-m-d", $datos["fecha_vencimiento"]);
    if (!$fecha || $fecha->format("Y-m-d") !== $datos["fecha_vencimiento"]) {
        return "La fecha de vencimiento no es válida (AAAA-MM-DD)";
    }
    return null;
}

function asignar($medicamento, $datos)
{
    $medicamento->nombre = trim($datos["nombre"]);
    $medicamento->laboratorio = trim($datos["laboratorio"]);
    $medicamento->presentacion = trim($datos["presentacion"]);
    $medicamento->precio = (float) $datos["precio"];
    $medicamento->stock = (int) $datos["stock"];
    $medicamento->fecha_vencimiento = $datos["fecha_vencimiento"];
    $medicamento->requiere_receta = !empty($datos["requiere_receta"]) ? 1 : 0;
}

try {
    $medicamento = new Medicamento();
    $metodo = $_SERVER["REQUEST_METHOD"];
    $datos = json_decode(file_get_contents("php://input"), true) ?? [];
    $medicamento->id = intval($_GET["id"] ?? 0);

    switch ($metodo) {
        case "GET":
            if ($medicamento->id > 0) {
                $encontrado = $medicamento->buscar();
                if (!$encontrado) {
                    responder(404, ["mensaje" => "Medicamento no encontrado"]);
                }
                responder(200, $encontrado);
            }
            responder(200, $medicamento->listar());

        case "POST":
            $error = validar($datos);
            if ($error) {
                responder(400, ["mensaje" => $error]);
            }
            asignar($medicamento, $datos);
            $nuevoId = $medicamento->insertar();
            responder(201, ["estado" => true, "id" => $nuevoId]);

        case "PUT":
            if ($medicamento->id <= 0 || !$medicamento->buscar()) {
                responder(404, ["mensaje" => "Medicamento no encontrado"]);
            }
            $error = validar($datos);
            if ($error) {
                responder(400, ["mensaje" => $error]);
            }
            asignar($medicamento, $datos);
            responder(200, ["estado" => $medicamento->actualizar()]);

        case "DELETE":
            if ($medicamento->id <= 0 || !$medicamento->eliminar()) {
                responder(404, ["mensaje" => "Medicamento no encontrado"]);
            }
            responder(200, ["estado" => true]);

        default:
            responder(405, ["mensaje" => "Método no permitido"]);
    }
} catch (Throwable $e) {
    responder(500, ["mensaje" => "Error en el servidor: " . $e->getMessage()]);
}
