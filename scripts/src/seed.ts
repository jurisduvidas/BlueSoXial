import { db } from "@workspace/db";
import {
  usersTable, postsTable, pollsTable, pollOptionsTable, listingsTable,
  groupsTable, groupMembersTable, newsArticlesTable,
  forumThreadsTable, forumRepliesTable, petitionsTable,
  politiciansTable, legislativeVotesTable, subscriptionsTable,
} from "@workspace/db/schema";
import bcrypt from "bcryptjs";

async function seed() {
  console.log("🌱 Seeding Rede Conecta...");

  const existing = await db.select().from(usersTable).limit(1);
  if (existing.length > 0) {
    console.log("✅ Banco já populado. Encerrando.");
    return;
  }

  const hash = bcrypt.hashSync("password123", 10);

  const oneMonth = new Date();
  oneMonth.setMonth(oneMonth.getMonth() + 1);

  const [admin, mariana, carlos, julia] = await db.insert(usersTable).values([
    { username: "admin", email: "admin@redesconecta.com", passwordHash: hash, displayName: "Admin Conecta", bio: "Fundador da Rede Conecta.", tier: "premium", isVerified: true, isPublisher: true, values: ["Deus", "Família", "Pátria", "Liberdade"], darkMode: true },
    { username: "mariana_silva", email: "mariana@email.com", passwordHash: hash, displayName: "Mariana Silva", bio: "Jornalista conservadora. Repórter da realidade.", tier: "premium", isVerified: true, isPublisher: true, values: ["Fé", "Família", "Tradição", "Segurança"], darkMode: true },
    { username: "carlos_tech", email: "carlos@email.com", passwordHash: hash, displayName: "Carlos Dev", bio: "Desenvolvedor patriota. Empreendedor brasileiro.", tier: "free", isVerified: true, isPublisher: false, values: ["Liberdade", "Propriedade", "Empreendedorismo"], darkMode: true },
    { username: "julia_arts", email: "julia@email.com", passwordHash: hash, displayName: "Julia Arts", bio: "Artista e conservadora convicta.", tier: "free", isVerified: false, isPublisher: false, values: ["Deus", "Família"], darkMode: false },
  ]).returning();

  // Subscriptions
  await db.insert(subscriptionsTable).values([
    { userId: admin.id, type: "verified", status: "active", paymentMethod: "pix", expiresAt: oneMonth },
    { userId: admin.id, type: "publisher", status: "active", paymentMethod: "pix", expiresAt: oneMonth },
    { userId: mariana.id, type: "verified", status: "active", paymentMethod: "credit_card", expiresAt: oneMonth },
    { userId: mariana.id, type: "publisher", status: "active", paymentMethod: "credit_card", expiresAt: oneMonth },
    { userId: carlos.id, type: "verified", status: "active", paymentMethod: "pix", expiresAt: oneMonth },
  ]);

  console.log("✅ Usuários e assinaturas criados");

  // Feed posts
  await db.insert(postsTable).values([
    { type: "video", title: "IA está transformando o mercado de trabalho em 2025", content: "Exploramos as principais mudanças e o que esperar.", videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4", thumbnailUrl: "https://peach.blender.org/wp-content/uploads/bbb-splash.png", isPremium: false, authorId: admin.id, likesCount: 47 },
    { type: "article", title: "O Futuro das Cidades Inteligentes no Brasil", content: `As cidades inteligentes representam uma das maiores transformações do nosso século. Combinando tecnologia, dados e conectividade, elas prometem resolver problemas históricos de mobilidade, segurança e gestão de recursos.\n\nNo Brasil, São Paulo, Rio de Janeiro e Curitiba lideram iniciativas de smart city, implementando sensores IoT e sistemas de gestão de tráfego em tempo real.\n\nA questão central: como garantir que essas inovações beneficiem toda a população, não apenas uma elite digital?`, isPremium: false, authorId: mariana.id, likesCount: 89 },
    { type: "article", title: "Análise Exclusiva: Tendências do Mercado Criativo em 2025", content: "Esta análise exclusiva mergulha nas principais tendências do mercado criativo. Apenas para assinantes Premium.", isPremium: true, authorId: admin.id, likesCount: 134 },
  ]);

  const [pollPost] = await db.insert(postsTable).values({ type: "poll", isPremium: false, authorId: admin.id, likesCount: 12 }).returning();
  const [poll1] = await db.insert(pollsTable).values({ postId: pollPost.id, question: "Qual tecnologia terá mais impacto nos próximos 5 anos?" }).returning();
  await db.insert(pollOptionsTable).values([
    { pollId: poll1.id, text: "Inteligência Artificial Geral (AGI)", votes: 234 },
    { pollId: poll1.id, text: "Computação Quântica", votes: 89 },
    { pollId: poll1.id, text: "Energia de Fusão Nuclear", votes: 156 },
    { pollId: poll1.id, text: "Bioengenharia e Longevidade", votes: 201 },
  ]);

  console.log("✅ Posts do feed criados");

  // Groups
  const groups = await db.insert(groupsTable).values([
    { name: "Família Brasileira", description: "Espaço para debate sobre valores familiares, educação dos filhos e proteção da família tradicional.", category: "Família", iconEmoji: "👨‍👩‍👧‍👦", membersCount: 1243, creatorId: admin.id },
    { name: "Fé e Nação", description: "Comunidade para cristãos e pessoas de fé que defendem a liberdade religiosa no Brasil.", category: "Fé", iconEmoji: "✝️", membersCount: 892, creatorId: mariana.id },
    { name: "Liberdade Econômica", description: "Debate sobre livre mercado, empreendedorismo, privatizações e redução do estado.", category: "Economia", iconEmoji: "📈", membersCount: 2134, creatorId: carlos.id },
    { name: "Segurança Pública", description: "Discussão sobre políticas de segurança, armamento civil e combate à criminalidade.", category: "Segurança", iconEmoji: "🛡️", membersCount: 1567, creatorId: admin.id },
    { name: "Agro é Pop", description: "Comunidade do agronegócio brasileiro. Produtores rurais, fazendeiros e apoiadores.", category: "Agro", iconEmoji: "🌾", membersCount: 3421, creatorId: mariana.id },
    { name: "Empreendedorismo Patriota", description: "Rede de empreendedores que valorizam produtos e serviços brasileiros.", category: "Empreendedorismo", iconEmoji: "🇧🇷", membersCount: 987, creatorId: carlos.id },
  ]).returning();
  await db.insert(groupMembersTable).values(groups.map(g => ({ groupId: g.id, userId: admin.id })));

  console.log("✅ Grupos criados");

  // News articles
  await db.insert(newsArticlesTable).values([
    { title: "Congresso aprova marco regulatório da segurança digital", summary: "Nova lei estabelece regras claras para proteção de dados e responsabilidade das big techs no Brasil.", content: "O Congresso Nacional aprovou ontem o marco regulatório da segurança digital, estabelecendo regras claras para proteção de dados dos cidadãos brasileiros e responsabilizando empresas de tecnologia por violações de privacidade.\n\nA lei foi aprovada com ampla maioria, contando com apoio de parlamentares conservadores que defendem a soberania digital do Brasil. O texto final inclui punições severas para empresas que censurarem conteúdo político sem justificativa clara.\n\n'Este é um passo fundamental para garantir a liberdade de expressão no ambiente digital', declarou o relator do projeto.", category: "Tecnologia", imageUrl: "https://picsum.photos/seed/tech/800/400", viewsCount: 1247, publisherId: mariana.id },
    { title: "Agronegócio bate recorde de exportações em 2025", summary: "Setor agrícola brasileiro registrou US$ 180 bilhões em exportações no primeiro semestre, novo recorde histórico.", content: "O agronegócio brasileiro continua sendo o motor da economia nacional. Os dados divulgados pelo Ministério da Agricultura revelam um crescimento de 23% nas exportações em comparação ao mesmo período do ano anterior.\n\nA soja, o milho e a carne bovina lideram as commodities mais exportadas, com destaque para o crescimento das vendas para o mercado asiático.\n\nEspecialistas atribuem o resultado à eficiência dos produtores rurais brasileiros e às políticas de desburocratização implementadas nos últimos anos.", category: "Economia", viewsCount: 892, publisherId: admin.id },
    { title: "Escolas com ensino de valores: experiências bem-sucedidas no interior do país", summary: "Colégios que adotam currículo focado em valores tradicionais e disciplina apresentam melhores resultados acadêmicos.", content: "Um levantamento realizado com 200 escolas particulares no interior do Brasil revelou que instituições que adotam currículos baseados em valores tradicionais, disciplina e envolvimento familiar apresentam desempenho até 40% superior no ENEM.\n\nAs escolas pesquisadas têm em comum: uniforme obrigatório, participação ativa dos pais, ensino de civismo e disciplinas voltadas para empreendedorismo.\n\n'Nossos alunos saem prontos para o mercado de trabalho e com valores sólidos', afirma o diretor de uma das escolas pesquisadas.", category: "Educação", viewsCount: 654, publisherId: mariana.id },
    { title: "Pequenos empresários celebram redução de impostos para MEI", summary: "Novo limite de faturamento para microempreendedores individuais aumenta para R$ 200 mil anuais.", content: "O governo federal anunciou o aumento do limite de faturamento para Microempreendedores Individuais (MEI) de R$ 144 mil para R$ 200 mil anuais, beneficiando mais de 15 milhões de trabalhadores autônomos em todo o país.\n\nA medida foi celebrada por associações de pequenos empreendedores como um importante passo para a formalização da economia e redução da carga tributária sobre os trabalhadores.", category: "Economia", viewsCount: 1089, publisherId: admin.id },
  ]);

  console.log("✅ Artigos de notícias criados");

  // Forum threads
  const [t1, t2, t3] = await db.insert(forumThreadsTable).values([
    { title: "A educação domiciliar (homeschooling) deveria ser um direito garantido por lei?", content: "Com a recente regulamentação, muitas famílias ainda enfrentam burocracia excessiva. Como podemos defender o direito dos pais de educar seus filhos conforme seus valores?\n\nTenho dois filhos em homeschooling há 3 anos e os resultados são impressionantes tanto academicamente quanto no desenvolvimento de caráter.", category: "Educação", upvotes: 234, downvotes: 12, repliesCount: 3, authorId: carlos.id },
    { title: "Livre mercado vs. protecionismo: qual o melhor caminho para o Brasil?", content: "O debate econômico clássico nunca foi tão atual. Enquanto alguns defendem maior abertura comercial para aumentar a competitividade, outros argumentam que precisamos proteger nossa indústria nacional.\n\nQual sua posição? Há um meio-termo possível?", category: "Economia", upvotes: 189, downvotes: 34, repliesCount: 2, authorId: admin.id },
    { title: "Segurança pública: o papel da posse de armas para cidadãos de bem", content: "Estatísticas mostram que municípios com maior percentual de armamento civil licenciado apresentam menores índices de violência. Como o debate sobre o direito à legítima defesa se posiciona na sua região?", category: "Segurança", upvotes: 312, downvotes: 67, repliesCount: 2, authorId: mariana.id },
  ]).returning();

  await db.insert(forumRepliesTable).values([
    { threadId: t1.id, content: "Concordo plenamente! A família é a primeira e principal instituição educadora. O Estado não pode se colocar acima dos pais na formação dos filhos.", upvotes: 89, authorId: admin.id },
    { threadId: t1.id, content: "No nosso caso, o homeschooling permitiu que nossos filhos aprendessem no ritmo deles e com os valores que professamos. Recomendo para qualquer família comprometida.", upvotes: 67, authorId: mariana.id },
    { threadId: t1.id, content: "É importante também que haja algum mecanismo de avaliação para garantir que as crianças estejam de fato aprendendo. A regulamentação precisa equilibrar liberdade e responsabilidade.", upvotes: 45, authorId: carlos.id },
    { threadId: t2.id, content: "O livre mercado, com alguma proteção estratégica para setores essenciais como energia e alimentação. Não podemos ser ingênuos frente à concorrência desleal de países que subsidiados seus exportadores.", upvotes: 134, authorId: carlos.id },
    { threadId: t2.id, content: "A abertura comercial precisa ser gradual e planejada. O Brasil tem muito a ganhar, mas também precisa preparar sua indústria para competir.", upvotes: 78, authorId: julia.id },
    { threadId: t3.id, content: "O direito à legítima defesa é fundamental. O cidadão honesto não pode ficar desarmado enquanto o crime organizado está fortemente armado.", upvotes: 178, authorId: admin.id },
    { threadId: t3.id, content: "Os dados de países como os EUA, onde estados com leis mais permissivas de posse têm menores taxas de crime, corroboram esse argumento.", upvotes: 123, authorId: carlos.id },
  ]);

  console.log("✅ Fórum criado");

  // Petitions
  await db.insert(petitionsTable).values([
    { title: "Pela aprovação da PL de Proteção à Família e Valores Tradicionais", description: "Petição em defesa da aprovação do projeto de lei que reconhece e protege o modelo tradicional de família brasileira, garantindo que pais possam educar seus filhos conforme seus valores sem interferência do Estado.", goal: 100000, signaturesCount: 67843, authorId: admin.id },
    { title: "Redução do Imposto de Renda para quem ganha até 5 salários mínimos", description: "Defendemos a isenção total de Imposto de Renda para trabalhadores que ganham até 5 salários mínimos mensais, aliviando a carga tributária sobre a classe média trabalhadora brasileira.", goal: 500000, signaturesCount: 234567, authorId: mariana.id },
    { title: "Fim da censura nas redes sociais: regulamentação das big techs no Brasil", description: "Exigimos que o Congresso aprove legislação proibindo a censura arbitrária de conteúdo político e ideológico nas plataformas digitais, garantindo a liberdade de expressão dos brasileiros.", goal: 1000000, signaturesCount: 412890, authorId: carlos.id },
  ]);

  // Politicians
  await db.insert(politiciansTable).values([
    { name: "Eduardo Bolsonaro", party: "PL", state: "SP", role: "Deputado Federal", isAlly: true, votingScore: 92.5 },
    { name: "Marco Feliciano", party: "PL", state: "SP", role: "Deputado Federal", isAlly: true, votingScore: 88.3 },
    { name: "Nikolas Ferreira", party: "PL", state: "MG", role: "Deputado Federal", isAlly: true, votingScore: 94.7 },
    { name: "Magno Malta", party: "PL", state: "ES", role: "Senador", isAlly: true, votingScore: 86.1 },
    { name: "Damares Alves", party: "Republicanos", state: "DF", role: "Senadora", isAlly: true, votingScore: 91.2 },
    { name: "Romeu Zema", party: "Novo", state: "MG", role: "Governador", isAlly: true, votingScore: 89.0 },
  ]);

  // Legislative votes
  await db.insert(legislativeVotesTable).values([
    { title: "PL 2630/2020 - Marco das Fake News", description: "Projeto que regulamenta redes sociais no Brasil, impondo obrigações de moderação de conteúdo. Criticado por conservadores como instrumento de censura.", result: "approved", votedAt: new Date("2025-10-15"), conservativesFor: 12, conservativesAgainst: 89 },
    { title: "PEC da Segurança Pública", description: "Proposta de Emenda Constitucional que amplia poderes das polícias estaduais e federaliza crimes hediondos. Apoiada amplamente pela bancada conservadora.", result: "approved", votedAt: new Date("2025-11-02"), conservativesFor: 187, conservativesAgainst: 8 },
    { title: "MP da Desburocratização do Agronegócio", description: "Medida Provisória que simplifica licenças ambientais para pequenos e médios produtores rurais, reduzindo burocracia e estimulando produção.", result: "approved", votedAt: new Date("2025-11-28"), conservativesFor: 201, conservativesAgainst: 3 },
    { title: "PL do Homeschooling Nacional", description: "Regulamentação definitiva da educação domiciliar no Brasil, garantindo o direito das famílias de educar seus filhos em casa.", result: "pending", conservativesFor: 0, conservativesAgainst: 0 },
  ]);

  console.log("✅ Cívico criado");

  // Marketplace
  await db.insert(listingsTable).values([
    { title: "Desenvolvimento de Websites e Apps Patriotas", description: "Serviço completo de desenvolvimento para negócios conservadores. React, Node.js. Atendo MEIs e pequenos negócios. Orçamento gratuito.", price: "1500.00", category: "Serviços", contactInfo: "carlos@redesconecta.com", authorId: carlos.id },
    { title: "MacBook Pro M3 14\" - Como Novo", description: "MacBook Pro 14\" chip M3, 16GB RAM, 512GB SSD. Janeiro/2024. Caixa original + NF. 12x no cartão.", price: "12500.00", category: "Produtos", contactInfo: "mariana@redesconecta.com | (21) 98888-0002", authorId: mariana.id },
    { title: "Apartamento 2 Quartos - Zona Sul SP", description: "Apartamento reformado, 70m², varanda, 1 vaga. Próximo ao metrô. Disponível imediato.", price: "3200.00", category: "Imóveis", contactInfo: "(11) 97777-0003", authorId: admin.id },
    { title: "Vaga: Designer UI/UX Pleno - Startup Conservadora", description: "Startup de comunicação conservadora busca designer pleno. Remoto, salário competitivo + benefícios.", price: null, category: "Empregos", contactInfo: "rh@conservatech.com", authorId: admin.id },
    { title: "Aulas de Defesa Pessoal e Armamento", description: "Instrutor certificado ministra cursos de defesa pessoal, tiro esportivo e segurança familiar. Turmas presenciais em SP.", price: "250.00", category: "Serviços", contactInfo: "(11) 96666-0005", authorId: carlos.id },
  ]);

  console.log("✅ Marketplace criado");
  console.log("\n🎉 Seed concluído com sucesso!\n");
  console.log("📝 Contas de teste (senha: password123):");
  console.log("  admin@redesconecta.com — Premium, Verificado, Publisher");
  console.log("  mariana@email.com — Premium, Verificado, Publisher");
  console.log("  carlos@email.com — Free, Verificado");
  console.log("  julia@email.com — Free, sem verificação");
}

seed().catch(console.error).finally(() => process.exit(0));
