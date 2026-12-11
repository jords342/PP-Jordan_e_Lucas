# QuadraFácil

<div align="center">

**Encontre a quadra ideal para o seu esporte, reserve horários e alugue equipamentos em um só lugar.**

[![Angular](https://img.shields.io/badge/Angular-DD0031?logo=angular&logoColor=white)](https://angular.dev/)
[![Ionic](https://img.shields.io/badge/Ionic-3880FF?logo=ionic&logoColor=white)](https://ionicframework.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Java](https://img.shields.io/badge/Java-ED8B00?logo=openjdk&logoColor=white)](https://www.java.com/)
[![Spring Boot](https://img.shields.io/badge/Spring_Boot-6DB33F?logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Neon](https://img.shields.io/badge/Neon-00E599?logo=neon&logoColor=black)](https://neon.com/)
[![Render](https://img.shields.io/badge/Render-46E3B7?logo=render&logoColor=black)](https://render.com/)

<p align="center">
  <a href="#sobre"><img alt="Sobre" src="https://img.shields.io/badge/Sobre-2563EB?style=for-the-badge"/></a>
  <a href="#funcionalidades"><img alt="Funcionalidades" src="https://img.shields.io/badge/Funcionalidades-0D9488?style=for-the-badge"/></a>
  <a href="#tecnologias"><img alt="Tecnologias" src="https://img.shields.io/badge/Tecnologias-475569?style=for-the-badge"/></a>
  <a href="#instalação"><img alt="Instalação" src="https://img.shields.io/badge/Instalação-16A34A?style=for-the-badge"/></a>
  <a href="#uso"><img alt="Uso" src="https://img.shields.io/badge/Uso-EA580C?style=for-the-badge"/></a>
  <a href="#api"><img alt="API" src="https://img.shields.io/badge/API-6366F1?style=for-the-badge"/></a>
</p>

**Projeto Prático — Técnico em Desenvolvimento de Sistemas**  
CEFET-MG — Campus Timóteo | DS3 — 2026

[![Vídeo de demonstração](https://img.shields.io/badge/YouTube-Demonstração_do_QuadraFácil-FF0000?style=for-the-badge&logo=youtube&logoColor=white)](https://www.youtube.com/watch?v=j9mkO9FDZoQ)

[![Assista à demonstração do QuadraFácil](https://img.youtube.com/vi/j9mkO9FDZoQ/hqdefault.jpg)](https://www.youtube.com/watch?v=j9mkO9FDZoQ)

*Clique na imagem para assistir ao vídeo do projeto.*

</div>

---

## Sobre

O **QuadraFácil** é uma plataforma desenvolvida para centralizar a divulgação, a busca, o gerenciamento e o aluguel de quadras esportivas privadas. O aplicativo aproxima praticantes de esportes e proprietários de estabelecimentos, permitindo consultar informações, verificar disponibilidade, solicitar reservas, selecionar equipamentos esportivos e estabelecer contato direto.

O projeto foi desenvolvido por estudantes do curso Técnico em Desenvolvimento de Sistemas do CEFET-MG, Campus Timóteo.

### Problemas que resolve

- Informações sobre quadras dispersas em redes sociais e grupos de mensagens.
- Dificuldade em consultar preços, horários, modalidades e condições dos estabelecimentos.
- Necessidade de trocar diversas mensagens para verificar disponibilidade e solicitar uma reserva.
- Dificuldade dos proprietários em divulgar seus espaços e organizar solicitações de aluguel.
- Ausência de um histórico centralizado de contratações.

### Diferenciais

- Cadastro de quadras mediante moderação e análise de documentos.
- Filtros por modalidade esportiva, cidade e estado.
- Reservas organizadas por data e horário.
- Equipamentos esportivos inclusos ou oferecidos mediante cobrança adicional.
- Cálculo e registro dos valores de cada solicitação.
- Comunicação direta entre usuários e proprietários.
- Histórico de aluguéis realizados e recebidos.
- Interface responsiva com temas claro e escuro.
- Persistência de dados em banco PostgreSQL na nuvem.

---

## Funcionalidades

### Para usuários

#### Cadastro e perfil

- Criação de conta com nome, e-mail e senha.
- Autenticação de usuários.
- Edição de informações pessoais e foto de perfil.
- Cadastro de localização por CEP, com integração ao ViaCEP.
- Alternância entre tema claro e escuro.

#### Descoberta de quadras

- Listagem das quadras aprovadas na plataforma.
- Busca por nome e endereço.
- Filtros por modalidade esportiva, cidade e estado.
- Ordenação por avaliação, menor preço ou maior preço.
- Visualização de fotografias, modalidades esportivas, horários e preços.
- Indicador de funcionamento: aberta ou fechada.
- Abertura do endereço no Google Maps.

#### Favoritos e avaliações

- Inclusão e remoção de quadras favoritas.
- Lista de favoritos vinculada à conta e armazenada no banco de dados.
- Avaliações de uma a cinco estrelas e comentários.
- Consulta da média e das notas de outros usuários.
- Exclusão da própria avaliação.

#### Aluguel de quadras e equipamentos

- Consulta de datas e horários disponíveis.
- Envio de solicitações de aluguel ao proprietário.
- Seleção de equipamentos esportivos adicionais.
- Inclusão dos equipamentos já oferecidos no preço da quadra.
- Visualização do preço da quadra, dos adicionais e do total.
- Cancelamento de solicitações pendentes.
- Acompanhamento da situação de cada solicitação.

#### Conversas e histórico

- Comunicação direta com os proprietários pelo chat do aplicativo.
- Histórico persistente de mensagens.
- Acompanhamento de solicitações de aluguel na conversa.
- Consulta do histórico de aluguéis, com data, horário, situação, equipamentos e valores.

### Para proprietários

> O proprietário é um usuário cadastrado que possui uma ou mais quadras.

#### Gerenciamento de estabelecimentos

- Cadastro e edição de quadras esportivas.
- Cadastro de endereço, horários de funcionamento, modalidades e preço por hora.
- Envio de fotografias e documentos comprobatórios.
- Consulta às próprias quadras e suas situações de moderação.
- Gerenciamento da disponibilidade para aluguel.

#### Gerenciamento de equipamentos esportivos

- Cadastro, edição e remoção de equipamentos associados à quadra.
- Definição de equipamentos inclusos na reserva.
- Definição dos equipamentos adicionais e seus respectivos preços.
- Registro dos equipamentos contratados em cada solicitação.

#### Gerenciamento de aluguéis

- Recebimento de solicitações de usuários.
- Aceitação ou recusa de solicitações.
- Comunicação com os solicitantes.
- Consulta do histórico de aluguéis recebidos.
- Alternância entre histórico como proprietário e como locatário.

### Para moderadores

- Consulta de quadras pendentes de aprovação.
- Visualização de documentos comprobatórios.
- Aprovação ou recusa de cadastros.
- Exclusão de quadras inadequadas.
- Acesso às funcionalidades administrativas conforme o papel do usuário.

---

## Tecnologias

### Frontend

| Tecnologia | Finalidade |
|---|---|
| [Ionic Framework](https://ionicframework.com/) | Componentes de interface e desenvolvimento multiplataforma |
| [Angular](https://angular.dev/) | Framework de desenvolvimento da aplicação |
| TypeScript | Linguagem utilizada na lógica do frontend |
| HTML | Estrutura das páginas |
| SCSS | Estilização e personalização da interface |
| Angular HttpClient | Comunicação HTTP com a API REST |
| Angular Router | Navegação entre páginas |
| Angular Forms | Formulários e validações |
| [RxJS](https://rxjs.dev/) | Operações assíncronas e observables |
| [Ionicons](https://ionic.io/ionicons) | Ícones da interface |

### Backend

| Tecnologia | Finalidade |
|---|---|
| [Java](https://www.java.com/) | Linguagem utilizada no servidor |
| [Spring Boot](https://spring.io/projects/spring-boot) | Framework de desenvolvimento da API REST |
| Spring Web | Controladores e requisições HTTP |
| Spring Data JPA | Acesso e persistência dos dados |
| Hibernate | Mapeamento objeto-relacional |
| Lombok | Redução de código repetitivo nos modelos |
| [PostgreSQL](https://www.postgresql.org/) | Banco de dados relacional |

### Infraestrutura e integrações

| Tecnologia | Finalidade |
|---|---|
| [Render](https://render.com/) | Hospedagem da API |
| [Neon](https://neon.com/) | Hospedagem do PostgreSQL |
| [ViaCEP](https://viacep.com.br/) | Consulta de CEP e informações de endereço |
| [Google Maps](https://maps.google.com/) | Visualização de endereços das quadras |
| Git e GitHub | Controle de versão e armazenamento do código-fonte |
| npm | Gerenciamento das dependências do frontend |

---

## Instalação

### Pré-requisitos

- Git.
- Node.js e npm compatíveis com as dependências do projeto.
- Ionic CLI (opcional para utilizar o comando `ionic serve`).
- JDK compatível com a configuração do backend.
- Maven, ou o Maven Wrapper, caso esteja disponível.
- Banco de dados PostgreSQL local ou hospedado no Neon para executar um backend próprio.

### 1. Clone o repositório

```bash
git clone https://github.com/jords342/PP-Jordan_e_Lucas.git
cd PP-Jordan_e_Lucas
```

### 2. Execute o frontend

No diretório do frontend, que contém o arquivo `package.json`, execute:

```bash
npm install
npx ionic serve
```

Se o Ionic CLI estiver instalado globalmente, também é possível utilizar:

```bash
ionic serve
```

O aplicativo normalmente estará disponível em `http://localhost:8100`.

Os serviços Angular podem utilizar a API hospedada no Render:

```text
https://apiquadrafacil.onrender.com/api/v1
```

### 3. Configure um banco de dados próprio (opcional)

Para desenvolver e testar o backend localmente, crie um banco PostgreSQL separado e configure o Spring Boot com as credenciais desse banco. Não utilize credenciais de produção nem publique senhas no repositório.

Exemplo de configuração por variáveis de ambiente do Spring Boot:

```env
SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/quadrafacil
SPRING_DATASOURCE_USERNAME=seu_usuario
SPRING_DATASOURCE_PASSWORD=sua_senha
```

Para uma instância Neon, utilize o endereço JDBC correspondente e as opções SSL indicadas pelo provedor.

As configurações existentes no projeto podem ser consultadas em `src/main/resources/` no backend. Prepare o esquema do banco de testes de acordo com os modelos JPA e a configuração de persistência do projeto antes de iniciar o servidor.

### 4. Execute o backend localmente (opcional)

No diretório do backend que contém o arquivo `pom.xml`, execute:

```bash
mvn spring-boot:run
```

Caso o repositório disponibilize o Maven Wrapper:

```bash
# Linux / macOS
./mvnw spring-boot:run

# Windows
mvnw.cmd spring-boot:run
```

A porta padrão do Spring Boot é 8080, caso não haja outra configuração.

Para utilizar o backend local, ajuste as URLs da API nos serviços Angular para o endereço do servidor em execução, por exemplo:

```text
http://localhost:8080/api/v1
```

> As versões das dependências e as configurações definitivas de execução devem ser consultadas no `package.json` e no `pom.xml` do projeto.

---

## Uso

### Primeiro acesso

1. Abra o aplicativo.
2. Acesse a tela de cadastro e crie uma conta.
3. Entre com seu e-mail e senha.
4. Configure sua localização no perfil, se desejar.
5. Explore as quadras disponíveis.

### Como alugar uma quadra

1. Pesquise a quadra desejada.
2. Consulte suas informações, fotografias, avaliações e preço.
3. Selecione **Alugar Quadra**.
4. Escolha a data e o horário disponíveis.
5. Selecione os equipamentos adicionais desejados.
6. Confira o valor total e envie a solicitação.
7. Aguarde a resposta do proprietário na conversa.
8. Consulte a situação da solicitação no histórico de aluguéis.

### Como disponibilizar uma quadra

1. Acesse **Conta → Minhas Quadras**.
2. Crie uma nova quadra.
3. Informe o endereço, modalidades esportivas, horários e preço.
4. Envie as fotografias e os documentos comprobatórios.
5. Cadastre os equipamentos, se houver.
6. Aguarde a aprovação de um moderador.
7. Gerencie os horários e as solicitações recebidas.

### Exemplo de cálculo de aluguel

| Item | Valor |
|---|---:|
| Aluguel da quadra (1 hora) | R$ 60,00 |
| Bola de basquete inclusa | R$ 0,00 |
| Bola profissional adicional | R$ 15,00 |
| Kit de coletes adicional | R$ 10,00 |
| **Total da solicitação** | **R$ 85,00** |

O valor é calculado pelo backend e registrado na solicitação, preservando os preços do momento da contratação mesmo que o proprietário altere os valores posteriormente.

---

## API

A comunicação entre o frontend e o backend ocorre por meio de uma API REST, utilizando HTTP e dados no formato JSON.

**URL base:**

```text
https://apiquadrafacil.onrender.com/api/v1
```

### Usuários

| Método | Endpoint | Descrição |
|---|---|---|
| POST | `/usuarios` | Cadastra um usuário |
| POST | `/usuarios/login` | Autentica o usuário |
| GET | `/usuarios/{id}` | Consulta um usuário pelo identificador |
| PUT | `/usuarios` | Atualiza um usuário |

#### Exemplo de autenticação

```json
{
  "email": "usuario@example.com",
  "senha": "sua_senha"
}
```

### Solicitações de aluguel

| Método | Endpoint | Descrição |
|---|---|---|
| POST | `/solicitacoes` | Envia uma solicitação de aluguel |
| GET | `/solicitacoes/{id}` | Consulta uma solicitação |
| PATCH | `/solicitacoes/{id}/aceitar` | Aceita uma solicitação |
| PATCH | `/solicitacoes/{id}/recusar` | Recusa uma solicitação |
| PATCH | `/solicitacoes/{id}/cancelar` | Cancela uma solicitação pendente |

#### Exemplo de resposta a uma solicitação

Corpo da requisição PATCH de aceite, recusa ou cancelamento:

```json
{
  "usuarioId": "identificador-do-usuario"
}
```

Os demais recursos da API abrangem quadras, fotografias, avaliações, disponibilidade, conversas, mensagens e favoritos. Os contratos completos de cada operação estão definidos nos controllers Java e nos services Angular.

---

## Arquitetura

O QuadraFácil segue uma arquitetura cliente-servidor, com separação entre apresentação, aplicação e persistência.

```mermaid
flowchart LR
    A["Frontend<br/>Ionic + Angular"] <-->|HTTPS / JSON| B["API REST<br/>Java + Spring Boot<br/>Render"]
    B <-->|JPA / Hibernate| C[("PostgreSQL<br/>Neon")]
    A --> D["ViaCEP"]
    A --> E["Google Maps"]
```

### Organização do código

A estrutura simplificada dos principais diretórios do frontend é:

```text
src/
├── app/
│   ├── model/                # Modelos TypeScript
│   ├── services/             # Comunicação com a API
│   ├── pages/
│   │   ├── login/            # Autenticação
│   │   ├── cadastro/         # Cadastro de usuários
│   │   ├── main/             # Página inicial
│   │   ├── pesquisar/        # Pesquisa e filtros
│   │   ├── conta/            # Menu da conta
│   │   ├── meu-perfil/       # Edição de perfil
│   │   ├── minhas-quadras/   # Quadras do proprietário
│   │   ├── criar-quadra/     # Cadastro de quadras
│   │   ├── editar-quadra/    # Edição de quadras
│   │   ├── quadra/           # Detalhes do estabelecimento
│   │   ├── disponibilidade/ # Consulta de horários e reservas
│   │   ├── comentar/         # Avaliações
│   │   ├── conversas/        # Lista de conversas
│   │   ├── conversa/         # Chat e solicitações
│   │   ├── historico-alugueis/
│   │   ├── quadras-pendentes/# Moderação
│   │   └── tabs/             # Navegação principal
│   └── app.routes.ts         # Rotas do aplicativo
└── theme/                    # Personalização visual
```

O backend está organizado nos seguintes pacotes:

```text
src/main/
├── java/br/cefetmg/quadrafacil/
│   ├── model/                # Entidades e estruturas de dados
│   ├── controller/           # Endpoints e operações da API
│   └── repository/           # Acesso aos dados via Spring Data JPA
└── resources/                # Configurações do backend
```

## Banco de dados

O PostgreSQL, hospedado no Neon, armazena 12 tabelas relacionadas às funcionalidades do sistema.

| Tabela | Finalidade |
|---|---|
| `usuario` | Cadastro, perfil, localização e papel do usuário |
| `quadra` | Informações e preços dos estabelecimentos |
| `quadra_esportes` | Modalidades esportivas da quadra |
| `foto_quadra` | Fotografias e documentos |
| `avaliacao` | Notas e comentários |
| `disponibilidade` | Registros de horários e disponibilidade |
| `conversa` | Conversas entre usuários |
| `mensagem` | Mensagens e referências às solicitações de aluguel |
| `solicitacao_aluguel` | Solicitações, situações e valores |
| `quadra_favorita` | Quadras favoritas de cada usuário |
| `equipamento` | Equipamentos disponibilizados pelas quadras |
| `equipamento_solicitacao` | Equipamentos e preços registrados na solicitação |

Os identificadores das principais entidades são UUIDs armazenados como texto, enquanto os valores monetários utilizam o tipo `NUMERIC` no PostgreSQL, associado ao `BigDecimal` no Java.

A documentação técnica do projeto inclui o diagrama de classes, o diagrama de casos de uso, o DER e o dicionário de dados.

---

## Regras de negócio

- Cada conta possui um endereço de e-mail único.
- Novas quadras aguardam aprovação de um moderador.
- O sistema tem como escopo quadras privadas e remuneradas.
- O cadastro de quadras exige fotografias e documentos comprobatórios.
- Cada usuário pode publicar uma avaliação por quadra.
- A reserva é solicitada por data e horário e depende de confirmação do proprietário.
- Os equipamentos adicionais são alugados juntamente com a quadra, e não separadamente.
- Equipamentos inclusos não acrescentam custo à reserva.
- O valor contratado é registrado na solicitação.
- O histórico permite consultar solicitações realizadas e recebidas.
- O sistema não processa pagamentos financeiros.

---

## Segurança e limitações

O projeto possui distinção entre usuários comuns e moderadores, validações de formulários e operações associadas aos participantes e proprietários. A API hospedada utiliza HTTPS.

Por se tratar de um projeto acadêmico, uma implantação comercial exigiria uma revisão adicional de segurança, incluindo armazenamento de senhas com hash seguro, autenticação por tokens ou sessões protegidas, autorização no backend e proteção de documentos privados. O README não pressupõe que esses mecanismos estejam implementados ou auditados.

Também não fazem parte do escopo atual:

- Pagamentos online.
- Aluguel independente de equipamentos.
- Controle individual de estoque dos equipamentos.

---

## Testes

Para verificar as principais funcionalidades, recomenda-se testar os seguintes fluxos com dados de teste:

- Cadastro, login e atualização de perfil.
- Cadastro de quadra, envio de documentos e aprovação por moderador.
- Pesquisa, filtros, favoritos e avaliações.
- Solicitação de aluguel com e sem equipamentos adicionais.
- Aceitação, recusa e cancelamento de solicitações.
- Consistência dos horários e dos valores registrados.
- Conversas e histórico de aluguéis de proprietários e locatários.

---

## Personalização

A interface utiliza os componentes do Ionic e estilos SCSS, com suporte aos temas claro e escuro. Os estilos globais e as variáveis de tema permitem manter a padronização das cores, formulários, botões e demais elementos visuais.

O protótipo inicial pode ser consultado no [Figma](https://www.figma.com/make/y2aq6FTOBKUp6sAlyAGDHR/Front-end-development?t=qwgRX2aoEXroFfkF-1).

---

## Contribuindo

1. Faça um fork do repositório.
2. Crie uma branch para a alteração:

```bash
git checkout -b feature/minha-melhoria
```

3. Realize o commit:

```bash
git commit -m "Adiciona melhoria ao QuadraFácil"
```

4. Envie a branch:

```bash
git push origin feature/minha-melhoria
```

5. Abra um Pull Request.

Mantenha o padrão de organização do código e não inclua credenciais, dados pessoais ou documentos reais nos commits.

## Reportar bugs

Relate problemas através das [Issues do GitHub](https://github.com/jords342/PP-Jordan_e_Lucas/issues), informando:

- Descrição do problema.
- Passos para reproduzi-lo.
- Comportamento esperado e comportamento observado.
- Capturas de tela, quando aplicáveis.
- Ambiente em que o problema ocorreu.

---

## Autores

- **Jordan Santos** — Desenvolvimento — [@jords342](https://github.com/jords342)
- **Lucas Fialho do Carmo** — Desenvolvimento

**Instituição:** Centro Federal de Educação Tecnológica de Minas Gerais — Campus Timóteo (CEFET-MG)  
**Curso:** Técnico em Desenvolvimento de Sistemas — DS3  
**Ano:** 2026

## Agradecimentos

Aos professores do CEFET-MG, Campus Timóteo, pela orientação durante o desenvolvimento do projeto, e às comunidades das tecnologias utilizadas na construção do QuadraFácil.

---

<div align="center">

**QuadraFácil — Mais esporte, menos complicação.**

[![Voltar ao topo](https://img.shields.io/badge/Voltar_ao_topo-2563EB?style=for-the-badge)](#quadrafácil)

</div>

Link da documentação: https://docs.google.com/document/d/1wAbA31GwUXPmZkpeGJ80aw0SsriVS3hiYyOGqwf6yI8/edit?usp=sharing
