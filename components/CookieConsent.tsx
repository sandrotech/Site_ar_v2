"use client";
import { useEffect, useMemo, useState } from "react";
import { ChevronDown, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

type ConsentState = {
  necessary: boolean;
  functional: boolean;
  analytics: boolean;
  performance: boolean;
  advertising: boolean;
};

type ConsentData = {
  version: number;
  timestamp: number;
  consent: ConsentState;
};

const STORAGE_KEY = "cookie-consent";

import Image from "next/image";

const CookieIcon = ({ className }: { className?: string }) => (
  <div className={`relative ${className || "w-8 h-8 drop-shadow-md"}`}>
    <Image
      src="/cookie.webp"
      alt="Cookie"
      fill
      className="object-contain"
    />
  </div>
);

export default function CookieConsent() {
  const defaultConsent = useMemo<ConsentState>(
    () => ({
      necessary: true,
      functional: false,
      analytics: false,
      performance: false,
      advertising: false,
    }),
    []
  );

  const [consent, setConsent] = useState<ConsentState>(defaultConsent);
  const [openModal, setOpenModal] = useState(false);
  const [sectionsOpen, setSectionsOpen] = useState<Record<string, boolean>>({
    necessario: true,
    funcional: false,
    analiticos: false,
    desempenho: false,
    anuncio: false,
  });

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        setConsent(defaultConsent);
        // Delay opening modal slightly for visual effect on first load
        setTimeout(() => setOpenModal(true), 1000);
        return;
      }
      if (raw === "accepted") {
        setConsent({
          necessary: true,
          functional: true,
          analytics: true,
          performance: true,
          advertising: true,
        });
        setOpenModal(false);
        return;
      }
      const parsed: ConsentData | null = JSON.parse(raw);
      const c = parsed?.consent || defaultConsent;
      setConsent({
        necessary: true,
        functional: !!c.functional,
        analytics: !!c.analytics,
        performance: !!c.performance,
        advertising: !!c.advertising,
      });
      setOpenModal(false);
    } catch {
      setConsent(defaultConsent);
      setOpenModal(true);
    }
  }, [defaultConsent]);

  const save = (c: ConsentState) => {
    try {
      const data: ConsentData = {
        version: 1,
        timestamp: Date.now(),
        consent: { ...c, necessary: true },
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch { }
  };

  const setAll = (value: boolean) => {
    const c = {
      necessary: true,
      functional: value,
      analytics: value,
      performance: value,
      advertising: value,
    };
    setConsent(c);
    save(c);
    setOpenModal(false);
  };

  const handleSave = () => {
    save(consent);
    setOpenModal(false);
  };

  const toggleSection = (key: string) => {
    setSectionsOpen((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const Switch = ({
    checked,
    onChange,
    disabled,
    label,
  }: {
    checked: boolean;
    onChange: () => void;
    disabled?: boolean;
    label?: string;
  }) => {
    const base =
      "relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-[#0E3A88]/40";
    const bg = checked ? "bg-[#0E3A88]" : "bg-slate-300";
    const knob =
      "pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition";
    const translate = checked ? "translate-x-5" : "translate-x-1";
    return (
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        disabled={!!disabled}
        onClick={() => {
          if (!disabled) onChange();
        }}
        className={`${base} ${bg} ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
      >
        <span className={`${knob} ${translate}`} />
      </button>
    );
  };

  return (
    <>
      <motion.button
        type="button"
        aria-label="Preferências de consentimento"
        className="fixed bottom-6 left-6 z-50 focus:outline-none group"
        onClick={() => setOpenModal(true)}
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        whileHover={{ scale: 1.1, rotate: 10 }}
        whileTap={{ scale: 0.9 }}
        transition={{ type: "spring", stiffness: 260, damping: 20 }}
      >
        <CookieIcon className="w-12 h-12 md:w-14 md:h-14 drop-shadow-2xl hover:scale-110 transition-transform duration-300" />

        <span className="absolute top-0 right-0 flex h-4 w-4 pointer-events-none translate-x-0.5 -translate-y-0.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-4 w-4 bg-red-500 text-[8px] text-white items-center justify-center font-bold ring-2 ring-white shadow-lg">!</span>
        </span>
      </motion.button>

      <AnimatePresence>
        {openModal && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setOpenModal(false)}
              aria-hidden="true"
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              transition={{ type: "spring", duration: 0.5, bounce: 0.3 }}
              className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl md:max-w-3xl relative z-10 overflow-hidden"
            >
              <div className="flex items-center justify-between p-6 border-b border-[#F1C50A]/20 bg-[#FEF9E7]/50">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">🍪</span>
                  <h2 className="text-xl font-bold text-slate-800">
                    Preferências de Cookies
                  </h2>
                </div>
                <button
                  aria-label="Fechar"
                  className="p-2 rounded-full hover:bg-slate-200 transition-colors"
                  onClick={() => setOpenModal(false)}
                >
                  <X className="w-5 h-5 text-slate-700" />
                </button>
              </div>

              <div className="p-6 space-y-4 max-h-[60vh] overflow-y-auto custom-scrollbar">
                <p className="text-slate-600 leading-relaxed">
                  Utilizamos cookies para deixar sua experiência &quot;deliciosa&quot;!
                  Aqui você decide quais ingredientes (dados) podemos usar.
                </p>

                <div className="space-y-3">
                  <div className="border border-slate-100 rounded-2xl overflow-hidden bg-slate-50/50">
                    <button
                      type="button"
                      className="w-full flex items-center justify-between p-4 hover:bg-slate-100/50 transition-colors text-left"
                      onClick={() => toggleSection("necessario")}
                    >
                      <span className="font-semibold text-slate-800">Necessário</span>
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-medium text-[#0E3A88] bg-[#0E3A88]/10 px-2 py-1 rounded-full">Obrigatório</span>
                        <ChevronDown
                          className={`w-4 h-4 text-slate-400 transition-transform duration-300 ${sectionsOpen.necessario ? "rotate-180" : ""}`}
                        />
                      </div>
                    </button>
                    <AnimatePresence>
                      {sectionsOpen.necessario && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <div className="px-4 pb-4 pt-1 text-sm text-slate-600 border-t border-slate-100">
                            Essenciais para o site não &quot;queimar no forno&quot;. Funções básicas dependem deles.
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Functional */}
                  <div className="border border-slate-100 rounded-2xl overflow-hidden bg-white">
                    <button
                      type="button"
                      className="w-full flex items-center justify-between p-4 hover:bg-slate-50 transition-colors text-left"
                      onClick={() => toggleSection("funcional")}
                    >
                      <span className="font-semibold text-slate-800">Funcional</span>
                      <div className="flex items-center gap-3">
                        <Switch
                          checked={consent.functional}
                          onChange={() => setConsent((c) => ({ ...c, functional: !c.functional }))}
                          label="Funcional"
                        />
                        <ChevronDown
                          className={`w-4 h-4 text-slate-400 transition-transform duration-300 ${sectionsOpen.funcional ? "rotate-180" : ""}`}
                        />
                      </div>
                    </button>
                    <AnimatePresence>
                      {sectionsOpen.funcional && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <div className="px-4 pb-4 pt-1 text-sm text-slate-600 border-t border-slate-100">
                            Permitem funcionalidades extras, como compartilhar aquele produto incrível nas redes sociais.
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Analytics */}
                  <div className="border border-slate-100 rounded-2xl overflow-hidden bg-white">
                    <button
                      type="button"
                      className="w-full flex items-center justify-between p-4 hover:bg-slate-50 transition-colors text-left"
                      onClick={() => toggleSection("analiticos")}
                    >
                      <span className="font-semibold text-slate-800">Analíticos</span>
                      <div className="flex items-center gap-3">
                        <Switch
                          checked={consent.analytics}
                          onChange={() => setConsent((c) => ({ ...c, analytics: !c.analytics }))}
                          label="Analíticos"
                        />
                        <ChevronDown
                          className={`w-4 h-4 text-slate-400 transition-transform duration-300 ${sectionsOpen.analiticos ? "rotate-180" : ""}`}
                        />
                      </div>
                    </button>
                    <AnimatePresence>
                      {sectionsOpen.analiticos && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <div className="px-4 pb-4 pt-1 text-sm text-slate-600 border-t border-slate-100">
                            Ajudam a entender como você usa o site, para que possamos melhorar a receita.
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Performance */}
                  <div className="border border-slate-100 rounded-2xl overflow-hidden bg-white">
                    <button
                      type="button"
                      className="w-full flex items-center justify-between p-4 hover:bg-slate-50 transition-colors text-left"
                      onClick={() => toggleSection("desempenho")}
                    >
                      <span className="font-semibold text-slate-800">Desempenho</span>
                      <div className="flex items-center gap-3">
                        <Switch
                          checked={consent.performance}
                          onChange={() => setConsent((c) => ({ ...c, performance: !c.performance }))}
                          label="Desempenho"
                        />
                        <ChevronDown
                          className={`w-4 h-4 text-slate-400 transition-transform duration-300 ${sectionsOpen.desempenho ? "rotate-180" : ""}`}
                        />
                      </div>
                    </button>
                    <AnimatePresence>
                      {sectionsOpen.desempenho && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <div className="px-4 pb-4 pt-1 text-sm text-slate-600 border-t border-slate-100">
                            Garantem que o site carregue rápido e funcione sem engasgos.
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Ads */}
                  <div className="border border-slate-100 rounded-2xl overflow-hidden bg-white">
                    <button
                      type="button"
                      className="w-full flex items-center justify-between p-4 hover:bg-slate-50 transition-colors text-left"
                      onClick={() => toggleSection("anuncio")}
                    >
                      <span className="font-semibold text-slate-800">Publicidade</span>
                      <div className="flex items-center gap-3">
                        <Switch
                          checked={consent.advertising}
                          onChange={() => setConsent((c) => ({ ...c, advertising: !c.advertising }))}
                          label="Publicidade"
                        />
                        <ChevronDown
                          className={`w-4 h-4 text-slate-400 transition-transform duration-300 ${sectionsOpen.anuncio ? "rotate-180" : ""}`}
                        />
                      </div>
                    </button>
                    <AnimatePresence>
                      {sectionsOpen.anuncio && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <div className="px-4 pb-4 pt-1 text-sm text-slate-600 border-t border-slate-100">
                            Ajudam a mostrar ofertas que realmente te interessam.
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </div>

              <div className="p-6 border-t border-slate-100 bg-slate-50 flex flex-col md:flex-row gap-3 md:justify-end">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-white hover:shadow-sm transition-all font-medium text-sm"
                  onClick={() => setAll(false)}
                >
                  Recusar Opcionais
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="px-4 py-2.5 rounded-xl border border-[#0E3A88] text-[#0E3A88] hover:bg-[#0E3A88]/5 transition-all font-medium text-sm"
                  onClick={handleSave}
                >
                  Salvar Preferências
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#0E3A88] to-[#0E3A88]/90 text-white shadow-lg hover:shadow-[#0E3A88]/30 transition-all font-medium text-sm"
                  onClick={() => setAll(true)}
                >
                  Aceitar Tudo 🍪
                </motion.button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
