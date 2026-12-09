import { DocumentItemsSummary } from "../../../shared/components/pricing/DocumentItemsSummary";
import { PaymentDetailsSummary } from "../../../shared/components/form/PaymentDetailsSummary";
import { formatPaymentMethod } from "../services/payment.service";
import { appliesTo } from "../../custom-fields/types/custom-field.types";
import { formatCurrency, formatDateTime as formatDate, formatDate as formatCustomDate } from "../../../shared/utils/format";
import { formatPhone } from "../../../shared/utils/phone";
import { useWorkOrder } from "../hooks/useWorkOrder";
import { RequestError } from "../../../shared/components/feedback/RequestError";
import { Link, useNavigate, useParams } from "react-router-dom";
import { WorkOrderPdfExport } from "../components/WorkOrderPdfExport";
import { FollowupPanel } from "../../followups/components/FollowupPanel";
import { WorkOrderPayments } from "../components/WorkOrderPayments";
import { WorkOrderAttachments } from "../components/WorkOrderAttachments";

import {
    ArrowLeft,
    CalendarDays,
    CheckCircle2,
    CircleDollarSign,
    ClipboardList,
    CreditCard,
    ExternalLink,
    FileText,
    Hash,
    Link as LinkIcon,
    Mail,
    Phone,
    UserRound,
    Wrench,
} from "lucide-react";


import { Loading } from "../../../shared/components/loading";
import { WhatsAppButton } from "../../../shared/buttons/WhatsAppButton";


import type {
    CustomFieldDefinitionSimpleResponse,
} from "../../custom-fields/types/custom-field.types";


// ============================================================
// COMPONENTE
// ============================================================

export function WorkOrderDetailsPage() {

    const { id } = useParams();

    const navigate = useNavigate();


    // ========================================================
    // ESTADO
    // ========================================================

    const { data: workOrder, isLoading, error, refresh } = useWorkOrder(id);

    if (error) return <RequestError message={error} onRetry={refresh} />;


    // ========================================================
    // LOADING
    // ========================================================

    if (isLoading) {

        return (
            <Loading message="Carregando ordem de serviço..." />
        );
    }


    // ========================================================
    // NÃO ENCONTRADA
    // ========================================================

    if (!workOrder) {

        return (
            <section
                className="
                    flex
                    min-h-[420px]
                    w-full
                    items-center
                    justify-center
                    rounded-2xl
                    border border-[#16345c]/30
                    bg-[radial-gradient(circle_at_top_right,_rgba(37,131,255,0.08),_transparent_30%),linear-gradient(135deg,_#051020_0%,_#010b1b_55%,_#031126_100%)]
                    px-5
                    py-10
                    shadow-[0_20px_60px_rgba(0,0,0,0.22)]
                "
            >

                <div className="text-center">

                    <div
                        className="
                            mx-auto
                            flex
                            h-12
                            w-12
                            items-center
                            justify-center
                            rounded-xl
                            border border-[#16345c]/30
                            bg-[#07182d]
                            text-[#56657d]
                        "
                    >

                        <ClipboardList
                            size={22}
                            strokeWidth={1.7}
                        />

                    </div>


                    <h2
                        className="
                            mt-4
                            text-xl
                            font-semibold
                            text-[#f8fafc]
                        "
                    >
                        Ordem de serviço não encontrada
                    </h2>


                    <p
                        className="
                            mt-2
                            text-sm
                            text-[#8290a8]
                        "
                    >
                        Não foi possível localizar a ordem solicitada.
                    </p>

                </div>

            </section>
        );
    }


    // ========================================================
    // FORMATADORES
    // ========================================================







    /*
     * Datas de Custom Fields normalmente chegam
     * no formato YYYY-MM-DD.
     *
     * Adicionamos horário local para evitar que
     * o fuso altere o dia exibido.
     */






    // ========================================================
    // STATUS
    // ========================================================

    const isServiceFinished =
        workOrder.status_service ===
        "FINALIZADO";


    const isPaymentPaid =
        workOrder.status_payment ===
        "PAGO";


    // ========================================================
    // ÍCONE DO CUSTOM FIELD
    // ========================================================

    const renderCustomFieldIcon = (
        definition:
            CustomFieldDefinitionSimpleResponse
    ) => {

        // ----------------------------------------------------
        // PRESETS
        // ----------------------------------------------------

        if (
            definition.preset_type ===
            "WHATSAPP" ||
            definition.preset_type ===
            "PHONE"
        ) {

            return (
                <Phone
                    size={17}
                    strokeWidth={1.8}
                />
            );
        }


        if (
            definition.preset_type ===
            "EMAIL"
        ) {

            return (
                <Mail
                    size={17}
                    strokeWidth={1.8}
                />
            );
        }


        if (
            definition.preset_type ===
            "URL"
        ) {

            return (
                <LinkIcon
                    size={17}
                    strokeWidth={1.8}
                />
            );
        }


        // ----------------------------------------------------
        // CAMPOS COMUNS
        // ----------------------------------------------------

        if (
            definition.field_type ===
            "NUMBER"
        ) {

            return (
                <Hash
                    size={17}
                    strokeWidth={1.8}
                />
            );
        }


        if (
            definition.field_type ===
            "DATE"
        ) {

            return (
                <CalendarDays
                    size={17}
                    strokeWidth={1.8}
                />
            );
        }


        if (
            definition.field_type ===
            "BOOLEAN"
        ) {

            return (
                <CheckCircle2
                    size={17}
                    strokeWidth={1.8}
                />
            );
        }


        return (
            <FileText
                size={17}
                strokeWidth={1.8}
            />
        );
    };


    // ========================================================
    // VALOR DO CUSTOM FIELD
    // ========================================================

    const renderCustomFieldValue = (
        definition:
            CustomFieldDefinitionSimpleResponse,
        value: string | null
    ) => {

        // ----------------------------------------------------
        // SEM VALOR
        // ----------------------------------------------------

        if (
            value === null ||
            value.trim() === ""
        ) {

            return (
                <span className="text-[#56657d]">
                    Não informado
                </span>
            );
        }


        // ----------------------------------------------------
        // PRESET: WHATSAPP
        // ----------------------------------------------------

        /*
         * Esta é a regra importante:
         *
         * somente preset_type === "WHATSAPP"
         * recebe o botão do WhatsApp.
         *
         * O nome do campo e o field_type não
         * interferem nessa decisão.
         */

        if (
            definition.preset_type ===
            "WHATSAPP"
        ) {

            return (
                <div
                    className="
                        flex
                        items-center
                        gap-2
                    "
                >

                    <span>
                        {formatPhone(value)}
                    </span>


                    <WhatsAppButton
                        phone={value}
                    />

                </div>
            );
        }


        // ----------------------------------------------------
        // PRESET: PHONE
        // ----------------------------------------------------

        /*
         * PHONE é apenas telefone.
         *
         * Não recebe botão do WhatsApp.
         */

        if (
            definition.preset_type ===
            "PHONE"
        ) {

            return (
                <span>
                    {formatPhone(value)}
                </span>
            );
        }


        // ----------------------------------------------------
        // PRESET: EMAIL
        // ----------------------------------------------------

        if (
            definition.preset_type ===
            "EMAIL"
        ) {

            return (
                <a
                    href={`mailto:${value}`}
                    className="
                        inline-flex
                        items-center
                        gap-2
                        text-[#3692ff]
                        transition-colors
                        hover:text-[#2583ff]
                    "
                >

                    <span
                        className="
                            break-all
                        "
                    >
                        {value}
                    </span>


                    <ExternalLink
                        size={14}
                        strokeWidth={1.8}
                        className="
                            shrink-0
                        "
                    />

                </a>
            );
        }


        // ----------------------------------------------------
        // PRESET: URL
        // ----------------------------------------------------

        if (
            definition.preset_type ===
            "URL"
        ) {

            const url =
                /^https?:\/\//i.test(
                    value
                )

                    ? value

                    : `https://${value}`;


            return (
                <a
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    className="
                        inline-flex
                        max-w-full
                        items-center
                        gap-2
                        text-[#3692ff]
                        transition-colors
                        hover:text-[#2583ff]
                    "
                >

                    <span
                        className="
                            break-all
                        "
                    >
                        {value}
                    </span>


                    <ExternalLink
                        size={14}
                        strokeWidth={1.8}
                        className="
                            shrink-0
                        "
                    />

                </a>
            );
        }


        // ----------------------------------------------------
        // CAMPO COMUM: DATE
        // ----------------------------------------------------

        if (
            definition.field_type ===
            "DATE"
        ) {

            return (
                <span>
                    {formatCustomDate(
                        value
                    )}
                </span>
            );
        }


        // ----------------------------------------------------
        // CAMPO COMUM: BOOLEAN
        // ----------------------------------------------------

        if (
            definition.field_type ===
            "BOOLEAN"
        ) {

            const isTrue =
                value === "true";


            return (
                <span
                    className={`
                        inline-flex
                        rounded-lg
                        border
                        px-2.5
                        py-1
                        text-xs
                        font-medium

                        ${isTrue

                            ? `
                                    border-emerald-500/20
                                    bg-emerald-500/10
                                    text-emerald-400
                                `

                            : `
                                    border-[#16345c]/35
                                    bg-[#07182d]
                                    text-[#a7b4c8]
                                `
                        }
                    `}
                >
                    {isTrue
                        ? "Sim"
                        : "Não"}
                </span>
            );
        }


        // ----------------------------------------------------
        // TEXT / NUMBER
        // ----------------------------------------------------

        return (
            <span
                className="
                    whitespace-pre-wrap
                    break-words
                "
            >
                {value}
            </span>
        );
    };


    // ========================================================
    // CUSTOM VALUES DA ORDEM
    // ========================================================

    /*
     * O backend já devolve a definição junto
     * com cada valor da Ordem de Serviço.
     *
     * Ainda assim mantemos a proteção de módulo
     * para que a tela nunca interprete um campo
     * de CLIENT como sendo da OS.
     */

    const workOrderCustomValues =
        workOrder.custom_values
            ?.filter(
                (customField) =>
                    appliesTo(customField.field_definition.module, "WORK_ORDER")
            )
            .sort(
                (a, b) =>
                    a.field_definition
                        .display_order -
                    b.field_definition
                        .display_order
            ) ?? [];


    // ========================================================
    // RENDER
    // ========================================================

    return (
        <section
            className="
                w-full
                rounded-2xl
                border border-[#16345c]/30
                bg-[radial-gradient(circle_at_top_right,_rgba(37,131,255,0.10),_transparent_30%),linear-gradient(135deg,_#051020_0%,_#010b1b_55%,_#031126_100%)]
                px-5
                py-6
                shadow-[0_20px_60px_rgba(0,0,0,0.22)]
                sm:px-6
                lg:px-8
            "
        >

            {/* =================================================
                VOLTAR
            ================================================= */}

            <button
                type="button"
                onClick={() =>
                    navigate(-1)
                }
                className="
                    inline-flex
                    items-center
                    gap-2
                    rounded-lg
                    px-2
                    py-1.5
                    text-sm
                    font-medium
                    text-[#8290a8]
                    transition-all
                    duration-200

                    hover:bg-[#07182d]/60
                    hover:text-[#f8fafc]
                "
            >

                <ArrowLeft
                    size={17}
                    strokeWidth={1.8}
                />

                Voltar

            </button>


            {/* =================================================
                HEADER
            ================================================= */}

            <header className="mt-6">

                <div
                    className="
                        flex
                        items-center
                        gap-3
                    "
                >

                    <div
                        className="
                            flex
                            h-10
                            w-10
                            shrink-0
                            items-center
                            justify-center
                            rounded-xl
                            border border-[#2583ff]/15
                            bg-[#2583ff]/10
                            text-[#3692ff]
                            shadow-[0_0_20px_rgba(37,131,255,0.08)]
                        "
                    >

                        <ClipboardList
                            size={20}
                            strokeWidth={1.8}
                        />

                    </div>


                    <div>

                        <p
                            className="
                                text-xs
                                font-medium
                                uppercase
                                tracking-[0.22em]
                                text-[#3692ff]
                            "
                        >
                            Ordem de serviço #{workOrder.number}
                        </p>


                        <h1
                            className="
                                mt-1
                                text-3xl
                                font-semibold
                                tracking-tight
                                text-[#f8fafc]
                                sm:text-4xl
                            "
                        >
                            {workOrder.title}
                        </h1>

                    </div>

                </div>


                <p
                    className="
                        mt-3
                        max-w-2xl
                        text-sm
                        leading-6
                        text-[#8290a8]
                    "
                >
                    Visualize todas as informações vinculadas a esta ordem de serviço.
                </p>

                <div className="mt-5">
                    {workOrder.source_quote_id && (
                        <Link className="mb-4 block text-sm text-blue-300 underline" to={`/quotes/${workOrder.source_quote_id}`}>
                            Ver orçamento de origem #{workOrder.source_quote_number ?? workOrder.source_quote_id}
                        </Link>
                    )}
                    <WorkOrderPdfExport key={`pdf:${workOrder.id}`} orderId={workOrder.id} orderNumber={workOrder.number} />
                    <a href="#anexos" className="mt-3 inline-flex min-h-11 items-center rounded-xl border border-[#24436b] px-4 py-2 text-sm text-blue-200 hover:bg-blue-500/10">
                        Fotos e anexos
                    </a>
                </div>
            </header>


            {/* =================================================
                DADOS PRINCIPAIS
            ================================================= */}

            <section
                className="
                    mt-8
                    overflow-hidden
                    rounded-2xl
                    border border-[#16345c]/35
                    bg-[#051020]/70
                    shadow-[0_16px_45px_rgba(0,0,0,0.14)]
                "
            >

                {/* HEADER */}

                <div
                    className="
                        flex
                        items-center
                        gap-3
                        border-b
                        border-[#16345c]/25
                        px-5
                        py-5
                        sm:px-6
                    "
                >

                    <div
                        className="
                            flex
                            h-10
                            w-10
                            items-center
                            justify-center
                            rounded-xl
                            bg-[#2583ff]/10
                            text-[#3692ff]
                        "
                    >

                        <Wrench
                            size={19}
                            strokeWidth={1.8}
                        />

                    </div>


                    <div>

                        <h2
                            className="
                                text-lg
                                font-semibold
                                text-[#f8fafc]
                            "
                        >
                            Informações da ordem
                        </h2>


                        <p
                            className="
                                mt-1
                                text-sm
                                text-[#8290a8]
                            "
                        >
                            Dados principais do serviço.
                        </p>

                    </div>

                </div>


                {/* CONTEÚDO */}

                <div className="p-5 sm:p-6">

                    <div
                        className="
                            grid
                            gap-4
                            md:grid-cols-2
                        "
                    >

                        {/* CLIENTE */}

                        <div
                            className="
                                flex
                                items-center
                                gap-4
                                rounded-xl
                                border border-[#16345c]/25
                                bg-[#010b1b]/35
                                p-4
                            "
                        >

                            <div
                                className="
                                    flex
                                    h-9
                                    w-9
                                    shrink-0
                                    items-center
                                    justify-center
                                    rounded-lg
                                    bg-[#2583ff]/10
                                    text-[#3692ff]
                                "
                            >

                                <UserRound
                                    size={17}
                                    strokeWidth={1.8}
                                />

                            </div>


                            <div className="min-w-0">

                                <p
                                    className="
                                        text-xs
                                        text-[#56657d]
                                    "
                                >
                                    Cliente
                                </p>


                                <Link
                                    to={`/clients/${workOrder.client.id}/details`}
                                    className="
                                        mt-1
                                        truncate
                                        text-sm
                                        font-medium
                                        text-[#f8fafc]
                                        underline-offset-4
                                        hover:text-[#70b4ff]
                                        hover:underline
                                    "
                                >
                                    {workOrder.client.name}
                                </Link>

                            </div>

                        </div>


                        {/* CONTATO */}

                        <div className="flex items-center gap-4 rounded-xl border border-[#16345c]/25 bg-[#010b1b]/35 p-4">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#2583ff]/10 text-[#3692ff]">
                                <Phone size={17} strokeWidth={1.8} />
                            </div>
                            <div className="min-w-0 flex-1">
                                <p className="text-xs text-[#56657d]">Contato</p>
                                <p className="mt-1 truncate text-sm font-medium text-[#f8fafc]">
                                    {workOrder.client.phone ? formatPhone(workOrder.client.phone) : "Não informado"}
                                </p>
                            </div>
                            {workOrder.client.phone && <WhatsAppButton phone={workOrder.client.phone} />}
                        </div>


                        {/* VALOR */}

                        <div
                            className="
                                flex
                                items-center
                                gap-4
                                rounded-xl
                                border border-[#16345c]/25
                                bg-[#010b1b]/35
                                p-4
                            "
                        >

                            <div
                                className="
                                    flex
                                    h-9
                                    w-9
                                    shrink-0
                                    items-center
                                    justify-center
                                    rounded-lg
                                    bg-[#2583ff]/10
                                    text-[#3692ff]
                                "
                            >

                                <CircleDollarSign
                                    size={17}
                                    strokeWidth={1.8}
                                />

                            </div>


                            <div>

                                <p
                                    className="
                                        text-xs
                                        text-[#56657d]
                                    "
                                >
                                    Valor
                                </p>


                                <p
                                    className="
                                        mt-1
                                        text-sm
                                        font-semibold
                                        text-[#f8fafc]
                                    "
                                >
                                    {workOrder.include_price ? formatCurrency(Number(workOrder.price)) : "Valor não informado"}
                                </p>

                            </div>

                        </div>


                        {/* STATUS SERVIÇO */}

                        <div
                            className="
                                rounded-xl
                                border border-[#16345c]/25
                                bg-[#010b1b]/35
                                p-4
                            "
                        >

                            <div
                                className="
                                    flex
                                    items-center
                                    gap-2
                                "
                            >

                                <Wrench
                                    size={15}
                                    className="text-[#56657d]"
                                />


                                <p
                                    className="
                                        text-xs
                                        text-[#56657d]
                                    "
                                >
                                    Status do serviço
                                </p>

                            </div>


                            <span
                                className={`
                                    mt-3
                                    inline-flex
                                    rounded-lg
                                    border
                                    px-2.5
                                    py-1.5
                                    text-xs
                                    font-medium

                                    ${isServiceFinished

                                        ? `
                                                border-[#2583ff]/20
                                                bg-[#2583ff]/10
                                                text-[#3692ff]
                                            `

                                        : `
                                                border-[#16345c]/35
                                                bg-[#07182d]
                                                text-[#a7b4c8]
                                            `
                                    }
                                `}
                            >
                                {workOrder.status_service}
                            </span>

                        </div>


                        {/* STATUS PAGAMENTO */}

                        <div
                            className="
                                rounded-xl
                                border border-[#16345c]/25
                                bg-[#010b1b]/35
                                p-4
                            "
                        >

                            <div
                                className="
                                    flex
                                    items-center
                                    gap-2
                                "
                            >

                                <CreditCard
                                    size={15}
                                    className="text-[#56657d]"
                                />


                                <p
                                    className="
                                        text-xs
                                        text-[#56657d]
                                    "
                                >
                                    Status do pagamento
                                </p>

                            </div>


                            <span
                                className={`
                                    mt-3
                                    inline-flex
                                    rounded-lg
                                    border
                                    px-2.5
                                    py-1.5
                                    text-xs
                                    font-medium

                                    ${isPaymentPaid

                                        ? `
                                                border-emerald-500/20
                                                bg-emerald-500/10
                                                text-emerald-400
                                            `

                                        : `
                                                border-amber-500/20
                                                bg-amber-500/[0.07]
                                                text-amber-300
                                            `
                                    }
                                `}
                            >
                                {workOrder.include_price ? workOrder.status_payment : "Não informado"}
                            </span>
                            <dl className="mt-4 text-sm">
                                <dt className="text-[#8290a8]">Método de pagamento</dt>
                                <dd className="mt-1 break-words text-[#f8fafc]">{formatPaymentMethod(workOrder.payment_method)}</dd>
                            </dl>
                            <PaymentDetailsSummary method={workOrder.payment_method} details={workOrder.payment_details} />

                        </div>

                    </div>

                </div>

            </section>


            {/* =================================================
                DESCRIÇÃO
            ================================================= */}

            {workOrder.description?.trim() && <section
                className="
                    mt-6
                    rounded-2xl
                    border border-[#16345c]/35
                    bg-[#051020]/70
                    p-5
                    sm:p-6
                "
            >

                <div
                    className="
                        flex
                        items-center
                        gap-3
                    "
                >

                    <div
                        className="
                            flex
                            h-9
                            w-9
                            items-center
                            justify-center
                            rounded-lg
                            bg-[#2583ff]/10
                            text-[#3692ff]
                        "
                    >

                        <FileText
                            size={17}
                            strokeWidth={1.8}
                        />

                    </div>


                    <div>

                        <h2
                            className="
                                text-lg
                                font-semibold
                                text-[#f8fafc]
                            "
                        >
                            Descrição
                        </h2>


                        <p
                            className="
                                mt-1
                                text-sm
                                text-[#8290a8]
                            "
                        >
                            Detalhes informados sobre o serviço.
                        </p>

                    </div>

                </div>


                <div
                    className="
                        mt-5
                        rounded-xl
                        border border-[#16345c]/25
                        bg-[#010b1b]/35
                        p-4
                    "
                >

                    <p
                        className="
                            whitespace-pre-wrap
                            text-sm
                            leading-7
                            text-[#a7b4c8]
                        "
                    >
                        {workOrder.description}
                    </p>

                </div>

            </section>}


            <DocumentItemsSummary items={workOrder.items ?? []} products={workOrder.products ?? []} servicePrice={workOrder.service_price ?? workOrder.price} total={workOrder.price} order showPrices={workOrder.include_price} subtotal={workOrder.subtotal} discountAmount={workOrder.discount_amount} discountType={workOrder.discount_type} discountValue={workOrder.discount_value} />
            <FollowupPanel key={`followup:${workOrder.id}:${workOrder.status_service}`} orderId={workOrder.id} />
            <WorkOrderAttachments key={`attachments:${workOrder.id}`} orderId={workOrder.id} />
            {workOrder.include_price && <WorkOrderPayments key={workOrder.id} orderId={workOrder.id} canceled={workOrder.status_service === "CANCELADO"} onChanged={refresh} />}

            {/* =================================================
                DADOS COMPLEMENTARES
            ================================================= */}

            <section
                className="
                    mt-6
                    rounded-2xl
                    border border-[#16345c]/35
                    bg-[#051020]/70
                    p-5
                    sm:p-6
                "
            >

                {/* HEADER */}

                <div
                    className="
                        flex
                        items-center
                        gap-3
                    "
                >

                    <div
                        className="
                            flex
                            h-9
                            w-9
                            items-center
                            justify-center
                            rounded-lg
                            bg-[#2583ff]/10
                            text-[#3692ff]
                        "
                    >

                        <ClipboardList
                            size={17}
                            strokeWidth={1.8}
                        />

                    </div>


                    <div>

                        <h2
                            className="
                                text-lg
                                font-semibold
                                text-[#f8fafc]
                            "
                        >
                            Dados complementares
                        </h2>


                        <p
                            className="
                                mt-1
                                text-sm
                                text-[#8290a8]
                            "
                        >
                            Informações adicionais vinculadas à ordem de serviço.
                        </p>

                    </div>

                </div>


                {/* CUSTOM FIELDS */}

                <div
                    className="
                        mt-5
                        grid
                        gap-4
                        md:grid-cols-2
                    "
                >

                    {workOrderCustomValues.length >
                        0 ? (

                        workOrderCustomValues.map(
                            (customField) => (

                                <div
                                    key={
                                        customField.id
                                    }
                                    className="
                                        rounded-xl
                                        border border-[#16345c]/25
                                        bg-[#010b1b]/35
                                        p-4
                                    "
                                >

                                    {/* CABEÇALHO DO CAMPO */}

                                    <div
                                        className="
                                            flex
                                            items-center
                                            gap-2
                                        "
                                    >

                                        <span
                                            className="
                                                text-[#56657d]
                                            "
                                        >
                                            {renderCustomFieldIcon(
                                                customField
                                                    .field_definition
                                            )}
                                        </span>


                                        <p
                                            className="
                                                text-xs
                                                font-medium
                                                uppercase
                                                tracking-[0.12em]
                                                text-[#56657d]
                                            "
                                        >
                                            {
                                                customField
                                                    .field_definition
                                                    .name
                                            }
                                        </p>

                                    </div>


                                    {/* VALOR */}

                                    <div
                                        className="
                                            mt-3
                                            text-sm
                                            font-medium
                                            text-[#f8fafc]
                                        "
                                    >
                                        {renderCustomFieldValue(
                                            customField
                                                .field_definition,

                                            customField.value
                                        )}
                                    </div>

                                </div>
                            )
                        )

                    ) : (

                        <div
                            className="
                                flex
                                min-h-32
                                items-center
                                justify-center
                                rounded-xl
                                border
                                border-dashed
                                border-[#16345c]/40
                                bg-[#010b1b]/25
                                p-6
                                text-center
                                md:col-span-2
                            "
                        >

                            <div>

                                <ClipboardList
                                    size={23}
                                    strokeWidth={1.5}
                                    className="
                                        mx-auto
                                        text-[#56657d]
                                    "
                                />


                                <p
                                    className="
                                        mt-3
                                        text-sm
                                        text-[#8290a8]
                                    "
                                >
                                    Nenhum dado complementar cadastrado.
                                </p>

                            </div>

                        </div>
                    )}

                </div>

            </section>


            {/* =================================================
                DATA DE CRIAÇÃO
            ================================================= */}

            <div
                className="
                    mt-6
                    flex
                    items-center
                    gap-3
                    border-t
                    border-[#16345c]/25
                    pt-5
                    text-xs
                    text-[#56657d]
                "
            >

                <CalendarDays
                    size={15}
                    strokeWidth={1.8}
                />


                <span>
                    Ordem criada em{" "}
                    {formatDate(
                        workOrder.created_at
                    )}
                </span>

            </div>

        </section>
    );
}
