import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Building, 
  Target, 
  Eye, 
  ShieldCheck, 
  Users, 
  Award, 
  MapPin, 
  Sparkles, 
  ArrowLeft,
  CheckCircle,
  GraduationCap,
  Heart,
  Briefcase
} from 'lucide-react';
import Footer from '../components/Footer';

const AboutUs: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* HEADER BAR */}
      <header className="bg-slate-900 text-white sticky top-0 z-50 border-b border-slate-800 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 text-white font-black text-lg tracking-tight hover:opacity-90 transition">
            <div className="bg-green-600 p-2 rounded-lg">
              <GraduationCap className="w-5 h-5 text-white" />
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
      <section className="bg-gradient-to-b from-slate-900 via-slate-850 to-slate-900 text-white py-20 px-4 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-green-500/10 rounded-full blur-3xl -z-0"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl -z-0"></div>

        <div className="max-w-5xl mx-auto text-center relative z-10 space-y-6">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-green-500/20 border border-green-500/40 text-green-400 font-black text-xs uppercase tracking-widest">
            <Sparkles className="w-4 h-4 text-yellow-300" /> Transformação Digital Educacional em Angola
          </span>

          <h1 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight leading-tight uppercase">
            Quem Somos
          </h1>

          <p className="text-lg md:text-xl text-slate-300 font-medium max-w-3xl mx-auto leading-relaxed">
            O <strong className="text-green-400">Teu Futuro</strong> é a plataforma líder em gestão escolar digital em Angola, desenvolvida pela <strong className="text-white">Panda Goods</strong> para conectar direções, secretarias, professores, alunos e encarregados em um único ecossistema inteligente.
          </p>
        </div>
      </section>

      {/* MAIN CONTENT */}
      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">
        
        {/* OUR STORY & VISION */}
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-50 text-indigo-700 rounded-full text-xs font-black uppercase tracking-wider">
              <Building className="w-4 h-4" /> A Nossa História
            </div>
            <h2 className="text-3xl font-black text-slate-900 tracking-tight leading-snug">
              Nascidos para Revolcionar a Gestão das Escolas Angolanas
            </h2>
            <p className="text-slate-600 font-medium leading-relaxed">
              Fundado com o objetivo de eliminar a burocracia do papel e a desorganização financeira nas instituições de ensino primário, secundário e médio, o Teu Futuro oferece ferramentas completas para modernizar o ensino angolano.
            </p>
            <p className="text-slate-600 font-medium leading-relaxed">
              Desde o controlo de assiduidade por código QR nas portarias até à emissão automática de pautas, recibos em PDF e notificações automáticas de propinas para encarregados, garantimos eficiência total e transparência.
            </p>

            <div className="grid grid-cols-2 gap-4 pt-4">
              <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm">
                <span className="block text-2xl font-black text-green-600 font-mono">18 Províncias</span>
                <span className="text-xs font-bold text-slate-500 uppercase">Suporte Nacional</span>
              </div>
              <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm">
                <span className="block text-2xl font-black text-indigo-600 font-mono">100% Digital</span>
                <span className="text-xs font-bold text-slate-500 uppercase">Segurança Cloud</span>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white p-8 md:p-10 rounded-[2.5rem] shadow-xl space-y-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-40 h-40 bg-green-500/10 rounded-full blur-2xl"></div>

            <div className="space-y-3">
              <div className="flex items-center gap-3 text-green-400 font-black text-sm uppercase tracking-wider">
                <Target className="w-5 h-5" /> Missão
              </div>
              <p className="text-slate-300 font-medium leading-relaxed text-sm">
                Capacitar escolas angolanas com tecnologia acessível e robusta, promovendo a excelência académica, o combate à inadimplência e a aproximação dos pais na vida escolar dos seus filhos.
              </p>
            </div>

            <div className="space-y-3 border-t border-slate-700/60 pt-6">
              <div className="flex items-center gap-3 text-indigo-400 font-black text-sm uppercase tracking-wider">
                <Eye className="w-5 h-5" /> Visão
              </div>
              <p className="text-slate-300 font-medium leading-relaxed text-sm">
                Ser o padrão definitivo de gestão educacional e conectividade escolar em Angola e na África Central até 2030.
              </p>
            </div>

            <div className="space-y-3 border-t border-slate-700/60 pt-6">
              <div className="flex items-center gap-3 text-amber-400 font-black text-sm uppercase tracking-wider">
                <Heart className="w-5 h-5" /> Valores
              </div>
              <ul className="text-xs text-slate-300 font-medium space-y-2">
                <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-400" /> Transparência e Rigor Financeiro</li>
                <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-400" /> Inovação focada na realidade angolana</li>
                <li className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-green-400" /> Proteção e privacidade rigorosa de dados</li>
              </ul>
            </div>
          </div>
        </div>

        {/* CORE PILLARS */}
        <div className="space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-xs font-black uppercase text-green-600 tracking-widest">A Nossa Estrutura</span>
            <h2 className="text-3xl font-black text-slate-900 tracking-tight">
              Pilares Fundamentais do Teu Futuro
            </h2>
            <p className="text-slate-500 font-medium text-sm">
              Desenvolvido com módulos especializados para atender a cada interveniente do ecossistema educacional.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
              <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center font-black text-xl">
                🏫
              </div>
              <h3 className="font-black text-lg text-slate-900">Secretaria Digital</h3>
              <p className="text-xs text-slate-500 font-medium leading-relaxed">
                Gestão completa de matrículas, emissão de declarações com carimbo digital, boletins e recibos oficiais em PDF.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
              <div className="w-12 h-12 bg-green-50 text-green-600 rounded-xl flex items-center justify-center font-black text-xl">
                💰
              </div>
              <h3 className="font-black text-lg text-slate-900">Tesouraria & Propinas</h3>
              <p className="text-xs text-slate-500 font-medium leading-relaxed">
                Pagamentos via Multicaixa e IBAN, conciliação em tempo real e notificações automáticas de propinas para os pais.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
              <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center font-black text-xl">
                📊
              </div>
              <h3 className="font-black text-lg text-slate-900">Portal Pedagógico</h3>
              <p className="text-xs text-slate-500 font-medium leading-relaxed">
                Lançamento rápido de notas por trimestre, controlo de sumários, faltas e comunicação direta com professores.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
              <div className="w-12 h-12 bg-rose-50 text-rose-600 rounded-xl flex items-center justify-center font-black text-xl">
                👨‍👩‍👧
              </div>
              <h3 className="font-black text-lg text-slate-900">Área do Encarregado</h3>
              <p className="text-xs text-slate-500 font-medium leading-relaxed">
                Acompanhamento em tempo real de notas, assiduidade na portaria via QR Code e avisos instantâneos no telemóvel.
              </p>
            </div>
          </div>
        </div>

        {/* PANDA GOODS IDENTITY */}
        <div className="bg-slate-900 text-white rounded-[2.5rem] p-8 md:p-12 border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-4 max-w-2xl">
            <span className="px-3 py-1 bg-amber-500/20 text-amber-400 rounded-full font-black text-xs uppercase tracking-wider">
              Desenvolvido por Panda Goods
            </span>
            <h3 className="text-2xl md:text-3xl font-black">
              Tecnologia Angolana com Padrão de Qualidade Internacional
            </h3>
            <p className="text-slate-300 text-sm font-medium leading-relaxed">
              A Panda Goods é uma empresa angolana dedicada ao desenvolvimento de soluções de software de alto impacto para a educação, finanças e gestão de dados.
            </p>
          </div>

          <Link
            to="/login"
            className="px-8 py-4 bg-green-600 hover:bg-green-700 text-white font-black uppercase text-xs tracking-wider rounded-2xl shadow-xl transition-all shrink-0 cursor-pointer"
          >
            Acessar a Plataforma
          </Link>
        </div>

      </main>

      {/* FOOTER */}
      <Footer />
    </div>
  );
};

export default AboutUs;
