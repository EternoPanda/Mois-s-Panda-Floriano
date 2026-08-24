import React from 'react';
import { Link } from 'react-router-dom';
import { FileText, ArrowLeft, CheckCircle, Scale, Building, ShieldCheck, HelpCircle } from 'lucide-react';
import Footer from '../components/Footer';

const TermsOfService: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* HEADER BAR */}
      <header className="bg-slate-900 text-white sticky top-0 z-50 border-b border-slate-800 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 text-white font-black text-lg tracking-tight hover:opacity-90 transition">
            <div className="bg-green-600 p-2 rounded-lg">
              <FileText className="w-5 h-5 text-white" />
            </div>
            <span>Teu Futuro</span>
          </Link>

          <Link
            to="/"
            className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-200 px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider transition"
          >
            <ArrowLeft className="w-4 h-4" /> Voltar ao Início
          </Link>
        </div>
      </header>

      {/* HERO SECTION */}
      <section className="bg-slate-900 text-white py-16 px-4 relative overflow-hidden border-b border-slate-800">
        <div className="max-w-4xl mx-auto text-center space-y-4">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/20 border border-indigo-500/40 text-indigo-400 font-black text-xs uppercase tracking-widest">
            <Scale className="w-4 h-4" /> Contrato de Licenciamento & Uso de Software (SaaS)
          </span>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black uppercase tracking-tight">
            Termos e Condições de Uso
          </h1>
          <p className="text-sm md:text-base text-slate-300 font-medium max-w-2xl mx-auto">
            Regras gerais de utilização da plataforma Teu Futuro para Instituições de Ensino, Professores, Encarregados de Educação e Alunos.
          </p>
          <p className="text-xs text-slate-400 font-bold uppercase tracking-wider pt-2">
            Em vigor desde: 29 de Julho de 2026
          </p>
        </div>
      </section>

      {/* CONTENT */}
      <main className="flex-grow max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10 text-slate-800">
        
        {/* SECTION 1 */}
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <h2 className="text-xl font-black text-slate-900 flex items-center gap-3">
            <span className="w-8 h-8 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center text-sm font-black">1</span>
            Aceitação dos Termos
          </h2>
          <p className="text-sm font-medium leading-relaxed text-slate-600">
            Ao aceder, registar-se ou utilizar a plataforma <strong className="text-slate-900">Teu Futuro</strong>, desenvolvida e gerida pela <strong className="text-slate-900">Panda Goods</strong>, o utilizador (seja escola, professor, encarregado de educação ou estudante) declara ter lido, compreendido e aceite integralmente estes Termos e Condições de Uso.
          </p>
        </div>

        {/* SECTION 2 */}
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <h2 className="text-xl font-black text-slate-900 flex items-center gap-3">
            <span className="w-8 h-8 rounded-xl bg-green-100 text-green-700 flex items-center justify-center text-sm font-black">2</span>
            Licença de Uso e Acesso
          </h2>
          <p className="text-sm font-medium leading-relaxed text-slate-600">
            A Panda Goods concede à Instituição de Ensino contratante uma licença limitada, não exclusiva, intransferível e revogável para acesso à plataforma sob o modelo SaaS (Software as a Service).
          </p>
          <ul className="text-xs sm:text-sm font-medium text-slate-600 space-y-2 pt-2">
            <li className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
              <span><strong>Credenciais Individuais:</strong> Cada utilizador é inteiramente responsável pela confidencialidade da sua palavra-passe e acessos.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
              <span><strong>Uso Autorizado:</strong> É estritamente proibido utilizar o sistema para fins ilícitos, falsificação de notas, alteração não autorizada de dados financeiros ou violação de direitos autorais.</span>
            </li>
          </ul>
        </div>

        {/* SECTION 3 */}
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <h2 className="text-xl font-black text-slate-900 flex items-center gap-3">
            <span className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center text-sm font-black">3</span>
            Responsabilidade pelas Informações Lançadas
          </h2>
          <p className="text-sm font-medium leading-relaxed text-slate-600">
            A veracidade das notas, presenças, valores de propinas, cursos e matrículas inseridos na plataforma é da exclusiva responsabilidade dos administradores da escola e professores devidamente credenciados. O Teu Futuro atua como infraestrutura tecnológica de suporte e processamento.
          </p>
        </div>

        {/* SECTION 4 */}
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <h2 className="text-xl font-black text-slate-900 flex items-center gap-3">
            <span className="w-8 h-8 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center text-sm font-black">4</span>
            Pagamentos de Propinas & Emissão de Documentos
          </h2>
          <p className="text-sm font-medium leading-relaxed text-slate-600">
            Os pagamentos realizados por encarregados de educação via Multicaixa, IBAN ou referências bancárias no Teu Futuro são validados com a secretaria da escola respetiva. Os recibos gerados em PDF constituem comprovativos válidos das operações efetuadas dentro do ecossistema.
          </p>
        </div>

        {/* SECTION 5 */}
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <h2 className="text-xl font-black text-slate-900 flex items-center gap-3">
            <span className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center text-sm font-black">5</span>
            Propriedade Intelectual
          </h2>
          <p className="text-sm font-medium leading-relaxed text-slate-600">
            Todos os direitos de propriedade intelectual relativos ao código-fonte, marcas, logótipos, designs de interface e algoritmos do Teu Futuro pertencem exclusivamente à <strong className="text-slate-900">Panda Goods</strong>.
          </p>
        </div>

        {/* SECTION 6 */}
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <h2 className="text-xl font-black text-slate-900 flex items-center gap-3">
            <span className="w-8 h-8 rounded-xl bg-slate-200 text-slate-800 flex items-center justify-center text-sm font-black">6</span>
            Disponibilidade do Serviço (SLA) & Suporte
          </h2>
          <p className="text-sm font-medium leading-relaxed text-slate-600">
            Envidamos os maiores esforços para manter a plataforma disponível 24 horas por dia, 7 dias por semana, com um índice de disponibilidade garantido de 99.8%, salvo intervenções de manutenção programada devidamente notificadas.
          </p>
        </div>

        {/* CONTACT BOX */}
        <div className="bg-slate-900 text-white p-8 rounded-3xl space-y-3">
          <h3 className="text-lg font-black uppercase tracking-wider text-green-400">
            Questões Jurídicas ou Comerciais
          </h3>
          <p className="text-xs text-slate-300 font-medium leading-relaxed">
            Para dúvidas contratuais ou esclarecimentos sobre os Termos de Serviço, contacte o nosso departamento jurídico:
          </p>
          <div className="text-xs font-bold text-slate-200 pt-1">
            📧 juridico@pandagoods.ao • Luanda, República de Angola
          </div>
        </div>

      </main>

      {/* FOOTER */}
      <Footer />
    </div>
  );
};

export default TermsOfService;
