import fs from "fs";
import path from "path";




async function seedNavbar() {
    const filePath = path.join(process.cwd(), "data/navbar.json");
    const raw = fs.readFileSync(filePath, "utf8");
    const json = JSON.parse(raw);

    const items = Array.isArray(json) ? json : json.items || [];

    const normalized = items.map((item: any) => ({
        text: String(item.text ?? ""),
        route: String(item.route ?? "/"),
        icon: item.icon ?? undefined,
        external: Boolean(item.external ?? false),
    }));

    fs.writeFileSync(filePath, JSON.stringify(normalized, null, 2), "utf8");
    console.log("navbar.json normalizado e salvo com sucesso");
}

seedNavbar();
