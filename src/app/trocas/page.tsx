import type { Metadata } from "next";
import { ReadingLayout } from "@/components/content/ReadingLayout";
import { STORE_CONFIG } from "@/data/catalog";
import { getWhatsAppUrl } from "@/lib/commerce";

export const metadata: Metadata = {
  title: "Trocas e devoluções",
  description:
    "Como funcionam trocas, devoluções por arrependimento e garantia de defeito na Veni.",
};

export default function TrocasPage() {
  const whatsUrl = getWhatsAppUrl(
    "Olá, gostaria de solicitar uma troca ou devolução de pedido na Veni.",
  );

  return (
    <ReadingLayout eyebrow="Ajuda" title="Trocas e devoluções">
      <p>
        Você tem até 7 dias corridos depois de receber o pedido para pedir troca
        ou devolução, conforme o Código de Defesa do Consumidor.
      </p>

      <h2>Como pedir</h2>
      <p>
        Envie um e-mail para{" "}
        <a href={`mailto:${STORE_CONFIG.contactEmail}`}>
          {STORE_CONFIG.contactEmail}
        </a>{" "}
        ou fale conosco no{" "}
        <a href={whatsUrl} target="_blank" rel="noopener noreferrer">
          WhatsApp
        </a>{" "}
        informando o número do pedido (ex.: VN-1042) e o motivo. Respondemos em
        até 1 dia útil com as instruções de postagem.
      </p>

      <h2>Troca de tamanho</h2>
      <p>
        Como cada peça é produzida sob demanda, recomendamos conferir a tabela
        de medidas em centímetros antes da compra. Ainda assim, se o tamanho não
        servir, a primeira troca é simples: a peça deve estar sem sinais de uso,
        lavagem ou odores, com a embalagem original.
      </p>

      <h2>Defeito ou erro no pedido</h2>
      <p>
        Se o item chegar com defeito de fabricação, falha na estampa ou
        diferente do pedido, envie uma foto em até 30 dias corridos. Fazemos o
        reenvio sem custo ou o estorno integral, como você preferir.
      </p>

      <h2>Prazo de reembolso</h2>
      <p>
        Pagamentos via Pix são devolvidos em até 2 dias úteis após o
        recebimento ou confirmação do cancelamento. No cartão de crédito, o
        estorno segue o prazo da operadora na fatura seguinte.
      </p>
    </ReadingLayout>
  );
}
