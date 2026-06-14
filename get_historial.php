<?php
$file = __DIR__ . '/historial.json';
$hist = [];
if (file_exists($file)){
  $t = file_get_contents($file);
  $hist = json_decode($t, true) ?: [];
}
header('Content-Type: application/json; charset=utf-8');
echo json_encode($hist);
