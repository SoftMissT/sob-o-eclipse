import { Shield, X } from 'lucide-react';
import { useEffect, useRef } from 'react';

interface PrivacyPolicyModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export function PrivacyPolicyModal({ isOpen, onClose }: PrivacyPolicyModalProps) {
    const closeRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        if (!isOpen) return;
        closeRef.current?.focus();
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    return (
        <div
            role="presentation"
            className="fixed inset-0 z-50 bg-chapter-black/85 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={(event) => {
                if (event.target === event.currentTarget) onClose();
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="privacy-policy-title"
                className="editorial-frame w-full max-w-2xl max-h-[85vh] overflow-y-auto p-6 space-y-5 shadow-2xl"
            >
                <div className="flex items-start justify-between gap-4 pb-3 border-b border-[#1E2434]">
                    <div className="space-y-1">
                        <p className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-[#C69C4D]">
                            <Shield className="size-3.5 text-[#DC2626]" aria-hidden="true" />
                            <span>LGPD · Lei nº 13.709/2018 · Versão 1.0</span>
                        </p>
                        <h2
                            id="privacy-policy-title"
                            className="font-serif text-xl sm:text-2xl text-[#ECEAE4]"
                        >
                            Política de Privacidade e Proteção de Dados
                        </h2>
                    </div>
                    <button
                        ref={closeRef}
                        type="button"
                        onClick={onClose}
                        aria-label="Fechar Política de Privacidade"
                        className="p-1.5 rounded-xs border border-[#263046] text-[#9CA3B4] hover:text-[#ECEAE4] hover:border-[#C69C4D]"
                    >
                        <X className="size-4" aria-hidden="true" />
                    </button>
                </div>

                <div className="space-y-4 text-xs sm:text-sm text-[#CBD5E1] leading-relaxed">
                    <section className="space-y-1">
                        <h3 className="font-mono text-[11px] uppercase tracking-wider text-[#C69C4D]">
                            1. Controlador e Público-Alvo (18+)
                        </h3>
                        <p>
                            O portal <strong>Sob o Eclipse</strong> é operado sob regime de Agente
                            de Tratamento de Pequeno Porte (ATPP, Resolução CD/ANPD nº 2/2022) para
                            gestão de campanhas e mesas de RPG. O acesso autenticado é destinado
                            exclusivamente a <strong>maiores de 18 anos</strong> em mesas
                            controladas pelo Mestre.
                        </p>
                    </section>

                    <section className="space-y-1">
                        <h3 className="font-mono text-[11px] uppercase tracking-wider text-[#C69C4D]">
                            2. Dados Pessoais Tratados e Finalidade (Art. 9º, I)
                        </h3>
                        <ul className="list-disc pl-5 space-y-1">
                            <li>
                                <strong>Login via Discord OAuth</strong>: identificador Discord,
                                nome de exibição, handle, avatar e e-mail (quando autorizado no
                                Discord), usados exclusivamente para autenticar sua conta e
                                vincular suas fichas atribuídas pelo Mestre.
                            </li>
                            <li>
                                <strong>Código Alfanumérico Único</strong> (
                                <span className="font-mono text-[#ECEAE4]">SOE-XXXX-XXXX</span>):
                                identificador interno irrepetível para gestão segura do cadastro.
                            </li>
                            <li>
                                <strong>Fichas e Diário de Sessão</strong>: técnicas, inventário e
                                anotações que você registra em sua ficha, acessíveis apenas a você e
                                ao Mestre da campanha (protegidos por Row Level Security).
                            </li>
                            <li>
                                <strong>Armazenamento local</strong>: preferências técnicas em{' '}
                                <span className="font-mono">localStorage</span>. O site{' '}
                                <strong>não usa cookies de rastreamento, anúncios ou analytics</strong>.
                            </li>
                        </ul>
                    </section>

                    <section className="space-y-1">
                        <h3 className="font-mono text-[11px] uppercase tracking-wider text-[#C69C4D]">
                            3. Bases Legais (Art. 7º)
                        </h3>
                        <p>
                            Tratamos seus dados com base na <strong>execução de contrato ou
                            procedimentos preliminares</strong> (Art. 7º, V) para disponibilizar o
                            acesso às mesas e fichas, e no <strong>legítimo interesse</strong>{' '}
                            (Art. 7º, IX) estritamente para segurança de acesso, prevenção de
                            fraudes e integridade das permissões do Mestre.
                        </p>
                    </section>

                    <section className="space-y-1">
                        <h3 className="font-mono text-[11px] uppercase tracking-wider text-[#C69C4D]">
                            4. Operadores e Transferência Internacional (Arts. 33 e 39)
                        </h3>
                        <p>
                            A infraestrutura opera com <strong>Supabase Inc.</strong> (banco de
                            dados e autenticação em região EUA), <strong>Vercel Inc.</strong>{' '}
                            (hospedagem estática) e <strong>Discord Inc.</strong> (provedor de
                            identidade OAuth2). Os dados são transmitidos com criptografia TLS e
                            protegidos por controle de acesso no servidor.
                        </p>
                    </section>

                    <section className="space-y-1">
                        <h3 className="font-mono text-[11px] uppercase tracking-wider text-[#C69C4D]">
                            5. Seus Direitos (Art. 18) e Autoatendimento
                        </h3>
                        <p>
                            Você pode exercer seus direitos de confirmação, acesso, correção,
                            portabilidade e eliminação diretamente no menu da sua conta conectada
                            (botões <strong>Exportar meus dados (JSON)</strong> e{' '}
                            <strong>Excluir minha conta</strong>) ou pelo canal do titular abaixo.
                            Prazos ATPP (Res. CD/ANPD nº 2/2022, Art. 14): até 15 dias para
                            declaração simplificada e até 30 dias para declaração completa.
                        </p>
                    </section>

                    <section className="space-y-1">
                        <h3 className="font-mono text-[11px] uppercase tracking-wider text-[#C69C4D]">
                            6. Retenção e Exclusão (Arts. 15 e 16)
                        </h3>
                        <p>
                            Seus dados permanecem ativos enquanto você mantiver sua conta nas mesas
                            do universo Sob o Eclipse. Ao solicitar a exclusão da conta, seu perfil,
                            fichas e diário são removidos imediatamente do banco de dados (mantendo
                            apenas o código alfanumérico sem vínculo pessoal para impedir reuso).
                        </p>
                    </section>

                    <section className="p-3.5 rounded-xs border border-[#C69C4D]/40 bg-[#C69C4D]/10 space-y-1">
                        <h3 className="font-mono text-[11px] uppercase tracking-wider text-[#C69C4D]">
                            7. Canal de Comunicação com o Titular (Res. 2/2022, Art. 11, § 1º)
                        </h3>
                        <p className="text-xs text-[#ECEAE4]">
                            Para dúvidas, solicitações LGPD ou exercício de direitos de titular,
                            entre em contato diretamente com o Controlador pelo e-mail{' '}
                            <a
                                href="mailto:softmisstt@gmail.com"
                                className="font-mono text-[#C69C4D] underline underline-offset-4 hover:text-[#ECEAE4]"
                            >
                                softmisstt@gmail.com
                            </a>{' '}
                            ou pelo Discord oficial da campanha.
                        </p>
                    </section>
                </div>

                <div className="pt-3 border-t border-[#1E2434] flex justify-end">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2 rounded-xs bg-[#DC2626] hover:bg-[#B91C1C] font-mono text-[11px] uppercase tracking-wider text-white transition-colors"
                    >
                        Entendi
                    </button>
                </div>
            </div>
        </div>
    );
}
