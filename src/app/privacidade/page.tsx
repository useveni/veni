import type { Metadata } from "next";
import { ReadingLayout } from "@/components/content/ReadingLayout";
import { STORE_CONFIG } from "@/data/catalog";

export const metadata: Metadata = {
  title: "Política de privacidade",
  description:
    "Como a Veni coleta, usa e protege seus dados pessoais conforme a LGPD.",
};

export default function PrivacidadePage() {
  return (
    <ReadingLayout eyebrow="Legal · LGPD" title="Política de privacidade">
      <p>
        Esta política explica de forma direta quais dados coletamos quando você
        compra na Veni, por que precisamos deles e como você pode pedir acesso
        ou exclusão a qualquer momento (Lei nº 13.709/2018 — LGPD).
      </p>

      <h2>Quais dados coletamos</h2>
      <p>
        Coletamos apenas o necessário para produzir, faturar e entregar o seu
        pedido: nome completo, e-mail, CPF, número de WhatsApp e endereço de
        entrega. Não armazenamos dados de cartão de crédito — todo o pagamento é
        processado diretamente pelo Mercado Pago em ambiente criptografado.
      </p>

      <h2>Com quem compartilhamos</h2>
      <p>
        Seus dados são compartilhados apenas com os parceiros indispensáveis
        para concluir a compra: Mercado Pago (processamento de pagamento),
        oficina parceira de produção sob demanda e transportadora responsável
        pela entrega, além do provedor de e-mail transacional para envio do
        rastreio. Nunca vendemos dados pessoais.
      </p>

      <h2>Cookies e sacola</h2>
      <p>
        Usamos o armazenamento local do navegador apenas para manter os itens na
        sua sacola entre visitas. Não utilizamos rastreadores invasivos.
      </p>

      <h2>Seus direitos</h2>
      <p>
        Você pode solicitar confirmação, correção ou exclusão dos seus dados
        enviando uma mensagem para{" "}
        <a href={`mailto:${STORE_CONFIG.contactEmail}`}>
          {STORE_CONFIG.contactEmail}
        </a>
        . Mantemos apenas registros fiscais exigidos por lei pelo prazo legal.
      </p>
    </ReadingLayout>
  );
}
