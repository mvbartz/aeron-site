<?php
/*
 * Servidor MCP (Model Context Protocol) da AERON Solutions.
 *
 * - Somente leitura: devolve apenas informacoes que ja sao publicas no site.
 * - Sem banco de dados, sem login, sem ligacao com o painel e sem gravar nada alem de um contador
 *   de limite de uso por IP em arquivo temporario.
 * - Transporte: Streamable HTTP, sem sessao. Endereco publico: /mcp (regra no .htaccess).
 * - Cartao do servidor: /.well-known/mcp/server-card.json
 *
 * Para mudar servico, contato ou cidades, edite so o bloco "DADOS" abaixo.
 */
declare(strict_types=1);

// ───────────────────────────── DADOS ─────────────────────────────
const AERON_BASE = 'https://aeronsolutions.com.br';
const AERON_VERSAO = '1.0.0';
const AERON_WHATSAPP = '5551999263252';

function aeron_servicos(): array {
    return [
        ['nome' => 'Tour Virtual 360°', 'url' => AERON_BASE . '/tour-virtual.html',
         'descricao' => 'Ambiente navegável em 360° para o cliente conhecer o espaço antes da visita, em dois formatos: tour interativo no site e tour publicado direto no Google Maps.',
         'atendimento' => 'Captura presencial em Santa Cruz do Sul, Venâncio Aires, Lajeado e região.'],
        ['nome' => 'Perfil da Empresa no Google', 'url' => AERON_BASE . '/gbp.html',
         'descricao' => 'Estruturação e otimização do perfil para a empresa aparecer melhor e ser escolhida no Google Maps e na Busca.',
         'atendimento' => 'Atendimento remoto para todo o Brasil.'],
        ['nome' => 'Landing Pages', 'url' => AERON_BASE . '/landing-pages.html',
         'descricao' => 'Páginas rápidas e diretas, feitas para transformar acessos em contatos pelo WhatsApp.',
         'atendimento' => 'Atendimento remoto para todo o Brasil.'],
    ];
}

function aeron_contato(): array {
    return [
        'empresa' => 'AERON Solutions',
        'whatsapp' => '+55 51 99926-3252',
        'whatsapp_link' => 'https://wa.me/' . AERON_WHATSAPP,
        'telefone' => '+5551999263252',
        'email' => 'contato@aeronsolutions.com.br',
        'instagram' => 'https://www.instagram.com/aeronsolutions/',
        'site' => AERON_BASE . '/',
        'cidade' => 'Santa Cruz do Sul, RS',
        'paginas' => [
            'sobre' => AERON_BASE . '/sobre.html',
            'contato' => AERON_BASE . '/contato.html',
            'termos_de_uso' => AERON_BASE . '/termos.html',
            'privacidade' => AERON_BASE . '/privacidade.html',
        ],
    ];
}

function aeron_cidades(): array {
    return [
        'captura_presencial' => [
            ['cidade' => 'Santa Cruz do Sul', 'uf' => 'RS', 'pagina' => AERON_BASE . '/tour-virtual-santa-cruz-do-sul.html'],
            ['cidade' => 'Venâncio Aires', 'uf' => 'RS', 'pagina' => AERON_BASE . '/tour-virtual-venancio-aires.html'],
            ['cidade' => 'Lajeado', 'uf' => 'RS', 'pagina' => AERON_BASE . '/tour-virtual-lajeado.html'],
        ],
        'atendimento_remoto' => 'Perfil da Empresa no Google e Landing Pages para todo o Brasil.',
    ];
}

function aeron_faq(): array {
    return [
        ['pergunta' => 'O que é um Tour Virtual 360°?',
         'resposta' => 'É um ambiente navegável em que o cliente percorre o espaço pelo celular ou computador, como se estivesse dentro dele, de qualquer lugar e a qualquer hora.'],
        ['pergunta' => 'O Tour Virtual aparece no Google?',
         'resposta' => 'Sim. O tour é integrado ao Perfil da Empresa no Google, aparecendo direto no Google Maps e na Busca.'],
        ['pergunta' => 'Quanto tempo leva para ficar pronto?',
         'resposta' => 'A maioria dos projetos fica pronta entre 3 e 7 dias úteis, da captura à entrega.'],
        ['pergunta' => 'Vocês atendem em qual região?',
         'resposta' => 'Captura presencial em Santa Cruz do Sul, Venâncio Aires, Lajeado e região. Perfil no Google e Landing Pages atendemos todo o Brasil.'],
        ['pergunta' => 'Quanto custa?',
         'resposta' => 'O valor depende do tamanho e do tipo do espaço. O orçamento é feito pelo WhatsApp, sem compromisso.'],
    ];
}

// ─────────────────────────── FERRAMENTAS ──────────────────────────
function aeron_ferramentas(): array {
    $nomes = array_map(function ($s) { return $s['nome']; }, aeron_servicos());
    $somenteLeitura = ['readOnlyHint' => true, 'destructiveHint' => false, 'idempotentHint' => true, 'openWorldHint' => false];
    $vazio = ['type' => 'object', 'properties' => new stdClass()];
    return [
        ['name' => 'listar_servicos',
         'description' => 'Lista os serviços da AERON Solutions (Tour Virtual 360°, Perfil da Empresa no Google e Landing Pages), com descrição, página e região de atendimento de cada um.',
         'inputSchema' => $vazio, 'annotations' => $somenteLeitura],
        ['name' => 'obter_contato',
         'description' => 'Devolve os canais de contato da AERON Solutions: WhatsApp, telefone, e-mail, Instagram, cidade e páginas institucionais.',
         'inputSchema' => $vazio, 'annotations' => $somenteLeitura],
        ['name' => 'listar_cidades_atendidas',
         'description' => 'Lista as cidades com captura presencial de Tour Virtual 360° e o que é atendido de forma remota em todo o Brasil.',
         'inputSchema' => $vazio, 'annotations' => $somenteLeitura],
        ['name' => 'perguntas_frequentes',
         'description' => 'Respostas às dúvidas mais comuns: o que é o Tour Virtual, prazo, região atendida, aparecer no Google e como pedir orçamento.',
         'inputSchema' => $vazio, 'annotations' => $somenteLeitura],
        ['name' => 'gerar_link_whatsapp',
         'description' => 'Gera um link do WhatsApp da AERON Solutions com a mensagem já preenchida, para o usuário abrir e pedir um orçamento. Não envia nada: só devolve o link.',
         'inputSchema' => [
             'type' => 'object',
             'properties' => [
                 'servico' => ['type' => 'string', 'enum' => $nomes, 'description' => 'Serviço de interesse (opcional).'],
                 'mensagem' => ['type' => 'string', 'maxLength' => 300, 'description' => 'Texto da mensagem (opcional). Se vazio, usa uma mensagem padrão.'],
             ],
         ],
         'annotations' => $somenteLeitura],
    ];
}

function aeron_executar(string $nome, array $args): array {
    switch ($nome) {
        case 'listar_servicos':
            return ['servicos' => aeron_servicos()];
        case 'obter_contato':
            return aeron_contato();
        case 'listar_cidades_atendidas':
            return aeron_cidades();
        case 'perguntas_frequentes':
            return ['perguntas' => aeron_faq()];
        case 'gerar_link_whatsapp':
            $servico = $args['servico'] ?? '';
            $mensagem = $args['mensagem'] ?? '';
            if (!is_string($servico) || !is_string($mensagem)) {
                throw new InvalidArgumentException('Os campos servico e mensagem devem ser texto.');
            }
            if ($servico !== '') {
                $validos = array_map(function ($s) { return $s['nome']; }, aeron_servicos());
                if (!in_array($servico, $validos, true)) {
                    throw new InvalidArgumentException('Serviço inválido. Use um destes: ' . implode(', ', $validos) . '.');
                }
            }
            // remove caracteres de controle e limita o tamanho
            $mensagem = trim((string) preg_replace('/[\x00-\x1F\x7F]+/u', ' ', $mensagem));
            if (function_exists('mb_substr')) {
                $mensagem = mb_substr($mensagem, 0, 300, 'UTF-8');
            } else {
                $mensagem = substr($mensagem, 0, 300);
            }
            if ($mensagem === '') {
                $mensagem = $servico !== ''
                    ? 'Olá! Vim pelo site da AERON Solutions e gostaria de um orçamento de ' . $servico . '.'
                    : 'Olá! Vim pelo site da AERON Solutions e gostaria de saber mais.';
            }
            return [
                'whatsapp_link' => 'https://wa.me/' . AERON_WHATSAPP . '?text=' . rawurlencode($mensagem),
                'mensagem' => $mensagem,
                'aviso' => 'Link gerado. Nada foi enviado: o usuário precisa abrir o link e enviar a mensagem.',
            ];
    }
    throw new OutOfBoundsException('Ferramenta desconhecida: ' . $nome);
}

// ───────────────────────── PROTOCOLO MCP ──────────────────────────
const MCP_PROTOCOLOS = ['2025-06-18', '2025-03-26', '2024-11-05'];
const MCP_MAX_CORPO = 16384;
const MCP_LIMITE_POR_MINUTO = 120;

function mcp_erro($id, int $codigo, string $mensagem): array {
    return ['jsonrpc' => '2.0', 'id' => $id, 'error' => ['code' => $codigo, 'message' => $mensagem]];
}

function mcp_ok($id, $resultado): array {
    return ['jsonrpc' => '2.0', 'id' => $id, 'result' => $resultado];
}

/** Processa uma mensagem JSON-RPC. Devolve null quando nao ha resposta (notificacao). */
function mcp_processar($msg): ?array {
    if (!is_array($msg) || (($msg['jsonrpc'] ?? '') !== '2.0')) {
        return mcp_erro(null, -32600, 'Requisição inválida.');
    }
    $temId = array_key_exists('id', $msg);
    $id = $temId ? $msg['id'] : null;
    if ($temId && !is_string($id) && !is_int($id)) {
        return mcp_erro(null, -32600, 'Requisição inválida.');
    }
    // resposta enviada pelo cliente (sem "method"): ignorar
    if (!isset($msg['method'])) {
        return null;
    }
    $metodo = $msg['method'];
    if (!is_string($metodo)) {
        return $temId ? mcp_erro($id, -32600, 'Requisição inválida.') : null;
    }
    $params = $msg['params'] ?? [];
    if (!is_array($params)) {
        return $temId ? mcp_erro($id, -32602, 'Parâmetros inválidos.') : null;
    }
    // notificacoes nao recebem resposta
    if (!$temId) {
        return null;
    }

    switch ($metodo) {
        case 'initialize':
            $pedido = $params['protocolVersion'] ?? '';
            $versao = (is_string($pedido) && in_array($pedido, MCP_PROTOCOLOS, true)) ? $pedido : MCP_PROTOCOLOS[0];
            return mcp_ok($id, [
                'protocolVersion' => $versao,
                'capabilities' => ['tools' => ['listChanged' => false]],
                'serverInfo' => ['name' => 'br.com.aeronsolutions/mcp', 'title' => 'AERON Solutions', 'version' => AERON_VERSAO],
                'instructions' => 'Servidor somente leitura da AERON Solutions (Santa Cruz do Sul, RS): Tour Virtual 360°, Perfil da Empresa no Google e Landing Pages. Use as ferramentas para consultar serviços, cidades atendidas, contato e perguntas frequentes. Orçamentos são feitos pelo WhatsApp.',
            ]);
        case 'ping':
            return mcp_ok($id, new stdClass());
        case 'tools/list':
            return mcp_ok($id, ['tools' => aeron_ferramentas()]);
        case 'tools/call':
            $nome = $params['name'] ?? null;
            $args = $params['arguments'] ?? [];
            if (!is_string($nome) || !is_array($args)) {
                return mcp_erro($id, -32602, 'Informe "name" (texto) e "arguments" (objeto).');
            }
            $conhecidas = array_map(function ($t) { return $t['name']; }, aeron_ferramentas());
            if (!in_array($nome, $conhecidas, true)) {
                return mcp_erro($id, -32602, 'Ferramenta desconhecida: ' . $nome);
            }
            try {
                $dados = aeron_executar($nome, $args);
                return mcp_ok($id, [
                    'content' => [['type' => 'text', 'text' => json_encode($dados, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)]],
                    'structuredContent' => $dados,
                    'isError' => false,
                ]);
            } catch (InvalidArgumentException $e) {
                return mcp_ok($id, ['content' => [['type' => 'text', 'text' => $e->getMessage()]], 'isError' => true]);
            } catch (Throwable $e) {
                return mcp_erro($id, -32603, 'Erro interno.');
            }
    }
    return mcp_erro($id, -32601, 'Método não encontrado: ' . $metodo);
}

function mcp_limite_ok(string $ip): bool {
    $arquivo = sys_get_temp_dir() . '/aeron_mcp_' . md5($ip) . '.rl';
    $fh = @fopen($arquivo, 'c+');
    if (!$fh) {
        return true; // sem como contar: nao bloqueia
    }
    flock($fh, LOCK_EX);
    $janela = intdiv(time(), 60);
    $partes = explode(':', trim((string) stream_get_contents($fh)));
    $n = ((int) ($partes[0] ?? 0) === $janela) ? (int) ($partes[1] ?? 0) : 0;
    $n++;
    ftruncate($fh, 0);
    rewind($fh);
    fwrite($fh, $janela . ':' . $n);
    flock($fh, LOCK_UN);
    fclose($fh);
    return $n <= MCP_LIMITE_POR_MINUTO;
}

function mcp_json(int $status, $corpo): void {
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($corpo, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
}

// ─────────────────────────── REQUISICAO ───────────────────────────
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Accept, Mcp-Protocol-Version, Mcp-Session-Id');
header('Access-Control-Max-Age: 86400');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex');

$metodoHttp = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($metodoHttp === 'OPTIONS') {
    http_response_code(204);
    exit;
}

if ($metodoHttp !== 'POST') {
    header('Allow: POST, OPTIONS');
    mcp_json(405, ['erro' => 'Use POST com JSON-RPC 2.0. Cartão do servidor: ' . AERON_BASE . '/.well-known/mcp/server-card.json']);
    exit;
}

$ip = '0.0.0.0';
foreach (['HTTP_CF_CONNECTING_IP', 'HTTP_X_FORWARDED_FOR', 'REMOTE_ADDR'] as $chave) {
    if (!empty($_SERVER[$chave])) {
        $ip = trim(explode(',', (string) $_SERVER[$chave])[0]);
        break;
    }
}
if (!mcp_limite_ok($ip)) {
    header('Retry-After: 30');
    mcp_json(429, mcp_erro(null, -32000, 'Muitas requisições. Tente de novo em instantes.'));
    exit;
}

$corpo = (string) file_get_contents('php://input', false, null, 0, MCP_MAX_CORPO + 1);
if (strlen($corpo) > MCP_MAX_CORPO) {
    mcp_json(413, mcp_erro(null, -32600, 'Corpo da requisição grande demais.'));
    exit;
}

$entrada = json_decode($corpo, true);
if ($entrada === null || !is_array($entrada)) {
    mcp_json(400, mcp_erro(null, -32700, 'JSON inválido.'));
    exit;
}

$lote = array_keys($entrada) === range(0, count($entrada) - 1) && count($entrada) > 0;
if ($lote) {
    $respostas = [];
    foreach (array_slice($entrada, 0, 20) as $item) {
        $r = mcp_processar($item);
        if ($r !== null) {
            $respostas[] = $r;
        }
    }
    if (!$respostas) {
        http_response_code(202);
        exit;
    }
    mcp_json(200, $respostas);
    exit;
}

$resposta = mcp_processar($entrada);
if ($resposta === null) {
    http_response_code(202);
    exit;
}
mcp_json(200, $resposta);
