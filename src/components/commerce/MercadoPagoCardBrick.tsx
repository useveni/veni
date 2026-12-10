"use client";

import { useEffect, useRef, useState } from "react";

export interface CardBrickSubmitData {
  token: string;
  paymentMethodId: string;
  installments: number;
  issuerId?: string;
}

interface MercadoPagoCardBrickProps {
  publicKey: string;
  amount: number;
  payerEmail: string;
  payerCpf: string;
  onSubmit: (data: CardBrickSubmitData) => Promise<void>;
  onError?: (message: string) => void;
}

interface MpBrickController {
  unmount: () => void;
}

interface MpWindow extends Window {
  MercadoPago?: new (
    publicKey: string,
    options?: { locale?: string },
  ) => {
    bricks: () => {
      create: (
        brick: string,
        containerId: string,
        settings: Record<string, unknown>,
      ) => Promise<MpBrickController>;
    };
  };
}

let sdkPromise: Promise<void> | null = null;

function loadMercadoPagoSdk(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if ((window as MpWindow).MercadoPago) return Promise.resolve();
  if (!sdkPromise) {
    sdkPromise = new Promise((resolve, reject) => {
      const existing = document.querySelector<HTMLScriptElement>(
        'script[src="https://sdk.mercadopago.com/js/v2"]',
      );
      if (existing) {
        existing.addEventListener("load", () => resolve(), { once: true });
        existing.addEventListener(
          "error",
          () => reject(new Error("Falha ao carregar SDK do Mercado Pago.")),
          { once: true },
        );
        return;
      }
      const script = document.createElement("script");
      script.src = "https://sdk.mercadopago.com/js/v2";
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () =>
        reject(new Error("Falha ao carregar SDK do Mercado Pago."));
      document.head.appendChild(script);
    });
  }
  return sdkPromise;
}

export function MercadoPagoCardBrick({
  publicKey,
  amount,
  payerEmail,
  payerCpf,
  onSubmit,
  onError,
}: MercadoPagoCardBrickProps) {
  const [ready, setReady] = useState(false);
  const onSubmitRef = useRef(onSubmit);
  const onErrorRef = useRef(onError);
  onSubmitRef.current = onSubmit;
  onErrorRef.current = onError;

  const roundedAmount = Number(amount.toFixed(2));

  useEffect(() => {
    let cancelled = false;
    let controller: MpBrickController | null = null;

    setReady(false);

    loadMercadoPagoSdk()
      .then(async () => {
        if (cancelled) return;
        const MP = (window as MpWindow).MercadoPago;
        if (!MP) throw new Error("SDK do Mercado Pago indisponível.");

        const mp = new MP(publicKey, { locale: "pt-BR" });
        const bricksBuilder = mp.bricks();

        const cpfDigits = payerCpf.replace(/\D/g, "");
        const payer: Record<string, unknown> = {};
        if (payerEmail.trim()) payer.email = payerEmail.trim();
        if (cpfDigits.length === 11) {
          payer.identification = { type: "CPF", number: cpfDigits };
        }

        const ctrl = await bricksBuilder.create(
          "cardPayment",
          "cardPaymentBrick_container",
          {
            initialization: {
              amount: roundedAmount,
              ...(Object.keys(payer).length > 0 ? { payer } : {}),
            },
            customization: {
              paymentMethods: {
                minInstallments: 1,
                maxInstallments: 3,
                types: {
                  excluded: ["debit_card", "prepaid_card"],
                },
              },
              visual: {
                hideFormTitle: true,
                texts: {
                  formSubmit: "Finalizar pedido",
                },
                style: {
                  theme: "flat",
                  customVariables: {
                    textPrimaryColor: "#1C1B19",
                    textSecondaryColor: "#6B655C",
                    inputBackgroundColor: "#F8F6F1",
                    formBackgroundColor: "#F8F6F1",
                    baseColor: "#1C1B19",
                    baseColorFirstVariant: "#2B2925",
                    baseColorSecondVariant: "#7A2A22",
                    errorColor: "#7A2A22",
                    successColor: "#1C1B19",
                    outlinePrimaryColor: "#1C1B19",
                    outlineSecondaryColor: "#D6CFC3",
                    buttonTextColor: "#F8F6F1",
                    borderRadiusSmall: "0px",
                    borderRadiusMedium: "0px",
                    borderRadiusLarge: "0px",
                    borderRadiusFull: "0px",
                    formPadding: "16px",
                    inputVerticalPadding: "12px",
                    inputHorizontalPadding: "12px",
                    inputFocusedBorderWidth: "1px",
                    inputBorderWidth: "1px",
                  },
                },
              },
            },
            callbacks: {
              onReady: () => {
                if (!cancelled) setReady(true);
              },
              onSubmit: async (formData: {
                token?: string;
                payment_method_id?: string;
                installments?: number;
                issuer_id?: string | number;
              }) => {
                if (!formData?.token || !formData?.payment_method_id) {
                  onErrorRef.current?.(
                    "Não foi possível tokenizar o cartão. Confira os dados e tente novamente.",
                  );
                  return;
                }
                await onSubmitRef.current({
                  token: formData.token,
                  paymentMethodId: formData.payment_method_id,
                  installments: Number(formData.installments) || 1,
                  issuerId: formData.issuer_id
                    ? String(formData.issuer_id)
                    : undefined,
                });
              },
              onError: () => {
                onErrorRef.current?.(
                  "Erro no formulário de cartão do Mercado Pago. Recarregue ou pague com Pix.",
                );
              },
            },
          },
        );

        if (cancelled) {
          ctrl.unmount();
        } else {
          controller = ctrl;
        }
      })
      .catch((err) => {
        if (!cancelled) {
          onErrorRef.current?.(
            err instanceof Error
              ? err.message
              : "Não foi possível carregar o pagamento por cartão.",
          );
        }
      });

    return () => {
      cancelled = true;
      if (controller) {
        try {
          controller.unmount();
        } catch {
          // ignore unmount errors
        }
      }
    };
  }, [publicKey, roundedAmount, payerEmail, payerCpf]);

  return (
    <div style={{ width: "100%" }}>
      {!ready && (
        <div
          style={{
            padding: "16px 12px",
            fontSize: 12,
            color: "var(--stone)",
            textAlign: "center",
          }}
        >
          Carregando formulário seguro de cartão…
        </div>
      )}
      <div id="cardPaymentBrick_container" />
    </div>
  );
}
