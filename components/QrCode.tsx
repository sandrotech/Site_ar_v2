import Image from "next/image";

export default function QrCode() {
  return (
    <div className="flex items-center justify-center w-full">
      <div className="flex flex-col items-center space-y-4 w-full">
        <Image
          src="/logo_clube.svg"
          alt="QR Code"
          width={320}
          height={320}
          sizes="(max-width: 640px) 15rem, (max-width: 1024px) 18rem, 20rem"
          className="h-auto max-w-[15rem] sm:max-w-[18rem] lg:max-w-[20rem] w-full self-center"
          unoptimized
        />
        <p className="text-[#5C6882] text-sm sm:text-base font-semibold text-center opacity-90 mb-4">
          Baixe Nosso App
        </p>
        <div className="flex items-center justify-center gap-4 w-full">
          <a
            href="https://play.google.com/store/apps/details?id=inovatech.mercafacil.clube.tem.mais.pra.voce&hl=pt_BR"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Abrir na Google Play"
            className="transform transition-transform hover:scale-105"
          >
            <Image
              src="/playstore.png"
              alt="Google Play"
              width={160}
              height={50}
              className="h-auto w-auto max-w-[10rem] sm:max-w-[11rem]"
              unoptimized
            />
          </a>
          <a
            href="https://apps.apple.com/us/app/clube-tem-mais-pra-voce/id6751152914"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Abrir na App Store"
            className="transform transition-transform hover:scale-105"
          >
            <Image
              src="/appstore.png"
              alt="App Store"
              width={160}
              height={50}
              className="h-auto w-auto max-w-[10rem] sm:max-w-[11rem]"
              unoptimized
            />
          </a>
        </div>
      </div>
    </div>
  );
}
