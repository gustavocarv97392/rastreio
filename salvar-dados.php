<?php
/**
 * Script PHP para salvar dados das encomendas no servidor
 * Coloque este arquivo na mesma pasta dos arquivos HTML
 */

// Permite requisições de qualquer origem (CORS)
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json');

// Se for requisição OPTIONS (preflight), retorna sucesso
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Verifica se é uma requisição POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['erro' => 'Método não permitido']);
    exit();
}

// Lê os dados enviados
$json = file_get_contents('php://input');
$dados = json_decode($json, true);

// Valida os dados
if (!isset($dados['conteudo']) || !isset($dados['arquivo'])) {
    http_response_code(400);
    echo json_encode(['erro' => 'Dados inválidos']);
    exit();
}

$conteudo = $dados['conteudo'];
$nomeArquivo = basename($dados['arquivo']); // Segurança: remove path traversal

// Valida o nome do arquivo
if ($nomeArquivo !== 'dados-encomendas.js') {
    http_response_code(400);
    echo json_encode(['erro' => 'Nome de arquivo inválido']);
    exit();
}

// Caminho completo do arquivo
$caminhoArquivo = __DIR__ . '/' . $nomeArquivo;

// Tenta salvar o arquivo
$resultado = file_put_contents($caminhoArquivo, $conteudo);

if ($resultado !== false) {
    // Sucesso
    http_response_code(200);
    echo json_encode([
        'sucesso' => true,
        'mensagem' => 'Arquivo salvo com sucesso!',
        'arquivo' => $nomeArquivo,
        'tamanho' => $resultado,
        'data' => date('Y-m-d H:i:s')
    ]);
} else {
    // Erro ao salvar
    http_response_code(500);
    echo json_encode([
        'erro' => 'Não foi possível salvar o arquivo',
        'detalhes' => error_get_last()
    ]);
}
?>
