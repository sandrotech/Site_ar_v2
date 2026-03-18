import { Metadata } from "next";

export const metadata: Metadata = {
    title: "Transparência Salarial | Cometa Supermercados",
    description: "Acesse nosso Relatório de Transparência e Igualdade Salarial do Cometa Supermercados e conheça nosso compromisso de igualdade.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
    return children;
}
