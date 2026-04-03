import React from 'react';
import { Link } from 'react-router-dom';

export function TermsOfUsePage() {
  return (
    <div className="dark min-h-screen bg-[#0f0f0c] text-[#edeee6]">
      <div className="mx-auto max-w-4xl px-6 py-12">
        {/* Back to Home Link */}
        <div className="mb-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-[#c8e64c] hover:underline transition-all"
          >
            <svg
              className="w-4 h-4"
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
            Voltar para Home
          </Link>
        </div>

        {/* Header */}
        <header className="mb-12">
          <h1 className="font-heading text-4xl md:text-5xl font-bold mb-4">
            Termos de Uso
          </h1>
          <p className="text-[#edeee6]/60 font-sans">
            Última atualização: 26 de março de 2026
          </p>
        </header>

        {/* Content */}
        <div className="space-y-8 font-sans">
          {/* Section 1 */}
          <section>
            <h2 className="font-heading text-2xl font-semibold mb-4 text-[#c8e64c]">
              1. Aceitação dos Termos
            </h2>
            <p className="text-[#edeee6]/80 leading-relaxed mb-3">
              Ao acessar e utilizar os serviços da VenomW Tecnologia, CNPJ 49.037.198/0001-77,
              você concorda em cumprir e estar vinculado aos presentes Termos de Uso.
              Se você não concorda com qualquer parte destes termos, não deve utilizar
              nossos serviços.
            </p>
            <p className="text-[#edeee6]/80 leading-relaxed">
              Reservamo-nos o direito de modificar estes termos a qualquer momento.
              As alterações entrarão em vigor imediatamente após sua publicação em
              nosso site. O uso continuado dos serviços após tais modificações
              constitui sua aceitação dos novos termos.
            </p>
          </section>

          {/* Section 2 */}
          <section>
            <h2 className="font-heading text-2xl font-semibold mb-4 text-[#c8e64c]">
              2. Descrição dos Serviços
            </h2>
            <p className="text-[#edeee6]/80 leading-relaxed mb-3">
              A VenomW é uma consultoria de tecnologia especializada em soluções
              inovadoras e personalizadas para empresas. Nossos serviços incluem,
              mas não se limitam a:
            </p>
            <ul className="list-disc list-inside space-y-2 text-[#edeee6]/80 ml-4">
              <li>Desenvolvimento de software e aplicações personalizadas</li>
              <li>Consultoria em transformação digital</li>
              <li>Implementação de soluções com inteligência artificial</li>
              <li>Automação de processos empresariais</li>
              <li>Análise de dados e business intelligence</li>
              <li>Desenvolvimento de chatbots e assistentes virtuais</li>
              <li>Otimização de sistemas e infraestrutura tecnológica</li>
            </ul>
            <p className="text-[#edeee6]/80 leading-relaxed mt-3">
              Os serviços específicos, escopo, prazos e valores serão definidos
              em contratos ou propostas comerciais individuais.
            </p>
          </section>

          {/* Section 3 */}
          <section>
            <h2 className="font-heading text-2xl font-semibold mb-4 text-[#c8e64c]">
              3. Obrigações do Usuário
            </h2>
            <p className="text-[#edeee6]/80 leading-relaxed mb-3">
              Ao utilizar nossos serviços, você se compromete a:
            </p>
            <ul className="list-disc list-inside space-y-2 text-[#edeee6]/80 ml-4">
              <li>Fornecer informações verdadeiras, precisas e atualizadas</li>
              <li>Manter a confidencialidade de suas credenciais de acesso</li>
              <li>Não utilizar os serviços para fins ilegais ou não autorizados</li>
              <li>Respeitar todos os direitos de propriedade intelectual</li>
              <li>Não tentar interferir, hackear ou comprometer a segurança dos sistemas</li>
              <li>Cumprir todas as leis e regulamentos aplicáveis</li>
              <li>Notificar imediatamente sobre qualquer uso não autorizado de sua conta</li>
            </ul>
          </section>

          {/* Section 4 */}
          <section>
            <h2 className="font-heading text-2xl font-semibold mb-4 text-[#c8e64c]">
              4. Propriedade Intelectual
            </h2>
            <p className="text-[#edeee6]/80 leading-relaxed mb-3">
              Todo o conteúdo, incluindo mas não limitado a textos, gráficos, logotipos,
              ícones, imagens, clipes de áudio, downloads digitais, compilações de dados
              e software, é de propriedade da VenomW Tecnologia ou de seus fornecedores
              de conteúdo e está protegido pelas leis brasileiras e internacionais de
              direitos autorais.
            </p>
            <p className="text-[#edeee6]/80 leading-relaxed mb-3">
              Os direitos de propriedade intelectual sobre soluções desenvolvidas pela
              VenomW serão estabelecidos nos contratos específicos de cada projeto,
              podendo variar conforme o acordo comercial.
            </p>
            <p className="text-[#edeee6]/80 leading-relaxed">
              É proibida a reprodução, distribuição, modificação ou criação de trabalhos
              derivados sem autorização expressa por escrito da VenomW Tecnologia.
            </p>
          </section>

          {/* Section 5 */}
          <section>
            <h2 className="font-heading text-2xl font-semibold mb-4 text-[#c8e64c]">
              5. Limitação de Responsabilidade
            </h2>
            <p className="text-[#edeee6]/80 leading-relaxed mb-3">
              A VenomW se esforça para fornecer serviços de alta qualidade, porém:
            </p>
            <ul className="list-disc list-inside space-y-2 text-[#edeee6]/80 ml-4">
              <li>
                Os serviços são fornecidos "como estão" e "conforme disponíveis",
                sem garantias de qualquer tipo, expressas ou implícitas
              </li>
              <li>
                Não garantimos que os serviços serão ininterruptos, livres de erros
                ou completamente seguros
              </li>
              <li>
                Não nos responsabilizamos por danos indiretos, incidentais, especiais,
                consequenciais ou punitivos
              </li>
              <li>
                Nossa responsabilidade total não excederá o valor pago pelos serviços
                nos últimos 12 meses
              </li>
            </ul>
            <p className="text-[#edeee6]/80 leading-relaxed mt-3">
              Algumas jurisdições não permitem a exclusão de certas garantias ou
              limitação de responsabilidade, portanto algumas das limitações acima
              podem não se aplicar a você.
            </p>
          </section>

          {/* Section 6 */}
          <section>
            <h2 className="font-heading text-2xl font-semibold mb-4 text-[#c8e64c]">
              6. Rescisão
            </h2>
            <p className="text-[#edeee6]/80 leading-relaxed mb-3">
              Reservamo-nos o direito de suspender ou encerrar seu acesso aos nossos
              serviços a qualquer momento, sem aviso prévio, por conduta que viole
              estes Termos de Uso ou seja prejudicial a outros usuários, a nós ou a
              terceiros, ou por qualquer outro motivo.
            </p>
            <p className="text-[#edeee6]/80 leading-relaxed">
              Você pode encerrar o uso de nossos serviços a qualquer momento. As
              condições de rescisão de contratos específicos serão regidas pelos
              termos estabelecidos em cada acordo comercial.
            </p>
          </section>

          {/* Section 7 */}
          <section>
            <h2 className="font-heading text-2xl font-semibold mb-4 text-[#c8e64c]">
              7. Lei Aplicável
            </h2>
            <p className="text-[#edeee6]/80 leading-relaxed">
              Estes Termos de Uso serão regidos e interpretados de acordo com as leis
              da República Federativa do Brasil. Quaisquer disputas decorrentes destes
              termos serão submetidas à jurisdição exclusiva dos tribunais brasileiros,
              com foro na comarca da sede da VenomW Tecnologia.
            </p>
          </section>

          {/* Section 8 */}
          <section>
            <h2 className="font-heading text-2xl font-semibold mb-4 text-[#c8e64c]">
              8. Contato
            </h2>
            <p className="text-[#edeee6]/80 leading-relaxed mb-3">
              Se você tiver dúvidas sobre estes Termos de Uso, entre em contato conosco:
            </p>
            <div className="text-[#edeee6]/80 space-y-1">
              <p>
                <strong className="text-[#c8e64c]">Empresa:</strong> VenomW Tecnologia
              </p>
              <p>
                <strong className="text-[#c8e64c]">CNPJ:</strong> 49.037.198/0001-77
              </p>
              <p>
                <strong className="text-[#c8e64c]">E-mail:</strong>{' '}
                <a
                  href="mailto:contato@venomw.com"
                  className="text-[#c8e64c] hover:underline"
                >
                  contato@venomw.com
                </a>
              </p>
            </div>
          </section>
        </div>

        {/* Footer */}
        <footer className="mt-16 pt-8 border-t border-[#edeee6]/10">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-[#edeee6]/60">
            <p>&copy; 2026 VenomW Tecnologia. Todos os direitos reservados.</p>
            <div className="flex gap-6">
              <Link
                to="/privacidade"
                className="hover:text-[#c8e64c] transition-colors"
              >
                Política de Privacidade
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
}
