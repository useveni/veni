import { formatBRL } from "@/lib/commerce";
import type { OrderRecord } from "@/lib/orders-store";

async function sendEmail(to: string, subject: string, html: string) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM || "Veni <pedidos@useveni.com.br>";

  if (!apiKey) {
    console.info(`[Email DEV] Para: ${to} | Assunto: ${subject}`);
    return;
  }

  try {
    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({ from, to: [to], subject, html }),
      signal: AbortSignal.timeout(8000),
    });
  } catch (err) {
    console.error("[Email] Falha ao enviar e-mail:", err);
  }
}

function emailPreheader(text: string) {
  return `<div style="display: none; max-height: 0; overflow: hidden; mso-hide: all;">${text}${"&nbsp;&zwnj;".repeat(140)}</div>`;
}

function emailHeader(siteUrl: string) {
  return `
        <table role="presentation" cellpadding="0" cellspacing="0" style="margin: 0 0 24px;">
          <tr>
            <td style="vertical-align: middle; padding-right: 12px;">
              <img src="${siteUrl}/brand/veni-mark-light.jpg" alt="Veni" width="32" height="32" style="display: block; width: 32px; height: 32px; border: 1px solid #DDD6C9;" />
            </td>
            <td style="vertical-align: middle;">
              <span style="font-family: Georgia, serif; letter-spacing: 0.34em; font-size: 18px; color: #1C1B19;">VENI</span>
            </td>
          </tr>
        </table>`;
}

export async function sendOrderReceivedEmail(order: OrderRecord) {
  const subject = `Recebemos seu pedido #${order.code}`;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://useveni.com.br";
  const html = `
    ${emailPreheader(`Assim que o pagamento de ${formatBRL(order.totals.total)} aprovar, iniciamos a produção.`)}
    <div style="font-family: Inter, Arial, sans-serif; color: #2B2925; background: #EEEAE2; padding: 32px;">
      <div style="max-width: 560px; margin: 0 auto; background: #F8F6F1; padding: 32px;">
        ${emailHeader(siteUrl)}
        <h1 style="font-family: Georgia, serif; font-weight: 400; font-size: 32px; color: #1C1B19; margin: 0 0 12px;">Pedido recebido.</h1>
        <p style="font-size: 15px; line-height: 1.6; margin: 0 0 20px;">
          Recebemos o seu pedido <strong>#${order.code}</strong> no valor de <strong>${formatBRL(order.totals.total)}</strong>.
          Assim que o pagamento for confirmado, sua peça entra em produção (3 a 5 dias úteis).
        </p>
        <p style="font-size: 14px; margin: 0;">
          <a href="${siteUrl}/pedido/${order.code}" style="color: #1C1B19;">Ver detalhes do pedido</a> ·
          <a href="${siteUrl}/rastrear?codigo=${order.code}" style="color: #1C1B19;">Acompanhar pedido</a>
        </p>
      </div>
    </div>
  `;
  await sendEmail(order.customer.email, subject, html);
}

export async function sendPaymentConfirmedEmail(order: OrderRecord) {
  const subject = `Pagamento de ${formatBRL(order.totals.total)} aprovado`;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://useveni.com.br";
  const html = `
    ${emailPreheader(`Seu pedido #${order.code} entrou em produção. Prazo: 3 a 5 dias úteis.`)}
    <div style="font-family: Inter, Arial, sans-serif; color: #2B2925; background: #EEEAE2; padding: 32px;">
      <div style="max-width: 560px; margin: 0 auto; background: #F8F6F1; padding: 32px;">
        ${emailHeader(siteUrl)}
        <h1 style="font-family: Georgia, serif; font-weight: 400; font-size: 32px; color: #1C1B19; margin: 0 0 12px;">Pagamento confirmado.</h1>
        <p style="font-size: 15px; line-height: 1.6; margin: 0 0 20px;">
          Confirmamos o pagamento do seu pedido <strong>#${order.code}</strong> no valor de <strong>${formatBRL(order.totals.total)}</strong>.
          Sua peça já entrou em produção (prazo de 3 a 5 dias úteis). Assim que for postada, enviaremos o código de rastreio por aqui.
        </p>
        <p style="font-size: 14px; margin: 0;">
          <a href="${siteUrl}/pedido/${order.code}" style="color: #1C1B19;">Ver detalhes do pedido</a> ·
          <a href="${siteUrl}/rastrear?codigo=${order.code}" style="color: #1C1B19;">Acompanhar pedido</a>
        </p>
      </div>
    </div>
  `;
  await sendEmail(order.customer.email, subject, html);
}

export async function sendLoginCodeEmail(email: string, code: string) {
  const subject = `${code} é o seu código de acesso`;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://useveni.com.br";
  const html = `
    ${emailPreheader("Use este código para entrar na sua conta Veni. Expira em 10 minutos.")}
    <div style="font-family: Inter, Arial, sans-serif; color: #2B2925; background: #EEEAE2; padding: 32px;">
      <div style="max-width: 560px; margin: 0 auto; background: #F8F6F1; padding: 32px;">
        ${emailHeader(siteUrl)}
        <h1 style="font-family: Georgia, serif; font-weight: 400; font-size: 28px; color: #1C1B19; margin: 0 0 12px;">Seu código de acesso.</h1>
        <p style="font-size: 15px; line-height: 1.6; margin: 0 0 20px;">
          Use o código abaixo para entrar na sua conta Veni. Ele expira em 10 minutos.
        </p>
        <p style="font-family: 'Courier New', monospace; font-size: 32px; letter-spacing: 0.25em; font-weight: 600; color: #1C1B19; background: #EEEAE2; padding: 16px 20px; text-align: center; margin: 0 0 20px;">
          ${code}
        </p>
        <p style="font-size: 13px; color: #6B655C; margin: 0;">
          Se você não solicitou este código, pode ignorar este e-mail com segurança.
        </p>
      </div>
    </div>
  `;
  await sendEmail(email, subject, html);
}

export async function sendTrackingEmail(order: OrderRecord) {
  const subject = `Seu pedido #${order.code} foi enviado`;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://useveni.com.br";
  const html = `
    ${emailPreheader("Acompanhe a entrega com o código de rastreio.")}
    <div style="font-family: Inter, Arial, sans-serif; color: #2B2925; background: #EEEAE2; padding: 32px;">
      <div style="max-width: 560px; margin: 0 auto; background: #F8F6F1; padding: 32px;">
        ${emailHeader(siteUrl)}
        <h1 style="font-family: Georgia, serif; font-weight: 400; font-size: 32px; color: #1C1B19; margin: 0 0 12px;">Pedido enviado.</h1>
        <p style="font-size: 15px; line-height: 1.6; margin: 0 0 16px;">
          O pedido <strong>#${order.code}</strong> foi postado${order.shipping.carrier ? ` via ${order.shipping.carrier}` : ""}.
        </p>
        ${
          order.shipping.trackingCode
            ? `<p style="font-size: 15px; margin: 0 0 20px;">Código de rastreio: <strong>${order.shipping.trackingCode}</strong></p>`
            : ""
        }
        <p style="font-size: 14px; margin: 0;">
          <a href="${siteUrl}/rastrear?codigo=${order.code}" style="color: #1C1B19;">Acompanhar entrega</a>
        </p>
      </div>
    </div>
  `;
  await sendEmail(order.customer.email, subject, html);
}

export async function sendOrderDeliveredEmail(order: OrderRecord) {
  const subject = `Seu pedido #${order.code} foi entregue`;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://useveni.com.br";
  const html = `
    ${emailPreheader("Esperamos que goste da sua peça. Se precisar de troca, você tem 30 dias.")}
    <div style="font-family: Inter, Arial, sans-serif; color: #2B2925; background: #EEEAE2; padding: 32px;">
      <div style="max-width: 560px; margin: 0 auto; background: #F8F6F1; padding: 32px;">
        ${emailHeader(siteUrl)}
        <h1 style="font-family: Georgia, serif; font-weight: 400; font-size: 32px; color: #1C1B19; margin: 0 0 12px;">Pedido entregue.</h1>
        <p style="font-size: 15px; line-height: 1.6; margin: 0 0 20px;">
          A transportadora confirmou a entrega do pedido <strong>#${order.code}</strong>.
          Esperamos que goste da sua peça. Se precisar trocar o tamanho ou tiver qualquer problema, você tem até 30 dias após o recebimento.
        </p>
        <p style="font-size: 14px; margin: 0;">
          <a href="${siteUrl}/trocas" style="color: #1C1B19;">Política de trocas</a> ·
          <a href="${siteUrl}/conta" style="color: #1C1B19;">Meus pedidos</a>
        </p>
      </div>
    </div>
  `;
  await sendEmail(order.customer.email, subject, html);
}
