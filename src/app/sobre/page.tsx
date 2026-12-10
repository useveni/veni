import type { Metadata } from "next";
import Link from "next/link";
import { ReadingLayout } from "@/components/content/ReadingLayout";

export const metadata: Metadata = {
  title: "Sobre a Veni",
  description:
    "Por que a Veni existe, o significado do nome em latim e como produzimos cada peça sob demanda no Brasil.",
};

export default function SobrePage() {
  return (
    <ReadingLayout
      eyebrow="Sobre a marca"
      title="Para quem prefere que a peça fale baixo."
    >
      <p>
        Veni quer dizer “vem”, em latim. É o convite de Jesus aos primeiros
        discípulos — “vinde e vede” (Jo 1, 39) — e a primeira palavra da oração
        ao Espírito Santo, <em>Veni, Sancte Spiritus</em>.
      </p>
      <p>
        A marca nasceu de um incômodo simples: quase tudo o que existe de moda
        cristã no Brasil grita demais ou tem acabamento de brinde. Faltava roupa
        de uso real — algodão pesado, corte bem pensado, desenho contido — que
        carregasse a tradição católica sem caricatura e sem pressa.
      </p>

      <h2>Sem estoque parado</h2>
      <p>
        Cada camiseta e cada quadro da Veni é produzido depois do seu pedido, em
        parceria com oficina nacional, no prazo de 3 a 5 dias úteis. Produzir
        sob demanda evita desperdício, permite cuidar de cada tiragem com calma
        e mantém as peças acessíveis sem sacrificar o tecido.
      </p>

      <h2>O que vem pela frente</h2>
      <p>
        Nossas coleções acompanham o calendário litúrgico e a história da
        Igreja, começando pelo Advento. Poucas peças por vez, todas pensadas
        para durar anos no guarda-roupa e na parede.
      </p>

      <div style={{ paddingTop: 12 }}>
        <Link href="/colecao/advento" className="vn-btn">
          Ver a coleção
        </Link>
      </div>
    </ReadingLayout>
  );
}
