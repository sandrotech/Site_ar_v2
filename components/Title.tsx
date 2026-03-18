export function Title({ text }: { text: string }) {
  return (
    <h1 className="relative right-72 text-black text-3xl font-extrabold font-serif italic">
      {text}
    </h1>
  );
}
