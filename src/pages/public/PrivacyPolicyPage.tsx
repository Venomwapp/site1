import React from 'react';
import { Link } from 'react-router-dom';

export const PrivacyPolicyPage: React.FC = () => {
  return (
    <div className="dark min-h-screen bg-[#0f0f0c] text-[#edeee6]">
      <div className="mx-auto max-w-4xl px-6 py-12">
        {/* Back to Home Link */}
        <div className="mb-8">
          <Link
            to="/"
            className="inline-flex items-center text-[#c8e64c] hover:underline transition-all"
          >
            <svg
              className="w-5 h-5 mr-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M10 19l-7-7m0 0l7-7m-7 7h18"
              />
            </svg>
            Voltar para o início
          </Link>
        </div>

        {/* Header */}
        <header className="mb-12">
          <h1 className="font-heading text-4xl md:text-5xl font-bold mb-4">
            Política de Privacidade
          </h1>
          <p className="font-sans text-[#edeee6]/70 text-lg">
            Última atualização: 26 de março de 2026
          </p>
        </header>

        {/* Content */}
        <div className="font-sans space-y-10">
          {/* Introduction */}
          <section>
            <p className="text-[#edeee6]/90 leading-relaxed">
              A <strong>VenomW Tecnologia</strong>, inscrita no CNPJ sob o nº{' '}
              <strong>49.037.198/0001-77</strong>, está comprometida em proteger a privacidade
              e os dados pessoais de seus usuários, clientes e visitantes. Esta Política
              de Privacidade descreve como coletamos, usamos, armazenamos e protegemos
              suas informações pessoais, em conformidade com a Lei Geral de Proteção de
              Dados (LGPD - Lei nº 13.709/2018) e demais legislações aplicáveis.
            </p>
          </section>

          {/* Section 1: Data Collection */}
          <section>
            <h2 className="font-heading text-2xl md:text-3xl font-bold mb-4 text-[#c8e64c]">
              1. Coleta de Dados
            </h2>
            <div className="space-y-4 text-[#edeee6]/90 leading-relaxed">
              <p>
                Coletamos informações pessoais que você nos fornece voluntariamente ao:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Preencher formulários de contato em nosso site</li>
                <li>Solicitar orçamentos ou informações sobre nossos serviços</li>
                <li>Contratar nossos serviços de consultoria tecnológica</li>
                <li>Inscrever-se em nossa newsletter ou comunicações</li>
                <li>Interagir com nossos canais de atendimento</li>
              </ul>
              <p className="mt-4">
                Os dados pessoais coletados podem incluir, mas não se limitam a:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Nome completo</li>
                <li>Endereço de e-mail</li>
                <li>Número de telefone</li>
                <li>Nome da empresa e cargo</li>
                <li>Informações de navegação (cookies, endereço IP, navegador)</li>
                <li>Outras informações necessárias para a prestação de serviços</li>
              </ul>
            </div>
          </section>

          {/* Section 2: Data Usage */}
          <section>
            <h2 className="font-heading text-2xl md:text-3xl font-bold mb-4 text-[#c8e64c]">
              2. Uso dos Dados
            </h2>
            <div className="space-y-4 text-[#edeee6]/90 leading-relaxed">
              <p>Utilizamos seus dados pessoais para as seguintes finalidades:</p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  Prestação de serviços de consultoria tecnológica e desenvolvimento de
                  software
                </li>
                <li>Comunicação sobre projetos, propostas e serviços contratados</li>
                <li>
                  Envio de informações comerciais, novidades e conteúdo relevante (quando
                  autorizado)
                </li>
                <li>Análise e melhoria de nossos serviços e experiência do usuário</li>
                <li>Cumprimento de obrigações legais e regulatórias</li>
                <li>Prevenção de fraudes e garantia da segurança de nossos sistemas</li>
                <li>Resposta a solicitações, dúvidas e suporte ao cliente</li>
              </ul>
            </div>
          </section>

          {/* Section 3: Data Storage */}
          <section>
            <h2 className="font-heading text-2xl md:text-3xl font-bold mb-4 text-[#c8e64c]">
              3. Armazenamento e Segurança
            </h2>
            <div className="space-y-4 text-[#edeee6]/90 leading-relaxed">
              <p>
                A VenomW adota medidas técnicas e organizacionais adequadas para proteger
                seus dados pessoais contra acesso não autorizado, perda, destruição,
                alteração ou divulgação indevida. Isso inclui:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Criptografia de dados sensíveis</li>
                <li>Controles de acesso restrito a informações pessoais</li>
                <li>Monitoramento contínuo de segurança</li>
                <li>Armazenamento em servidores seguros e confiáveis</li>
                <li>Políticas internas de segurança da informação</li>
              </ul>
              <p className="mt-4">
                Seus dados serão armazenados pelo período necessário para cumprir as
                finalidades descritas nesta política, ou conforme exigido por lei. Após
                este período, os dados serão excluídos ou anonimizados de forma segura.
              </p>
            </div>
          </section>

          {/* Section 4: Data Sharing */}
          <section>
            <h2 className="font-heading text-2xl md:text-3xl font-bold mb-4 text-[#c8e64c]">
              4. Compartilhamento de Dados
            </h2>
            <div className="space-y-4 text-[#edeee6]/90 leading-relaxed">
              <p>
                A VenomW não vende, aluga ou comercializa seus dados pessoais. Podemos
                compartilhar suas informações apenas nas seguintes situações:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  Com prestadores de serviços terceirizados que nos auxiliam na operação
                  do negócio (hospedagem, ferramentas de marketing, sistemas de
                  pagamento), sob rígidos contratos de confidencialidade
                </li>
                <li>
                  Quando exigido por lei, ordem judicial ou autoridades competentes
                </li>
                <li>
                  Para proteger nossos direitos, privacidade, segurança ou propriedade,
                  bem como de nossos clientes e do público
                </li>
                <li>Com seu consentimento explícito para finalidades específicas</li>
              </ul>
            </div>
          </section>

          {/* Section 5: User Rights (LGPD) */}
          <section>
            <h2 className="font-heading text-2xl md:text-3xl font-bold mb-4 text-[#c8e64c]">
              5. Seus Direitos (LGPD)
            </h2>
            <div className="space-y-4 text-[#edeee6]/90 leading-relaxed">
              <p>
                De acordo com a LGPD, você possui os seguintes direitos em relação aos
                seus dados pessoais:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>Confirmação e acesso:</strong> Saber se tratamos seus dados e
                  acessá-los
                </li>
                <li>
                  <strong>Correção:</strong> Solicitar a correção de dados incompletos,
                  inexatos ou desatualizados
                </li>
                <li>
                  <strong>Anonimização, bloqueio ou eliminação:</strong> Solicitar a
                  anonimização, bloqueio ou eliminação de dados desnecessários, excessivos
                  ou tratados em desconformidade
                </li>
                <li>
                  <strong>Portabilidade:</strong> Solicitar a portabilidade de seus dados
                  a outro fornecedor
                </li>
                <li>
                  <strong>Eliminação:</strong> Solicitar a exclusão de dados tratados com
                  seu consentimento
                </li>
                <li>
                  <strong>Informação:</strong> Obter informações sobre as entidades com as
                  quais compartilhamos seus dados
                </li>
                <li>
                  <strong>Revogação do consentimento:</strong> Revogar o consentimento a
                  qualquer momento
                </li>
                <li>
                  <strong>Oposição:</strong> Opor-se ao tratamento realizado em
                  desconformidade com a lei
                </li>
              </ul>
              <p className="mt-4">
                Para exercer qualquer um desses direitos, entre em contato conosco através
                dos canais indicados na seção "Contato" desta política.
              </p>
            </div>
          </section>

          {/* Section 6: Cookies */}
          <section>
            <h2 className="font-heading text-2xl md:text-3xl font-bold mb-4 text-[#c8e64c]">
              6. Cookies e Tecnologias Similares
            </h2>
            <div className="space-y-4 text-[#edeee6]/90 leading-relaxed">
              <p>
                Utilizamos cookies e tecnologias similares para melhorar sua experiência
                em nosso site, analisar o tráfego e personalizar conteúdo. Cookies são
                pequenos arquivos de texto armazenados em seu dispositivo.
              </p>
              <p>Os cookies que utilizamos incluem:</p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>
                  <strong>Cookies essenciais:</strong> Necessários para o funcionamento
                  básico do site
                </li>
                <li>
                  <strong>Cookies de desempenho:</strong> Coletam informações sobre como
                  os visitantes usam o site
                </li>
                <li>
                  <strong>Cookies de funcionalidade:</strong> Permitem que o site lembre
                  suas preferências
                </li>
                <li>
                  <strong>Cookies de marketing:</strong> Usados para exibir anúncios
                  relevantes (quando aplicável)
                </li>
              </ul>
              <p className="mt-4">
                Você pode gerenciar ou desabilitar cookies através das configurações de
                seu navegador. No entanto, isso pode afetar a funcionalidade de nosso
                site.
              </p>
            </div>
          </section>

          {/* Section 7: Contact */}
          <section>
            <h2 className="font-heading text-2xl md:text-3xl font-bold mb-4 text-[#c8e64c]">
              7. Contato
            </h2>
            <div className="space-y-4 text-[#edeee6]/90 leading-relaxed">
              <p>
                Se você tiver dúvidas, solicitações ou preocupações sobre esta Política de
                Privacidade ou sobre o tratamento de seus dados pessoais, entre em contato
                conosco:
              </p>
              <div className="mt-4 p-6 bg-[#1a1a15] rounded-lg border border-[#c8e64c]/20">
                <p className="font-semibold">VenomW Tecnologia</p>
                <p className="mt-2">CNPJ: 49.037.198/0001-77</p>
                <p className="mt-2">
                  E-mail:{' '}
                  <a
                    href="mailto:contato@venomw.com"
                    className="text-[#c8e64c] hover:underline"
                  >
                    contato@venomw.com
                  </a>
                </p>
              </div>
            </div>
          </section>

          {/* Section 8: Changes */}
          <section>
            <h2 className="font-heading text-2xl md:text-3xl font-bold mb-4 text-[#c8e64c]">
              8. Alterações nesta Política
            </h2>
            <div className="space-y-4 text-[#edeee6]/90 leading-relaxed">
              <p>
                A VenomW reserva-se o direito de modificar esta Política de Privacidade a
                qualquer momento. Quando fizermos alterações significativas, notificaremos
                você através de nosso site ou por e-mail. Recomendamos que você revise
                esta política periodicamente para se manter informado sobre como protegemos
                seus dados.
              </p>
            </div>
          </section>
        </div>

        {/* Footer */}
        <footer className="mt-16 pt-8 border-t border-[#edeee6]/10">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-[#edeee6]/60">
            <p>© 2026 VenomW Tecnologia. Todos os direitos reservados.</p>
            <div className="flex gap-6">
              <Link to="/termos" className="hover:text-[#c8e64c] transition-colors">
                Termos de Uso
              </Link>
              <Link to="/" className="hover:text-[#c8e64c] transition-colors">
                Voltar ao Início
              </Link>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};
