import { createFileRoute, Link } from '@tanstack/react-router'
import { ChevronLeft } from 'lucide-react'

export const Route = createFileRoute('/termos')({
  component: TermosPage,
})

function TermosPage() {
  return (
    <div className="flex flex-col min-h-screen bg-[#FDFCF6] max-w-[420px] mx-auto pb-10">
      <header className="p-6 flex items-center gap-4 sticky top-0 bg-[#FDFCF6]/80 backdrop-blur-md z-10">
        <Link to="/perfil" className="w-10 h-10 bg-white rounded-2xl flex items-center justify-center text-gray-400 shadow-sm border border-gray-50 active:scale-95 transition-all">
          <ChevronLeft className="w-6 h-6" />
        </Link>
        <h1 className="text-xl font-serif font-bold text-gray-900">Termos de Uso</h1>
      </header>

      <div className="px-6 py-4 space-y-8 text-gray-600 leading-relaxed">
        <section className="space-y-3">
          <h2 className="text-lg font-serif font-bold text-gray-900">1. Aceitação dos Termos</h2>
          <p className="text-sm">
            Ao acessar e usar o MEI Fácil, você concorda em cumprir e ser regido por estes Termos de Uso. Se você não concordar com algum destes termos, não deve usar o aplicativo.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-serif font-bold text-gray-900">2. Descrição do Serviço</h2>
          <p className="text-sm">
            O MEI Fácil é uma ferramenta de gestão financeira projetada especificamente para Microempreendedores Individuais (MEI), oferecendo funcionalidades de registro de entradas e saídas via Dashboard e WhatsApp.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-serif font-bold text-gray-900">3. Responsabilidades do Usuário</h2>
          <p className="text-sm">
            Você é o único responsável pela veracidade dos dados inseridos no aplicativo. O MEI Fácil não se responsabiliza por erros de cálculo decorrentes de dados incorretos ou omissões por parte do usuário.
          </p>
          <p className="text-sm">
            O uso do assistente de WhatsApp requer uma conta ativa na referida plataforma, sujeita aos termos e condições da Meta Platforms, Inc.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-serif font-bold text-gray-900">4. Assinatura Pro</h2>
          <p className="text-sm">
            A assinatura do plano Pro oferece funcionalidades estendidas. O pagamento é processado via parceiros terceiros e a renovação é automática, podendo ser cancelada a qualquer momento nas configurações da sua conta.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-serif font-bold text-gray-900">5. Limitação de Responsabilidade</h2>
          <p className="text-sm">
            O MEI Fácil não substitui a orientação de um contador profissional. Recomendamos que você valide suas obrigações fiscais e tributárias com profissionais qualificados.
          </p>
        </section>

        <footer className="pt-10 text-[10px] text-gray-400 uppercase tracking-widest text-center">
          Última atualização: Abril de 2024
        </footer>
      </div>
    </div>
  )
}
