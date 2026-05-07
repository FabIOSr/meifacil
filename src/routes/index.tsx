import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { 
  MessageSquare, 
  ShieldCheck, 
  BarChart3, 
  ArrowRight, 
  CheckCircle2, 
  Sparkles,
  Smartphone
} from "lucide-react";

export const Route = createFileRoute("/")({
  component: LandingPage,
  head: () => ({
    meta: [
      { title: "MEI Fácil | Controle Financeiro pelo WhatsApp" },
      {
        name: "description",
        content:
          "O controle financeiro do seu MEI agora é pelo WhatsApp. Simples, rápido e inteligente.",
      },
    ],
  }),
});

function LandingPage() {
  const [showFreePlan, setShowFreePlan] = useState(false);

  return (
    <div className="min-h-screen bg-[#FDFCF6] text-[#1A1A1A] font-dm-sans overflow-x-hidden">
      {/* 1. Navbar */}
      <nav className="fixed top-0 left-0 right-0 bg-[#FDFCF6]/80 backdrop-blur-md z-50 border-b border-gray-100">
        <div className="max-w-[420px] mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-brand-green rounded-lg flex items-center justify-center text-white font-serif font-bold text-lg">M</div>
            <span className="font-serif font-bold text-lg text-brand-green">MEI Fácil</span>
          </div>
          <Link 
            to="/login"
            className="text-xs font-bold text-gray-500 hover:text-brand-green transition-colors uppercase tracking-widest"
          >
            Entrar
          </Link>
        </div>
      </nav>

      {/* 2. Hero Section */}
      <section className="pt-32 pb-16 px-6 max-w-[420px] mx-auto text-center space-y-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-brand-green/10 rounded-full border border-brand-green/20 animate-in fade-in slide-in-from-top-4 duration-700">
          <Sparkles className="w-3 h-3 text-brand-green" />
          <span className="text-[10px] font-bold text-brand-green uppercase tracking-widest">O controle que você precisava</span>
        </div>
        
        <h1 className="text-4xl font-serif font-bold leading-tight text-gray-900 animate-in fade-in slide-in-from-top-6 duration-1000">
          Gerencie seu MEI direto pelo <span className="text-brand-green">WhatsApp</span>
        </h1>
        
        <p className="text-gray-500 text-sm leading-relaxed max-w-[320px] mx-auto animate-in fade-in slide-in-from-top-8 duration-1000 delay-200">
          Chega de planilhas chatas. Registre vendas e gastos mandando uma mensagem. Nossa IA faz o resto.
        </p>

        <div className="pt-4 flex flex-col gap-4 animate-in fade-in slide-in-from-bottom-6 duration-1000 delay-500">
          <Link 
            to="/login"
            className="bg-brand-green text-white py-4 rounded-2xl font-bold shadow-lg shadow-green-100 active:scale-95 transition-all flex items-center justify-center gap-2"
          >
            Começar Agora (Grátis)
            <ArrowRight className="w-4 h-4" />
          </Link>
          <p className="text-[10px] text-gray-400 font-medium italic">Sem necessidade de cartão de crédito</p>
        </div>

        {/* Hero Image Mockup - WhatsApp Style */}
        <div className="pt-12 relative animate-in fade-in zoom-in-95 duration-1000 delay-700">
          {/* Phone Frame */}
          <div className="relative mx-auto w-[260px] h-[520px] bg-gray-900 rounded-[40px] border-[6px] border-gray-800 shadow-2xl overflow-hidden ring-1 ring-white/10">
            {/* Notch */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-gray-800 rounded-b-2xl z-20 flex items-center justify-center">
              <div className="w-10 h-1 bg-gray-900/50 rounded-full" />
            </div>

            {/* Content Screen */}
            <div className="absolute inset-0 bg-[#E5DDD5] pt-10 flex flex-col">
              {/* WA Header */}
              <div className="bg-[#075E54] p-3 flex items-center gap-2">
                <div className="w-8 h-8 bg-gray-200 rounded-full shrink-0 flex items-center justify-center text-xs font-bold text-gray-500">M</div>
                <div className="text-left">
                  <p className="text-white text-[11px] font-bold">MEI Fácil Assistente</p>
                  <p className="text-green-200 text-[8px]">online</p>
                </div>
              </div>

              {/* Chat area */}
              <div className="flex-1 p-3 space-y-3">
                <div className="flex justify-end">
                   <div className="bg-[#DCF8C6] p-2.5 rounded-lg rounded-tr-none text-[10px] text-gray-800 max-w-[85%] text-left shadow-sm relative">
                      Recebi R$ 150 do corte de cabelo do Sr. João agora pouco
                      <span className="block text-right text-[7px] text-gray-400 mt-1">14:32</span>
                   </div>
                </div>

                <div className="flex justify-start">
                   <div className="bg-white p-2.5 rounded-lg rounded-tl-none text-[10px] text-gray-800 max-w-[85%] text-left shadow-sm">
                      <p className="font-bold text-brand-green mb-1">Anotado! ✅</p>
                      <p>Registrei uma entrada de <b>R$ 150,00</b> em <b>Serviços</b>.</p>
                      <p className="mt-1">Seu faturamento de hoje: <b>R$ 420,00</b>.</p>
                      <span className="block text-right text-[7px] text-gray-400 mt-1">14:32</span>
                   </div>
                </div>

                <div className="flex justify-end">
                   <div className="bg-[#DCF8C6] p-2.5 rounded-lg rounded-tr-none text-[10px] text-gray-800 max-w-[85%] text-left shadow-sm">
                      Gastei 45 com produtos de limpeza
                      <span className="block text-right text-[7px] text-gray-400 mt-1">14:35</span>
                   </div>
                </div>

                <div className="flex justify-start">
                   <div className="bg-white p-2.5 rounded-lg rounded-tl-none text-[10px] text-gray-800 max-w-[85%] text-left shadow-sm">
                      <p className="font-bold text-red-500 mb-1">Despesa Registrada! 💸</p>
                      <p>Valor: <b>R$ 45,00</b></p>
                      <p>Categoria: <b>Manutenção/Limpeza</b></p>
                      <span className="block text-right text-[7px] text-gray-400 mt-1">14:35</span>
                   </div>
                </div>
              </div>

              {/* WA Footer */}
              <div className="p-2 bg-[#F0F0F0] flex items-center gap-2">
                <div className="flex-1 bg-white h-8 rounded-full border border-gray-200 px-3 flex items-center text-gray-300 text-[10px]">
                  Mensagem
                </div>
                <div className="w-8 h-8 bg-[#075E54] rounded-full flex items-center justify-center text-white">
                  <Smartphone className="w-4 h-4" />
                </div>
              </div>
            </div>
          </div>
          
          {/* Decorative blur */}
          <div className="absolute -z-10 top-20 left-1/2 -translate-x-1/2 w-64 h-64 bg-brand-green/10 blur-[80px] rounded-full" />
        </div>
      </section>

      {/* 3. Social Proof */}
      <section className="py-12 bg-white border-y border-gray-100">
        <div className="max-w-[420px] mx-auto px-6 text-center space-y-6">
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Aprovado por microempreendedores</p>
          <div className="flex justify-center items-center gap-8 grayscale opacity-40 contrast-125">
             <div className="flex items-center gap-1 font-serif font-bold text-sm">💅 Salão</div>
             <div className="flex items-center gap-1 font-serif font-bold text-sm">🍰 Doces</div>
             <div className="flex items-center gap-1 font-serif font-bold text-sm">🛠️ Reparos</div>
          </div>
        </div>
      </section>

      {/* 4. Features */}
      <section className="py-20 px-6 max-w-[420px] mx-auto space-y-16">
        <div className="space-y-4 text-center">
          <h2 className="text-3xl font-serif font-bold text-gray-900 leading-tight">Sua gestão no piloto automático</h2>
          <p className="text-gray-500 text-sm">Tudo o que você precisa para controlar seu faturamento e não estourar o limite MEI.</p>
        </div>

        <div className="space-y-12">
          {[
            {
              icon: <MessageSquare className="w-6 h-6" />,
              title: "Lançamento via WhatsApp",
              desc: "Mande texto ou áudio. Nossa IA entende o valor e a categoria automaticamente."
            },
            {
              icon: <BarChart3 className="w-6 h-6" />,
              title: "Dashboard Inteligente",
              desc: "Gráficos de lucro, faturamento e peso de despesas atualizados em tempo real."
            },
            {
              icon: <ShieldCheck className="w-6 h-6" />,
              title: "Controle de Limite MEI",
              desc: "Avisamos você quando estiver chegando perto do limite anual de R$ 81 mil."
            },
            {
              icon: <Smartphone className="w-6 h-6" />,
              title: "Relatórios em PDF",
              desc: "Gere o relatório mensal para sua declaração anual com apenas um toque."
            }
          ].map((feat, i) => (
            <div key={i} className="flex gap-5">
              <div className="w-12 h-12 bg-green-50 rounded-2xl flex items-center justify-center text-brand-green shrink-0 shadow-sm border border-green-100/50">
                {feat.icon}
              </div>
              <div className="space-y-1">
                <h3 className="font-bold text-gray-900">{feat.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{feat.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. How it Works */}
      <section className="py-20 bg-brand-green text-white">
        <div className="max-w-[420px] mx-auto px-6 space-y-12">
          <div className="text-center space-y-4">
            <h2 className="text-3xl font-serif font-bold leading-tight">Como funciona?</h2>
            <p className="text-green-50/70 text-sm">É mais simples que mandar um oi.</p>
          </div>

          <div className="space-y-10">
            {[
              { step: "01", title: "Crie sua conta", desc: "Entre com seu WhatsApp ou Google em menos de 1 minuto." },
              { step: "02", title: "Conecte o assistente", desc: "Adicione nosso número oficial e dê o seu primeiro oi." },
              { step: "03", title: "Mande seus ganhos", desc: "Basta falar: 'Vendi 50 reais agora'. A mágica acontece." },
              { step: "04", title: "Acompanhe tudo", desc: "Acesse seu painel e veja seu lucro crescendo dia após dia." }
            ].map((step, i) => (
              <div key={i} className="flex gap-6 relative">
                {i !== 3 && <div className="absolute left-[19px] top-12 bottom-[-40px] w-px bg-white/20" />}
                <div className="w-10 h-10 rounded-full bg-white/10 border border-white/20 flex items-center justify-center font-bold text-sm shrink-0">
                  {step.step}
                </div>
                <div className="space-y-1 pt-1">
                  <h3 className="font-bold text-lg">{step.title}</h3>
                  <p className="text-green-50/70 text-sm leading-relaxed">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Pricing (Simplified) */}
      <section className="py-24 px-6 max-w-[420px] mx-auto space-y-10 text-center">
        <div className="space-y-4">
          <h2 className="text-3xl font-serif font-bold text-gray-900 leading-tight">Preço justo para quem produz</h2>
          <p className="text-gray-500 text-sm leading-relaxed px-4">Comece de graça e cresça com a gente. Simples assim.</p>
        </div>

        <div className="bg-white rounded-[32px] p-8 shadow-xl border border-gray-100 relative overflow-hidden text-left">
           <div className="absolute top-0 right-0 p-4">
             <div className="bg-brand-green text-white text-[8px] font-bold uppercase tracking-widest px-3 py-1 rounded-full shadow-sm">Popular</div>
           </div>
           <h3 className="font-serif font-bold text-2xl text-gray-900">Plano Pro</h3>
           <div className="mt-4 flex items-baseline gap-1">
              <span className="text-4xl font-serif font-bold text-gray-900">R$ 19</span>
              <span className="text-gray-400 font-medium text-sm">/mês</span>
           </div>
           <p className="text-xs text-gray-400 mt-2">Cancele quando quiser.</p>

           <div className="mt-8 space-y-4">
              {[
                "Lançamentos ilimitados",
                "Relatórios Mensais em PDF",
                "Filtros de data personalizados",
                "Análise detalhada de despesas",
                "Suporte prioritário"
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3">
                  <CheckCircle2 className="w-4 h-4 text-brand-green" />
                  <span className="text-xs font-medium text-gray-600">{item}</span>
                </div>
              ))}
           </div>

           <Link 
            to="/login"
            className="mt-8 w-full bg-gray-900 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 active:scale-95 transition-all shadow-lg shadow-gray-200"
          >
            Assinar Pro
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="space-y-4">
          <button 
            onClick={() => setShowFreePlan(!showFreePlan)}
            className="text-xs font-bold text-gray-400 hover:text-brand-green transition-colors uppercase tracking-widest underline underline-offset-8 decoration-gray-100 flex items-center justify-center gap-2 mx-auto"
          >
            {showFreePlan ? "Ocultar detalhes" : "Ver plano gratuito"}
          </button>

          {showFreePlan && (
            <div className="animate-in fade-in slide-in-from-top-2 duration-300 bg-gray-50 border border-gray-100 rounded-2xl p-6 text-left space-y-4">
              <h4 className="font-bold text-sm text-gray-900">Plano Gratuito</h4>
              <p className="text-[11px] text-gray-500">Ideal para quem está começando agora.</p>
              <div className="space-y-3">
                {[
                  "Até 30 lançamentos por mês",
                  "Dashboard básico",
                  "Controle de faturamento anual",
                  "Suporte via e-mail"
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <CheckCircle2 className="w-3 h-3 text-gray-400" />
                    <span className="text-[11px] text-gray-600 font-medium">{item}</span>
                  </div>
                ))}
              </div>
              <Link 
                to="/login"
                className="block text-center text-xs font-bold text-brand-green bg-white border border-brand-green/20 py-3 rounded-xl hover:bg-brand-green/5 transition-colors"
              >
                Começar Grátis
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* 7. CTA Final */}
      <section className="py-20 px-6 max-w-[420px] mx-auto text-center bg-green-50 rounded-[48px] mb-10 mx-6">
        <div className="space-y-6">
           <h2 className="text-3xl font-serif font-bold text-gray-900">Pronto para simplificar sua vida?</h2>
           <p className="text-gray-500 text-sm leading-relaxed px-4">Junte-se a centenas de MEIs que já controlam suas finanças pelo WhatsApp.</p>
           <Link 
            to="/login"
            className="inline-flex bg-brand-green text-white px-10 py-4 rounded-2xl font-bold shadow-lg shadow-green-100 active:scale-95 transition-all gap-2"
          >
            Começar Grátis
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* 8. Footer */}
      <footer className="py-12 px-6 max-w-[420px] mx-auto text-center space-y-8">
        <div className="flex items-center justify-center gap-2">
          <div className="w-6 h-6 bg-brand-green rounded flex items-center justify-center text-white font-serif font-bold text-sm">M</div>
          <span className="font-serif font-bold text-sm text-brand-green">MEI Fácil</span>
        </div>
        
        <div className="flex flex-wrap justify-center gap-x-6 gap-y-3">
          <Link to="/termos" className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Termos</Link>
          <Link to="/privacidade" className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Privacidade</Link>
          <Link to="/suporte" className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Suporte</Link>
        </div>

        <p className="text-[10px] text-gray-300 font-bold uppercase tracking-[0.2em]">
          © 2024 MEI Fácil Digital.
        </p>
      </footer>
    </div>
  );
}
