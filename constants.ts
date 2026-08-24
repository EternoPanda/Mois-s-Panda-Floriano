import { EducationLevel } from './types';

export const DISCIPLINAS_INICIACAO_PRIMARIO = [
  'Língua Portuguesa', 
  'Matemática', 
  'Estudo do Meio', 
  'Ciências Naturais', 
  'Educação Moral e Cívica', 
  'Educação Visual e Plástica', 
  'Educação Musical', 
  'Educação Física', 
  'Informática Básica', 
  'Leitura e Escrita', 
  'Expressão Oral', 
  'Higiene e Saúde'
];

export const DISCIPLINAS_SECUNDARIO = [
  'Língua Portuguesa', 
  'Matemática', 
  'Ciências da Natureza', 
  'Física', 
  'Química', 
  'Biologia', 
  'História', 
  'Geografia', 
  'Educação Moral e Cívica', 
  'Educação Física', 
  'Informática', 
  'Língua Inglesa', 
  'Língua Francesa'
];

export const CURSOS_MEDIO: Record<string, string[]> = {
  'Ciências Físicas e Biológicas (CFB)': ['Matemática', 'Física', 'Química', 'Biologia', 'Língua Portuguesa', 'Língua Inglesa', 'Informática', 'Educação Física', 'Metodologia Científica'],
  'Ciências Económicas e Jurídicas (CEJ)': ['Matemática', 'Economia', 'Contabilidade', 'Direito', 'Gestão', 'Língua Portuguesa', 'Língua Inglesa', 'Informática', 'Educação Física'],
  'Informática': ['Programação', 'Algoritmos', 'Base de Dados', 'Redes de Computadores', 'Sistemas Operativos', 'Informática Aplicada', 'Matemática', 'Língua Portuguesa', 'Língua Inglesa', 'Educação Física'],
  'Análises Clínicas': ['Hematologia', 'Microbiologia', 'Bioquímica Clínica', 'Anatomia e Fisiologia', 'Química Analítica', 'Biossegurança', 'Língua Portuguesa', 'Inglês Técnico'],
  'Gestão de Empresas': ['Gestão Geral', 'Contabilidade Finança', 'Marketing e Vendas', 'Recursos Humanos', 'Direito Empresarial', 'Matemática Aplicada', 'Informática de Gestão', 'Língua Portuguesa'],
  'Contabilidade e Gestão': ['Contabilidade Geral', 'Matemática Financeira', 'Economia', 'Gestão', 'Direito Comercial', 'Informática', 'Língua Portuguesa', 'Língua Inglesa'],
  'Eletricidade / Eletricidade Industrial': ['Eletricidade Geral', 'Instalações Elétricas', 'Eletrónica Básica', 'Máquinas Elétricas', 'Matemática', 'Física', 'Desenho Técnico', 'Segurança no Trabalho', 'Língua Portuguesa'],
  'Mecânica / Mecânica Industrial': ['Mecânica Geral', 'Máquinas e Motores', 'Desenho Técnico', 'Tecnologia Mecânica', 'Matemática', 'Física', 'Metrologia', 'Segurança Industrial', 'Língua Portuguesa'],
  'Construção Civil': ['Desenho Técnico', 'Materiais de Construção', 'Topografia', 'Tecnologia da Construção', 'Matemática', 'Física', 'Informática', 'Segurança no Trabalho', 'Língua Portuguesa'],
  'Química Industrial': ['Química Geral', 'Química Orgânica', 'Química Analítica', 'Operações Unitárias', 'Matemática', 'Física', 'Segurança Laboratorial', 'Informática', 'Língua Portuguesa'],
  'Saúde / Ciências da Vida': ['Biologia', 'Anatomia', 'Fisiologia', 'Microbiologia', 'Química', 'Higiene e Saúde', 'Matemática', 'Língua Portuguesa', 'Educação Física'],
  'Desenho de Construção / Arquitetura': ['Desenho Técnico', 'Geometria Descritiva', 'Matemática', 'Física', 'Informática Aplicada', 'Materiais de Construção', 'Língua Portuguesa', 'Educação Física'],
  'Telecomunicações': ['Eletrónica', 'Sistemas de Telecomunicações', 'Redes', 'Matemática', 'Física', 'Informática', 'Desenho Técnico', 'Segurança no Trabalho'],
  'Agropecuária': ['Agricultura', 'Zootecnia', 'Biologia', 'Química', 'Matemática', 'Gestão Agrária', 'Informática', 'Língua Portuguesa'],
  'Hotelaria e Turismo': ['Hotelaria', 'Turismo', 'Atendimento ao Cliente', 'Gestão Hoteleira', 'Línguas (Português / Inglês / Francês)', 'Informática', 'Educação Física'],
  'Artes Visuais / Design': ['Desenho Artístico', 'História da Arte', 'Design Gráfico', 'Informática Gráfica', 'Matemática', 'Língua Portuguesa'],
  'Outro': ['Língua Portuguesa', 'Matemática', 'Informática', 'Metodologia Científica']
};

export const ANO_LETIVO_OPTIONS = ["2024/2025", "2025/2026", "2026/2027", "2023/2024", "2026"];

export const normalizeEducationLevel = (level?: string): EducationLevel => {
  if (!level) return 'Ensino Primário';
  const l = level.toLowerCase();
  if (l.includes('iniciação') || l.includes('creche') || l.includes('infan') || l.includes('maternal')) return 'Iniciação';
  if (l.includes('primár')) return 'Ensino Primário';
  if (l.includes('secundár') || l.includes('iº ciclo') || (l.includes('1º ciclo') && !l.includes('primár'))) return 'Ensino Secundário';
  if (l.includes('médio') || l.includes('tecnic') || l.includes('iiº ciclo') || l.includes('2º ciclo')) return 'Médio';
  return 'Ensino Primário';
};

export const getGrades = (level?: string): string[] => {
  const norm = normalizeEducationLevel(level);
  switch (norm) {
    case 'Iniciação': return ['Iniciação', 'Creche', 'Maternal', 'Jardim de Infância'];
    case 'Ensino Primário': return ['Pré', '1ª Classe', '2ª Classe', '3ª Classe', '4ª Classe', '5ª Classe', '6ª Classe'];
    case 'Ensino Secundário': return ['7ª Classe', '8ª Classe', '9ª Classe'];
    case 'Médio': return ['10ª Classe', '11ª Classe', '12ª Classe', '13ª Classe'];
    default: return ['1ª Classe', '2ª Classe', '3ª Classe', '4ª Classe', '5ª Classe', '6ª Classe', '7ª Classe', '8ª Classe', '9ª Classe', '10ª Classe', '11ª Classe', '12ª Classe', '13ª Classe'];
  }
};

export const DEPARTMENTS = [
  { id: 'pedagogica', name: 'Sub Direcção Pedagogica' },
  { id: 'administrativa', name: 'Gabinete do Subdirector Administrativo' },
  { id: 'secretaria', name: 'Secretária' },
  { id: 'rh', name: 'Departamento de Recursos Humanos' },
  { id: 'patrimonio', name: 'Departamento de Patrimonio' },
  { id: 'seguranca', name: 'Departamento de Segurança' },
  { id: 'financeiro', name: 'Departamento Financeiro' }
];
