import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, ArrowLeft, Lock, FileText, CheckCircle, Mail, Phone } from 'lucide-react';
import Footer from '../components/Footer';

const PrivacyPolicy: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* HEADER BAR */}
      <header className="bg-slate-900 text-white sticky top-0 z-50 border-b border-slate-800 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 text-white font-black text-lg tracking-tight hover:opacity-90 transition">
            <div className="bg-green-600 p-2 rounded-lg">
              <ShieldCheck className="w-5 h-5 text-white" />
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
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 font-black text-xs uppercase tracking-widest">
            <Lock className="w-4 h-4" /> Conformidade com a Lei n.º 22/11 de Angola & APD
          </span>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black uppercase tracking-tight">
            Política de Privacidade & Protecção de Dados
          </h1>
          <p className="text-sm md:text-base text-slate-300 font-medium max-w-2xl mx-auto">
            A proteção da sua privacidade e dos dados dos estudantes e encarregados é o compromisso fundamental do Teu Futuro e da Panda Goods.
          </p>
          <p className="text-xs text-slate-400 font-bold uppercase tracking-wider pt-2">
            Última atualização: 29 de Julho de 2026
          </p>
        </div>
      </section>

      {/* CONTENT */}
      <main className="flex-grow max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10 text-slate-800">
        
        {/* SECTION 1 */}
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <h2 className="text-xl font-black text-slate-900 flex items-center gap-3">
            <span className="w-8 h-8 rounded-xl bg-green-100 text-green-700 flex items-center justify-center text-sm font-black">1</span>
            Enquadramento Legal & Compromisso
          </h2>
          <p className="text-sm font-medium leading-relaxed text-slate-600">
            A presente Política de Privacidade regula o tratamento de dados pessoais recolhidos e processados pela plataforma <strong className="text-slate-900">Teu Futuro</strong>, gerida pela empresa <strong className="text-slate-900">Panda Goods</strong>. A nossa operação rege-se em estrita conformidade com a legislação angolana vigente, nomeadamente a <strong>Lei da Protecção de Dados Pessoais (Lei n.º 22/11, de 17 de Junho)</strong> e sob as orientações da Agência de Protecção de Dados (APD) da República de Angola.
          </p>
        </div>

        {/* SECTION 2 */}
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <h2 className="text-xl font-black text-slate-900 flex items-center gap-3">
            <span className="w-8 h-8 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center text-sm font-black">2</span>
            Dados Pessoais Recolhidos
          </h2>
          <p className="text-sm font-medium leading-relaxed text-slate-600">
            Para garantir a prestação eficaz de serviços de gestão académica e acompanhamento escolar, recolhemos exclusivamente os dados estritamente necessários:
          </p>
          <ul className="text-xs sm:text-sm font-medium text-slate-600 space-y-2.5 pt-2">
            <li className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
              <span><strong>Dados do Aluno:</strong> Nome completo, número de processo, data de nascimento, classe, curso, notas, presenças e fotografias de identificação para cartões escolares QR Code.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
              <span><strong>Dados do Encarregado de Educação:</strong> Nome completo, número de telefone/WhatsApp, correio eletrónico, grau de parentesco e histórico de pagamentos de propinas.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
              <span><strong>Dados de Professores e Gestores:</strong> Nome, disciplina lecionada, e-mail institucional e registo de acessos administrativos.</span>
            </li>
          </ul>
        </div>

        {/* SECTION 3 */}
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <h2 className="text-xl font-black text-slate-900 flex items-center gap-3">
            <span className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center text-sm font-black">3</span>
            Finalidade do Tratamento dos Dados
          </h2>
          <p className="text-sm font-medium leading-relaxed text-slate-600">
            Os dados pessoais tratados na plataforma têm como finalidades exclusivas:
          </p>
          <div className="grid sm:grid-cols-2 gap-4 pt-2">
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 text-xs font-medium space-y-1">
              <span className="font-bold text-slate-900 block">📊 Gestão Académica</span>
              Lançamento de notas, emissão de pautas trimestrais e minutas oficiais.
            </div>
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 text-xs font-medium space-y-1">
              <span className="font-bold text-slate-900 block">🔔 Notificações & Avisos</span>
              Envio automático de avisos de propinas pendentes ou vencidas aos encarregados.
            </div>
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 text-xs font-medium space-y-1">
              <span className="font-bold text-slate-900 block">💳 Emissão de Recibos</span>
              Processamento e disponibilização de comprovativos faturados em PDF.
            </div>
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 text-xs font-medium space-y-1">
              <span className="font-bold text-slate-900 block">🛡️ Segurança de Acesso</span>
              Validação de entradas na portaria escolar por leitura de QR Code.
            </div>
          </div>
        </div>

        {/* SECTION 4 */}
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <h2 className="text-xl font-black text-slate-900 flex items-center gap-3">
            <span className="w-8 h-8 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center text-sm font-black">4</span>
            Segurança, Confidencialidade e Não Compartilhamento
          </h2>
          <p className="text-sm font-medium leading-relaxed text-slate-600">
            A Panda Goods aplica medidas técnicas e organizativas rigorosas para proteger os dados pessoais contra destruição, perda acidental, alteração ou acesso não autorizado:
          </p>
          <p className="text-sm font-medium leading-relaxed text-slate-600">
            <strong>Nunca vendemos, alugamos ou comercializamos dados pessoais</strong> a terceiros ou para fins publicitários. Os dados permanecem restritos à instituição de ensino contratante e ao respetivo encarregado/aluno.
          </p>
        </div>

        {/* SECTION 5 */}
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <h2 className="text-xl font-black text-slate-900 flex items-center gap-3">
            <span className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center text-sm font-black">5</span>
            Direitos do Titular dos Dados
          </h2>
          <p className="text-sm font-medium leading-relaxed text-slate-600">
            Nos termos da Lei n.º 22/11, o titular dos dados (ou o encarregado de educação em representação de menor) tem garantido o direito de:
          </p>
          <ul className="text-xs sm:text-sm font-medium text-slate-600 space-y-2 pt-1">
            <li className="flex items-center gap-2">• Aceder e consultar os seus dados a qualquer momento na área pessoal.</li>
            <li className="flex items-center gap-2">• Solicitar a rectificação de dados incorretos ou desatualizados junto da secretaria da escola.</li>
            <li className="flex items-center gap-2">• Solicitar a eliminação dos dados após a cessação do vínculo escolar, ressalvadas as obrigações legais de arquivo.</li>
          </ul>
        </div>

        {/* CONTACT BOX */}
        <div className="bg-slate-900 text-white p-8 rounded-3xl space-y-4">
          <h3 className="text-lg font-black uppercase tracking-wider text-green-400">
            Dúvidas sobre Proteção de Dados (DPO)
          </h3>
          <p className="text-xs text-slate-300 font-medium leading-relaxed">
            Para exercer os seus direitos de privacidade ou esclarecer dúvidas, contacte o Encarregado de Proteção de Dados da Panda Goods:
          </p>
          <div className="flex flex-wrap gap-4 text-xs font-bold text-slate-200 pt-2">
            <span className="flex items-center gap-2 bg-slate-800 px-4 py-2 rounded-xl">
              <Mail className="w-4 h-4 text-green-400" /> suporte@pandagoods.ao
            </span>
            <span className="flex items-center gap-2 bg-slate-800 px-4 py-2 rounded-xl">
              <Phone className="w-4 h-4 text-green-400" /> +244 923 000 000
            </span>
          </div>
        </div>

      </main>

      {/* FOOTER */}
      <Footer />
    </div>
  );
};

export default PrivacyPolicy;
