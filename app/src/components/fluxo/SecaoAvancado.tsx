import type { ReactNode } from 'react'

/**
 * "Avançado" do fluxo guiado (Épico 19): os valores finos ficam recolhidos
 * por padrão, para o passo mostrar só o essencial. Nada some — só se dobra.
 */
export function SecaoAvancado({ children, resumo = 'Avançado' }: { children: ReactNode; resumo?: string }) {
  return (
    <details className="tela__cartao tela__avancado">
      <summary className="tela__secao">{resumo}</summary>
      {children}
    </details>
  )
}
