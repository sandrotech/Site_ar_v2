// scripts/seed-footer.ts
import fs from "fs";
import path from "path";


type FooterData = {
    branding?: {
        logoUrl: string;
        logoAlt: string;
        width?: number | string;
        height?: number | string;
    };
    sections?: {
        title: string;
        links: { label: string; url: string }[];
    }[];
    paymentInfo?: string;
    contact?: { phone?: string; email?: string };
    social?: Record<string, string>;
    copyright?: string;
};

function normalizeFooterPayload(body: any): FooterData {
    if (!body || typeof body !== "object") {
        throw new Error("Payload inválido");
    }

    const branding =
        body.branding && typeof body.branding === "object"
            ? {
                logoUrl: String(body.branding.logoUrl ?? ""),
                logoAlt: String(body.branding.logoAlt ?? ""),
                width: body.branding.width,
                height: body.branding.height,
            }
            : undefined;

    const sections = Array.isArray(body.sections)
        ? body.sections.map((section: any) => ({
            title: String(section.title ?? ""),
            links: Array.isArray(section.links)
                ? section.links.map((link: any) => ({
                    label: String(link.label ?? ""),
                    url: String(link.url ?? "#"),
                }))
                : [],
        }))
        : [];

    const social: Record<string, string> = {};
    if (body.social && typeof body.social === "object") {
        for (const [key, value] of Object.entries(body.social)) {
            if (typeof value === "string" && value) {
                social[key] = value;
            }
        }
    }

    const contact =
        body.contact && typeof body.contact === "object"
            ? {
                phone:
                    typeof body.contact.phone === "string"
                        ? body.contact.phone
                        : body.contact.phone != null
                            ? String(body.contact.phone)
                            : undefined,
                email:
                    typeof body.contact.email === "string"
                        ? body.contact.email
                        : body.contact.email != null
                            ? String(body.contact.email)
                            : undefined,
            }
            : undefined;

    const data: FooterData = {
        branding,
        sections,
        paymentInfo:
            typeof body.paymentInfo === "string"
                ? body.paymentInfo
                : body.paymentInfo != null
                    ? String(body.paymentInfo)
                    : undefined,
        contact,
        social: Object.keys(social).length > 0 ? social : undefined,
        copyright:
            typeof body.copyright === "string"
                ? body.copyright
                : body.copyright != null
                    ? String(body.copyright)
                    : undefined,
    };

    return data;
}

async function seedFooter() {
    const filePath = path.join(process.cwd(), "data/footer.json");
    const raw = fs.readFileSync(filePath, "utf8");
    const json = JSON.parse(raw);

    const data = normalizeFooterPayload(json);

    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf8");
    console.log("footer.json normalizado e salvo com sucesso");
}

await seedFooter();
