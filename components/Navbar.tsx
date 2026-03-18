"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FaBars, FaTimes, FaFacebookF, FaInstagram, FaYoutube, FaLinkedinIn } from "react-icons/fa";
import { usePathname, useRouter } from "next/navigation";
import Image from "next/image";

type NavLink = {
  text: string;
  route: string;
  homeAnchorId?: string;
  external?: boolean;
};

const NavBar: React.FC = () => {
  const links: NavLink[] = [
    { text: "Home", route: "/" },
    { text: "Institucional", route: "/quem-somos" },
    { text: "Onde Estamos", route: "/onde-estamos" },
    { text: "Encartes", route: "/encartes" },
    { text: "Midias", route: "/midias" },
    { text: "Contato", route: "/contato" },
    {
      text: "Trabalhe Conosco",
      route:
        "https://trabalheconosco.cometasupermercados.com.br/fortesrh/externo/login?empresaId=14",
      external: true,
    },
  ];

  // Estado original
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isNavigating, setIsNavigating] = useState(false);
  const loaderTimeoutRef = useRef<number | null>(null);

  const pathname = usePathname();
  const router = useRouter();
  const headerRef = useRef<HTMLElement | null>(null);



  // 2. Comportamento de scroll ORIGINAL
  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          setIsScrolled(window.scrollY > 50);
          ticking = false;
        });
        ticking = true;
      }
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.body.style.overflow = isMenuOpen ? "hidden" : "auto";
    }
    return () => {
      if (typeof document !== "undefined") {
        document.body.style.overflow = "auto";
      }
    };
  }, [isMenuOpen]);

  // 3. Fecha menu quando muda rota (original)
  useEffect(() => {
    setIsMenuOpen(false);
    if (loaderTimeoutRef.current) {
      clearTimeout(loaderTimeoutRef.current);
      loaderTimeoutRef.current = null;
    }
    setIsNavigating(false);
  }, [pathname]);

  // 4. Fecha menu com ESC (original)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Clique no logo / voltar topo (igual ao original)
  const handleHomeClick = useCallback(() => {
    if (pathname === "/") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      router.push("/");
    }
  }, [pathname, router]);

  // Navegação dos links (igual ao original)
  const handleNavigation = useCallback(
    (link: NavLink) => {
      setIsMenuOpen(false);

      // Se já estamos na home e o link aponta pra uma seção dela
      if (pathname === "/" && link.homeAnchorId && !link.external) {
        const el = document.getElementById(link.homeAnchorId);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
          return;
        }
      }

      // Navegação interna normal
      if (!link.external) {
        if (loaderTimeoutRef.current) {
          clearTimeout(loaderTimeoutRef.current);
          loaderTimeoutRef.current = null;
        }
        loaderTimeoutRef.current = window.setTimeout(() => {
          setIsNavigating(true);
        }, 150);
        router.push(link.route);
      }
    },
    [pathname, router]
  );

  // Estado "ativo" do link (igual ao original)
  const isActive = (route: string) =>
    route === "/" ? pathname === "/" : pathname.startsWith(route);

  // Cor de fundo da navbar — EXATAMENTE como no original:
  // topo:    #f1f5f9
  // scroll:  #f8fafc
  const backgroundColor = isScrolled ? "#ffffff" : "#ffffff";

  return (
    <>
      <motion.header
        ref={headerRef}
        initial={{ y: 0 }}
        animate={{
          height: isScrolled ? 60 : 80,
          backgroundColor,
          opacity: isScrolled ? 0.97 : 1,
          boxShadow: isScrolled ? "0 2px 10px rgba(0,0,0,0.08)" : "none",
          paddingTop: isScrolled ? 8 : 20,
          paddingBottom: isScrolled ? 8 : 20,
        }}
        transition={{ duration: 0.35 }}
        className="fixed top-0 left-0 w-full z-50 flex flex-col items-center"
        role="navigation"
        aria-label="Navegação principal"
      >
        <div className="w-full max-w-[1440px] xl:max-w-[1536px] px-4 lg:px-5 xl:px-6 items-center gap-6 grid grid-cols-3 md:flex md:justify-between">
          {/* Botão mobile (mesmo ícone FaBars / FaTimes, MESMO layout) */}
          <motion.button
            type="button"
            className="md:hidden justify-self-start p-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
            animate={{ rotate: isMenuOpen ? 90 : 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setIsMenuOpen((v) => !v)}
            aria-label={isMenuOpen ? "Fechar menu" : "Abrir menu"}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-menu"
          >
            {isMenuOpen ? (
              <FaTimes className="text-blue-950 text-3xl" />
            ) : (
              <FaBars className="text-blue-950 text-3xl" />
            )}
          </motion.button>

          {/* Logo (mesmo src, mesmo tamanho, mesma animação, NÃO pega do CMS/banco) */}
          <motion.div
            className="cursor-pointer shrink-0 flex justify-center md:justify-start md:w-auto col-span-1 md:col-auto"
            animate={{ scale: 1, opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            onClick={handleHomeClick}
          >
            <Image
              src="/logo_navbar.png"
              alt="Cometa"
              width={150}
              height={40}
              priority
              className="object-contain mx-auto md:mx-0"
            />
          </motion.div>

          {/* Links Desktop (exatamente as mesmas classes tailwind e comportamento visual) */}
          <ul className="hidden md:flex items-center gap-5 lg:gap-6 xl:gap-8 2xl:gap-10 min-w-0">
            {links.map((link, i) => (
              <motion.li
                key={link.route + "-" + i}
                className="relative"
                animate={{ opacity: 1, y: isScrolled ? -2 : 0 }}
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.2, delay: 0.1 + i * 0.05 }}
              >
                {link.external ? (
                  <motion.a
                    href={link.route}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="whitespace-nowrap text-sm md:text-base lg:text-base xl:text-lg text-[#0C266E] hover:text-[#2D7BFF] transition-colors"
                    whileTap={{ scale: 0.98 }}
                  >
                    {link.text}
                  </motion.a>
                ) : (
                  <motion.button
                    onMouseEnter={() => router.prefetch(link.route)}
                    onFocus={() => router.prefetch(link.route)}
                    onClick={() => handleNavigation(link)}
                    className={[
                      "whitespace-nowrap text-sm md:text-base lg:text-base xl:text-lg transition-colors",
                      isActive(link.route)
                        ? "text-[#0C266E] font-semibold"
                        : "text-[#0C266E] hover:text-[#2D7BFF]",
                    ].join(" ")}
                    aria-current={isActive(link.route) ? "page" : undefined}
                    whileTap={{ scale: 0.98 }}
                  >
                    {link.text}
                  </motion.button>
                )}
                {isActive(link.route) && (
                  <motion.div
                    layoutId="nav-underline"
                    className="absolute left-0 right-0 -bottom-1 h-[2px] rounded-full bg-blue-600"
                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  />
                )}
              </motion.li>
            ))}
          </ul>

          {/* Ícones sociais */}
          <div className="hidden xl:flex items-center gap-4 ml-2">
            <a
              href="https://www.facebook.com/cometasupermercados/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              className="text-[#0C266E] hover:text-[#2D7BFF]"
            >
              <FaFacebookF className="h-5 w-5" />
            </a>
            <a
              href="https://www.instagram.com/cometasupermercados/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="text-[#0C266E] hover:text-[#2D7BFF]"
            >
              <FaInstagram className="h-5 w-5" />
            </a>
            <a
              href="https://www.linkedin.com/company/cometasupermercados/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="text-[#0C266E] hover:text-[#2D7BFF]"
            >
              <FaLinkedinIn className="h-5 w-5" />
            </a>
            <a
              href="https://www.youtube.com/channel/UCx52qqhAsF_dHRK5CkaTtJg"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="YouTube"
              className="text-[#0C266E] hover:text-[#2D7BFF]"
            >
              <FaYoutube className="h-5 w-5" />
            </a>
          </div>
        </div>
      </motion.header>
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setIsMenuOpen(false)}
            className="fixed inset-0 z-40 bg-white/70 backdrop-blur-sm"
          />
        )}
      </AnimatePresence>

      {/* Menu Mobile fora do header, fixado abaixo do topo */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.ul
            id="mobile-menu"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
            className="md:hidden fixed left-0 right-0 z-50 mx-auto w-full max-w-7xl px-4 py-2 flex flex-col gap-1 bg-white rounded-xl shadow-md border border-slate-200"
            style={{ top: isScrolled ? 60 : 80 }}
          >
            {links.map((link, i) => (
              <motion.li
                key={link.route + "-" + i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.2, delay: i * 0.04 }}
              >
                {link.external ? (
                  <a
                    href={link.route}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block w-full py-2 px-2 text-center whitespace-nowrap text-sm sm:text-base text-blue-950 hover:text-blue-500"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {link.text}
                  </a>
                ) : (
                  <button
                    onClick={() => handleNavigation(link)}
                    className={[
                      "block w-full py-2 px-2 text-center whitespace-nowrap text-sm sm:text-base",
                      isActive(link.route)
                        ? "text-blue-700 font-semibold"
                        : "text-blue-950 hover:text-blue-500",
                    ].join(" ")}
                    aria-current={isActive(link.route) ? "page" : undefined}
                  >
                    {link.text}
                  </button>
                )}
              </motion.li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
      {isNavigating && (
        <div className="fixed inset-0 z-[9999] bg-white/85 backdrop-blur-sm grid place-items-center">
          <Image src="/logo_navbar.png" alt="Carregando" width={120} height={32} className="opacity-90 animate-pulse" />
        </div>
      )}
    </>
  );
};

export default NavBar;
