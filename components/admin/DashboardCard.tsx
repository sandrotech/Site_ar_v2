export default function DashboardCard({
    title,
    value,
    accent = "#2D7BFF",
}: {
    title: string;
    value: string;
    accent?: string;
}) {
    return (
        <div className="bg-white rounded-xl p-5 border border-slate-100 shadow-sm hover:shadow-md transition">
            <h3 className="text-sm font-medium text-[#5C6882]">{title}</h3>
            <p
                className="text-2xl font-bold mt-2"
                style={{ color: accent }}
            >
                {value}
            </p>
        </div>
    );
}
