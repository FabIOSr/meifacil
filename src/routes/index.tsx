import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Loader2, Mail, ArrowRight, ChevronLeft } from "lucide-react";
import { supabase } from "../lib/supabase";

export const Route = createFileRoute("/")({
  component: LandingPage,
  head: () => ({
    meta: [
      { title: "Entrar | MEI Fácil" },
      {
        name: "description",
        content:
          "Entre na sua conta MEI Fácil — controle financeiro pelo WhatsApp para microempreendedores.",
      },
    ],
  }),
});

function LandingPage() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#FDFCF6]">
        <Loader2 className="w-8 h-8 animate-spin text-brand-green" />
      </div>
    );
  }

  return (
    <>
      {user ? (
        <AuthenticatedHome user={user} />
      ) : (
        <LoginPage />
      )}
    </>
  );
}

function AuthenticatedHome({ user }: { user: any }) {
  const navigate = useNavigate();
  const [profile, setProfile] = useState<any>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();
      
      setProfile(data);
      setLoadingProfile(false);
    };

    fetchProfile();
  }, [user]);

  useEffect(() => {
    if (!loadingProfile) {
      if (!profile || !profile.onboarding_completo) {
        navigate({ to: '/onboarding' });
      } else {
        navigate({ to: '/dashboard' });
      }
    }
  }, [profile, loadingProfile, navigate]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[#FDFCF6] p-6 text-center">
      <div className="w-16 h-16 bg-brand-green rounded-2xl flex items-center justify-center text-white text-3xl font-serif font-bold mb-6">M</div>
      <h2 className="text-xl font-bold text-gray-900 mb-2">Sincronizando conta...</h2>
      <p className="text-sm text-gray-500 mb-8">Estamos preparando seu painel. Isso deve levar apenas um momento.</p>
      <Loader2 className="w-6 h-6 animate-spin text-brand-green" />
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
      <path
        fill="#FFC107"
        d="M43.6 20.5H42V20H24v8h11.3c-1.6 4.7-6.1 8-11.3 8-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34 6.5 29.3 4.5 24 4.5 13.2 4.5 4.5 13.2 4.5 24S13.2 43.5 24 43.5 43.5 34.8 43.5 24c0-1.2-.1-2.3-.4-3.5z"
      />
      <path
        fill="#FF3D00"
        d="M6.3 14.7l6.6 4.8C14.7 15.6 19 12.5 24 12.5c3.1 0 5.8 1.2 7.9 3l5.7-5.7C34 6.5 29.3 4.5 24 4.5 16.3 4.5 9.7 8.9 6.3 14.7z"
      />
      <path
        fill="#4CAF50"
        d="M24 43.5c5.2 0 9.9-2 13.4-5.2l-6.2-5.2c-2 1.4-4.5 2.3-7.2 2.3-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.6 39 16.2 43.5 24 43.5z"
      />
      <path
        fill="#1976D2"
        d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.2 4.2-4.1 5.6l6.2 5.2C41.1 36.5 43.5 30.7 43.5 24c0-1.2-.1-2.3-.4-3.5z"
      />
    </svg>
  );
}

function WhatsAppIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 32 32" aria-hidden="true">
      <path
        fill="currentColor"
        d="M16.04 3C8.88 3 3.06 8.82 3.06 15.98c0 2.29.6 4.53 1.73 6.5L3 29l6.7-1.76a12.9 12.9 0 0 0 6.34 1.62h.01c7.15 0 12.97-5.82 12.97-12.98C29.02 8.82 23.2 3 16.04 3Zm0 23.66h-.01c-1.9 0-3.76-.51-5.38-1.47l-.39-.23-3.97 1.04 1.06-3.87-.25-.4a10.73 10.73 0 0 1-1.64-5.75c0-5.83 4.75-10.58 10.59-10.58 2.82 0 5.48 1.1 7.48 3.1a10.52 10.52 0 0 1 3.1 7.48c0 5.83-4.75 10.58-10.59 10.58Zm5.8-7.92c-.32-.16-1.88-.93-2.17-1.03-.29-.11-.5-.16-.71.16-.21.32-.82 1.03-1 1.24-.18.21-.37.24-.69.08-.32-.16-1.34-.49-2.55-1.57-.94-.84-1.58-1.88-1.76-2.2-.18-.32-.02-.49.14-.65.14-.14.32-.37.48-.55.16-.18.21-.32.32-.53.11-.21.05-.4-.03-.55-.08-.16-.71-1.72-.98-2.35-.26-.62-.52-.53-.71-.54h-.61c-.21 0-.55.08-.84.4-.29.32-1.1 1.08-1.1 2.62s1.13 3.04 1.29 3.25c.16.21 2.22 3.39 5.38 4.75.75.32 1.34.52 1.8.66.76.24 1.45.21 2 .13.61-.09 1.88-.77 2.15-1.51.26-.74.26-1.38.18-1.51-.08-.13-.29-.21-.61-.37Z"
      />
    </svg>
  );
}

function maskBrazilPhone(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 11);
  if (digits.length <= 2) return digits ? `(${digits}` : "";
  if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const [authError, setAuthError] = useState("");
  const [authInfo, setAuthInfo] = useState("");
  const [isSendingWhatsApp, setIsSendingWhatsApp] = useState(false);
  const [whatsAppSent, setWhatsAppSent] = useState(false);
  const [otpToken, setOtpToken] = useState("");
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [showEmailLogin, setShowEmailLogin] = useState(false);
  const [showReset, setShowReset] = useState(false);
  const [isEmailLoading, setIsEmailLoading] = useState(false);
  const [emailMode, setEmailMode] = useState<"signin" | "signup">("signin");
  const [showOtpInput, setShowOtpInput] = useState(false);

  const handleWhatsAppSubmit = async () => {
    const digits = phone.replace(/\D/g, "");
    setPhoneError("");
    setAuthError("");
    setAuthInfo("");

    if (digits.length !== 11) {
      setPhoneError("Digite um número válido com DDD");
      return;
    }

    try {
      setIsSendingWhatsApp(true);
      const numero = phone.replace(/\D/g, "");
      const emailSintetico = `${numero}@whatsapp.meifacil.internal`;

      const { error } = await supabase.auth.signInWithOtp({
        email: emailSintetico,
        options: {
          shouldCreateUser: true,
          emailRedirectTo: window.location.origin + "/",
        },
      });

      if (error) throw error;
      setWhatsAppSent(true);
      setAuthInfo("Link enviado! Se o link não funcionar (localhost), você pode colar o código de 6 dígitos aqui:");
    } catch (error: any) {
      setPhoneError(error.message || "Não foi possível enviar o link");
    } finally {
      setIsSendingWhatsApp(false);
    }
  };

  const handleVerifyOtp = async () => {
    setAuthError("");
    setIsVerifyingOtp(true);
    try {
      const numero = phone.replace(/\D/g, "");
      const emailSintetico = `${numero}@whatsapp.meifacil.internal`;
      
      const { error } = await supabase.auth.verifyOtp({
        email: emailSintetico,
        token: otpToken,
        type: 'magiclink' // Or 'email' depending on Supabase version/config
      });

      if (error) {
        // Try 'email' type if 'magiclink' fails
        const { error: error2 } = await supabase.auth.verifyOtp({
          email: emailSintetico,
          token: otpToken,
          type: 'email'
        });
        if (error2) throw error2;
      }
    } catch (error: any) {
      setAuthError(error.message || "Código inválido");
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  const handleGoogleLogin = async () => {
    setAuthError("");
    try {
      await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin + "/"
        }
      });
    } catch (error: any) {
      setAuthError(error.message);
    }
  };

  const handleEmailLogin = async () => {
    setAuthError("");
    setAuthInfo("");
    if (!email.trim() || !password) {
      setAuthError(
        emailMode === "signup"
          ? "Informe email e senha para criar sua conta"
          : "Informe email e senha para entrar",
      );
      return;
    }

    try {
      setIsEmailLoading(true);
      
      if (emailMode === 'signup') {
        const { error } = await supabase.auth.signUp({
          email: email.trim(),
          password: password,
          options: {
            emailRedirectTo: window.location.origin + "/"
          }
        });
        if (error) throw error;
        setAuthInfo("Conta criada! Verifique seu e-mail e digite o código de 6 dígitos abaixo:");
        setShowOtpInput(true);
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password: password,
        });
        if (error) throw error;
      }
    } catch (error: any) {
      console.error("Auth error:", error);
      setAuthError(error.message || "Erro na autenticação.");
    } finally {
      setIsEmailLoading(false);
    }
  };

  const handleVerifyEmailOtp = async () => {
    setAuthError("");
    setIsVerifyingOtp(true);
    try {
      const { error } = await supabase.auth.verifyOtp({
        email: email.trim(),
        token: otpToken,
        type: emailMode === 'signup' ? 'signup' : 'magiclink'
      });
      if (error) throw error;
    } catch (error: any) {
      setAuthError(error.message || "Código inválido");
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthInfo("");
    if (!email.trim()) {
      setAuthError("Informe seu e-mail para recuperar a senha");
      return;
    }

    setIsEmailLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim());
      if (error) throw error;
      setAuthInfo("Enviamos as instruções de recuperação para seu e-mail.");
      setTimeout(() => setShowReset(false), 3000);
    } catch (error: any) {
      setAuthError(error.message || "Erro ao processar recuperação.");
    } finally {
      setIsEmailLoading(false);
    }
  };

  return (
    <main className="min-h-screen w-full bg-[#FDFCF6] flex flex-col items-center px-6 py-12 max-w-[420px] mx-auto">
      <div className="w-full flex flex-col items-center">
        {/* Logo */}
        <div className="flex flex-col items-center mb-10 pt-8 text-center">
          <div className="w-14 h-14 bg-brand-green rounded-2xl flex items-center justify-center text-white text-3xl font-serif font-bold mb-3 shadow-lg shadow-green-100">
            M
          </div>
          <h1 className="text-2xl font-serif font-bold text-brand-green">MEI Fácil</h1>
          <p className="text-gray-500 font-medium text-sm">Finanças simples pelo WhatsApp</p>
        </div>

        {/* Main Content */}
        <div className="w-full flex flex-col gap-8">
          {/* WhatsApp access */}
          <div className="flex flex-col gap-4">
            <div className="px-1">
              <h3 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Entre com seu WhatsApp</h3>
              <p className="text-xs text-gray-500">Acesso rápido via link direto</p>
            </div>

            <div className="space-y-3">
              <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center gap-2 pr-3 border-r border-gray-100">
                  <span className="text-sm">🇧🇷</span>
                  <span className="text-sm font-bold text-gray-400">+55</span>
                </div>
                <input 
                  type="tel" 
                  value={phone}
                  onChange={(e) => {
                    setPhone(maskBrazilPhone(e.target.value));
                    setPhoneError("");
                  }}
                  placeholder="(11) 99999-9999"
                  disabled={whatsAppSent || isSendingWhatsApp}
                  className="w-full pl-24 pr-4 py-4 rounded-[20px] border border-gray-100 bg-white focus:border-brand-green/30 focus:ring-4 focus:ring-brand-green/5 outline-none transition-all disabled:opacity-50 font-medium text-gray-700 shadow-sm"
                />
              </div>

              {phoneError && <p className="text-red-500 text-[10px] font-bold pl-2 uppercase">{phoneError}</p>}

              {!whatsAppSent ? (
                <button 
                  type="button"
                  onClick={handleWhatsAppSubmit}
                  disabled={isSendingWhatsApp}
                  className="w-full bg-[#25D366] text-white py-4 rounded-[20px] font-bold flex items-center justify-center gap-2 hover:brightness-105 transition-all active:scale-[0.98] disabled:opacity-70 shadow-lg shadow-green-100/50"
                >
                  {isSendingWhatsApp ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <>
                      <WhatsAppIcon />
                      Enviar link de acesso
                    </>
                  )}
                </button>
              ) : (
                <div className="space-y-4 animate-in zoom-in-95 duration-300">
                  <div className="bg-green-50 border border-green-100 p-4 rounded-2xl text-brand-green text-sm">
                    <p className="font-bold flex items-center gap-2">✅ Link enviado! Verifique seu WhatsApp.</p>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Ou digite o código de 6 dígitos</label>
                    <div className="flex gap-2">
                      <input 
                        type="text" 
                        value={otpToken}
                        onChange={(e) => setOtpToken(e.target.value.replace(/\D/g, "").slice(0, 6))}
                        placeholder="000000"
                        className="flex-1 px-4 py-4 rounded-[20px] border border-gray-100 bg-white focus:border-brand-green/30 focus:ring-4 focus:ring-brand-green/5 outline-none transition-all font-bold text-center tracking-[0.5em] text-lg shadow-sm"
                      />
                      <button 
                        onClick={handleVerifyOtp}
                        disabled={otpToken.length !== 6 || isVerifyingOtp}
                        className="bg-brand-green text-white px-6 rounded-[20px] font-bold disabled:opacity-50 transition-all active:scale-95"
                      >
                        {isVerifyingOtp ? <Loader2 className="w-5 h-5 animate-spin" /> : "Confirmar"}
                      </button>
                    </div>
                  </div>

                  <div className="text-center space-y-1 pt-2">
                    <button 
                      type="button"
                      onClick={() => {
                        setWhatsAppSent(false);
                        setPhone("");
                        setOtpToken("");
                        setAuthError("");
                        setAuthInfo("");
                      }}
                      className="text-[11px] text-brand-green font-bold hover:underline"
                    >
                      Tentar outro número
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Divider */}
          <div className="flex items-center gap-4 py-1">
            <div className="flex-1 h-px bg-gray-200/50"></div>
            <span className="text-gray-300 text-[10px] font-bold uppercase tracking-[0.2em]">ou</span>
            <div className="flex-1 h-px bg-gray-200/50"></div>
          </div>

          {/* Google Button */}
          <button 
            type="button"
            onClick={handleGoogleLogin}
            className="w-full flex items-center justify-center gap-3 bg-brand-green text-white py-4 rounded-[20px] font-bold shadow-lg shadow-green-900/10 hover:brightness-105 transition-all active:scale-[0.98]"
          >
            <div className="bg-white rounded-full p-0.5">
              <GoogleIcon />
            </div>
            Entrar com Google
          </button>

          {authError && !showEmailLogin && <p className="text-sm font-medium text-red-500">{authError}</p>}
          {authInfo && !showEmailLogin && <p className="text-sm font-medium text-brand-green">{authInfo}</p>}

          {/* Email Login Flow */}
          <div className="pt-2 flex flex-col items-center">
            {!showEmailLogin ? (
              <button 
                type="button"
                onClick={() => setShowEmailLogin(true)}
                className="w-full flex items-center justify-center gap-2 py-4 bg-gray-50/50 rounded-2xl border border-dashed border-gray-200 text-gray-400 text-sm font-bold hover:bg-white hover:border-brand-green/20 transition-all group"
              >
                <Mail className="w-4 h-4 group-hover:text-brand-green transition-colors" />
                Acessar com e-mail <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <div className="w-full space-y-6 animate-in fade-in slide-in-from-top-4 duration-500 bg-white p-6 rounded-[32px] shadow-xl shadow-green-900/5 border border-gray-50">
                {showReset ? (
                  <div className="space-y-6">
                    <div className="space-y-1 text-left">
                      <h3 className="font-serif font-bold text-xl text-gray-900">Recuperar senha</h3>
                      <p className="text-xs text-gray-500 leading-relaxed">
                        Informe seu e-mail para receber o link de recuperação.
                      </p>
                    </div>
                    
                    <form onSubmit={handleForgotPassword} className="space-y-5 text-left">
                      <div className="space-y-1.5">
                        <label htmlFor="reset-email" className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">
                          Seu e-mail
                        </label>
                        <input
                          id="reset-email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          required
                          placeholder="email@exemplo.com"
                          className="w-full px-5 py-4 text-sm rounded-2xl border border-gray-100 bg-gray-50/50 focus:bg-white focus:border-brand-green focus:ring-4 focus:ring-brand-green/5 outline-none transition-all shadow-inner"
                        />
                      </div>

                      {authError && <p className="text-red-500 text-[10px] font-bold uppercase">{authError}</p>}
                      {authInfo && <p className="text-brand-green text-xs font-bold">{authInfo}</p>}

                      <div className="flex flex-col gap-4 pt-2">
                        <button
                          type="submit"
                          disabled={isEmailLoading}
                          className="w-full bg-gray-900 text-white py-4 rounded-2xl font-bold text-sm hover:bg-black transition-all active:scale-[0.98] shadow-lg shadow-gray-200"
                        >
                          {isEmailLoading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : "Enviar link de recuperação"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowReset(false)}
                          className="text-xs font-bold text-gray-400 hover:text-gray-600 flex items-center justify-center gap-2"
                        >
                          <ChevronLeft className="w-4 h-4" /> Voltar para o login
                        </button>
                      </div>
                    </form>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className="flex p-1 bg-gray-100/50 rounded-[18px] border border-gray-200/50 shadow-inner">
                      <button
                        type="button"
                        onClick={() => {
                          setEmailMode("signin");
                          setAuthError("");
                          setAuthInfo("");
                        }}
                        className={`flex-1 py-3 rounded-[14px] text-xs font-bold transition-all ${
                          emailMode === "signin"
                            ? "bg-brand-green text-white shadow-lg shadow-green-900/10"
                            : "text-gray-400 hover:text-gray-600"
                        }`}
                      >
                        Entrar
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEmailMode("signup");
                          setAuthError("");
                          setAuthInfo("");
                        }}
                        className={`flex-1 py-3 rounded-[14px] text-xs font-bold transition-all ${
                          emailMode === "signup"
                            ? "bg-brand-green text-white shadow-lg shadow-green-900/10"
                            : "text-gray-400 hover:text-gray-600"
                        }`}
                      >
                        Criar conta
                      </button>
                    </div>

                    <form onSubmit={(e) => { e.preventDefault(); handleEmailLogin(); }} className="space-y-5 text-left">
                      {!showOtpInput ? (
                        <>
                          <div className="space-y-1.5">
                            <label htmlFor="email" className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">
                              E-mail
                            </label>
                            <input
                              id="email"
                              type="email"
                              value={email}
                              onChange={(e) => setEmail(e.target.value)}
                              placeholder="voce@exemplo.com"
                              className="w-full px-5 py-4 text-sm rounded-2xl border border-gray-100 bg-gray-50/50 focus:bg-white focus:border-brand-green focus:ring-4 focus:ring-brand-green/5 outline-none transition-all shadow-inner"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <label htmlFor="password" className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">
                              {emailMode === "signup" ? "Crie uma senha" : "Senha"}
                            </label>
                            <div className="relative">
                              <input
                                id="password"
                                type={showPassword ? "text" : "password"}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder={emailMode === "signup" ? "Mínimo 6 caracteres" : "••••••••"}
                                className="w-full px-5 py-4 text-sm rounded-2xl border border-gray-100 bg-gray-50/50 focus:bg-white focus:border-brand-green focus:ring-4 focus:ring-brand-green/5 outline-none transition-all shadow-inner"
                              />
                              <button
                                type="button"
                                onClick={() => setShowPassword((v) => !v)}
                                className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-2 transition-colors font-bold text-[10px] uppercase"
                              >
                                {showPassword ? "Esconder" : "Mostrar"}
                              </button>
                            </div>
                          </div>

                          {authError && <p className="text-red-500 text-[10px] font-bold uppercase pl-1">{authError}</p>}
                          {authInfo && <p className="text-brand-green text-sm font-medium">{authInfo}</p>}

                          <button
                            type="submit"
                            disabled={isEmailLoading}
                            className="w-full bg-gray-900 text-white py-4 rounded-2xl font-bold text-sm hover:bg-black transition-all active:scale-[0.98] shadow-lg shadow-gray-200"
                          >
                            {isEmailLoading
                              ? emailMode === "signup"
                                ? "Criando conta..."
                                : "Entrando..."
                              : emailMode === "signup"
                                ? "Criar conta"
                                : "Entrar"}
                          </button>
                        </>
                      ) : (
                        <div className="space-y-5">
                          <div className="space-y-2">
                            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Código de 6 dígitos</label>
                            <input 
                              type="text" 
                              value={otpToken}
                              onChange={(e) => setOtpToken(e.target.value.replace(/\D/g, "").slice(0, 6))}
                              placeholder="000000"
                              className="w-full px-5 py-4 rounded-2xl border border-gray-100 bg-gray-50/50 focus:bg-white focus:border-brand-green focus:ring-4 focus:ring-brand-green/5 outline-none transition-all font-bold text-center tracking-[0.5em] text-lg shadow-inner"
                            />
                          </div>

                          {authError && <p className="text-red-500 text-[10px] font-bold uppercase pl-1">{authError}</p>}
                          {authInfo && <p className="text-brand-green text-sm font-medium">{authInfo}</p>}

                          <button
                            type="button"
                            onClick={handleVerifyEmailOtp}
                            disabled={otpToken.length !== 6 || isVerifyingOtp}
                            className="w-full bg-brand-green text-white py-4 rounded-2xl font-bold text-sm hover:brightness-105 transition-all active:scale-[0.98] shadow-lg shadow-green-900/10"
                          >
                            {isVerifyingOtp ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : "Confirmar Código"}
                          </button>

                          <button 
                            type="button"
                            onClick={() => setShowOtpInput(false)}
                            className="w-full text-xs text-gray-400 font-bold hover:text-gray-600"
                          >
                            Voltar para o formulário
                          </button>
                        </div>
                      )}
                    </form>
                    
                    <div className="flex flex-col gap-5 text-center">
                      {emailMode === "signin" && (
                        <button
                          type="button"
                          onClick={() => {
                            setShowReset(true);
                            setAuthError("");
                            setAuthInfo("");
                          }}
                          className="text-xs text-gray-400 font-bold hover:text-brand-green transition-colors underline underline-offset-4 decoration-gray-200"
                        >
                          Esqueci minha senha
                        </button>
                      )}
                      <button 
                        type="button"
                        onClick={() => setShowEmailLogin(false)}
                        className="text-[10px] text-gray-300 font-bold uppercase tracking-widest hover:text-gray-500 transition-colors pt-2"
                      >
                        ← Voltar para opções rápidas
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Footer info */}
        <div className="mt-auto pt-16 text-center space-y-3">
          <p className="text-gray-400 text-[10px] font-medium leading-relaxed max-w-[240px] mx-auto uppercase tracking-tighter">
            Seus dados financeiros são protegidos por criptografia de ponta a ponta.
          </p>
          <div className="h-1 w-12 bg-gray-100 rounded-full mx-auto opacity-50" />
        </div>
      </div>
    </main>
  );
}
