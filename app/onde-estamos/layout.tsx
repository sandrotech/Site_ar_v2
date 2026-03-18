import { Metadata } from "next";

export const metadata: Metadata = {
    title: "Onde Estamos | Cometa Supermercados",
    description: "Encontre o Cometa Supermercados mais próximo de você. Conheça os endereços, telefones e horários de funcionamento de todas as nossas lojas.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
    return children;
}
