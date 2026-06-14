<?php
// save_historial.php - guarda o elimina entradas del historial
$file = __DIR__ . '/historial.json';
$raw = file_get_contents('php://input');
if (!$raw) { echo json_encode(['ok'=>false,'msg'=>'no data']); exit; }
$req = json_decode($raw, true);
if (!$req) { echo json_encode(['ok'=>false,'msg'=>'json invalido']); exit; }

$hist = [];
if (file_exists($file)){
  $t = file_get_contents($file);
  $hist = json_decode($t, true) ?: [];
}

if ($req['action'] === 'save'){
  $payload = $req['payload'];
  $hist[] = $payload;
  file_put_contents($file, json_encode($hist, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
  echo json_encode(['ok'=>true]);
  exit;
}

if ($req['action'] === 'delete'){
  $toRemove = $req['timestamps'];
  $hist = array_filter($hist, function($item) use ($toRemove){ return !in_array($item['timestamp'], $toRemove); });
  $hist = array_values($hist);
  file_put_contents($file, json_encode($hist, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
  echo json_encode(['ok'=>true]);
  exit;
}

echo json_encode(['ok'=>false,'msg'=>'accion desconocida']);
