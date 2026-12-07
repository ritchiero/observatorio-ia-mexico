export type ConsolidatedAgentResult = {
  agente: string;
  ok: boolean;
  partial: boolean;
  estado: 'completo' | 'parcial' | 'cobertura_limitada' | 'fallo';
  status?: number;
  error?: string;
};

const AGENTS = ['deteccion', 'legislacion', 'casos', 'monitoreo'] as const;

export function getCurrentDeploymentOrigin(requestUrl: string) {
  const deploymentHost = process.env.VERCEL_URL?.trim();
  if (deploymentHost) {
    return deploymentHost.startsWith('http://') || deploymentHost.startsWith('https://')
      ? new URL(deploymentHost).origin
      : `https://${deploymentHost}`;
  }

  return new URL(requestUrl).origin;
}

export async function runConsolidatedAgents(base: string, secret: string) {
  // Timeout por sub-ruta: 295s para dar más margen (las sub-rutas tienen deadline de 280s)
  const SUB_ROUTE_TIMEOUT_MS = 295_000;
  
  const fetchWithTimeout = async (agente: typeof AGENTS[number]): Promise<ConsolidatedAgentResult> => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), SUB_ROUTE_TIMEOUT_MS);
    
    try {
      const response = await fetch(`${base}/api/cron/${agente}`, {
        headers: { Authorization: `Bearer ${secret}` },
        cache: 'no-store',
        signal: controller.signal,
      });
      
      const body = await response.json().catch((err: unknown) => {
        if (controller.signal.aborted) throw err;
        return null;
      }) as {
        success?: boolean;
        partial?: boolean;
        coberturaLimitada?: boolean;
        esTimeout?: boolean;
      } | null;

      const ok = response.ok && body?.success === true && body.esTimeout !== true;
      const estado = !ok ? 'fallo'
        : body.partial === true ? 'parcial'
        : body.coberturaLimitada === true ? 'cobertura_limitada'
        : 'completo';

      return {
        agente, ok, estado, partial: estado === 'parcial' || estado === 'cobertura_limitada',
        status: response.status,
        ...(!ok && { error: body?.esTimeout === true ? 'timeout' : !response.ok ? 'http_error' : 'respuesta_no_confirmada' }),
      } satisfies ConsolidatedAgentResult;
    } catch {
      return {
        agente, ok: false, partial: false, estado: 'fallo',
        error: controller.signal.aborted ? 'timeout' : 'error_red',
      } satisfies ConsolidatedAgentResult;
    } finally {
      clearTimeout(timeoutId);
    }
  };
  
  const resultados = await Promise.all(AGENTS.map(fetchWithTimeout));
  const ok = resultados.every((resultado) => resultado.ok);
  const partial = resultados.some((resultado) => resultado.partial);

  console.log('[CRON todo] corrida consolidada:', JSON.stringify(resultados));

  return {
    ok,
    partial,
    corridaConsolidada: true,
    agentes: [...AGENTS],
    resultados,
  };
}
