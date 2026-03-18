import { Metadata } from "next";

export const metadata: Metadata = {
    title: "Encartes e Ofertas | Cometa Supermercados",
    description: "Confira nossos encartes atualizados com as melhores ofertas e promoções válidas nas lojas Cometa Supermercados.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
    return children;
}
