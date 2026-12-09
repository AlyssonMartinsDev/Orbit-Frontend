import type { DocumentProduct } from "../../inventory/types/document-product.types";
import type { PaymentDetails } from "../../../shared/types/payment-details";
import type { DiscountType, LineItem, PricingMode } from "../../../shared/components/pricing/pricing";
import type { PaymentMethod } from "../services/payment.service";
import type {
    CustomFieldModule,
    CustomFieldPresetType,
    CustomFieldType,
} from "../../custom-fields/types/custom-field.types";


// ============================================================
// CLIENTE
// ============================================================

export interface WorkOrderClientRequest {
    custom_values?: WorkOrderCustomValueRequest[];
    id?: number;
    name?: string;
    phone?: string;
    email?: string;
    notes?: string;
}


export interface WorkOrderClientResponse {
    id: number;
    name: string;
    phone: string;
    email: string | null;
}


// ============================================================
// STATUS
// ============================================================

export type WorkOrderStatus =
    | "PENDENTE"
    | "EM_ANDAMENTO"
    | "FINALIZADO"
    | "CANCELADO";


export type PaymentStatus =
    | "PENDENTE"
    | "PAGO"
    | "PARCIAL"
    | "CANCELADO";


// ============================================================
// DADOS DA ORDEM
// ============================================================

export interface WorkOrderDataRequest {
    include_price?: boolean;
    discount_type?: DiscountType | null;
    discount_value?: string | null;
    payment_details?: PaymentDetails | null;
  payment_method?: PaymentMethod | null;
    pricing_mode?: PricingMode;
    items?: LineItem[];
    products?: DocumentProduct[];
    service_price?: string | null;
    products_total?: string;
    title: string;
    description?: string | null;
    status_service: WorkOrderStatus;
    price: number | string;
}


// ============================================================
// CUSTOM FIELDS
// ============================================================

export interface WorkOrderCustomValueRequest {
    field_definition_id: number;
    value: string | null;
}


export interface WorkOrderCustomValuesRequest {
    values: WorkOrderCustomValueRequest[];
}


/*
 * Definição do Custom Field devolvida junto
 * com os valores da Ordem de Serviço.
 *
 * module:
 * identifica a qual módulo o campo pertence.
 *
 * field_type:
 * identifica o tipo de dado armazenado.
 *
 * preset_type:
 * identifica comportamentos especiais do Orbit.
 *
 * Quando preset_type === null, o campo é comum
 * e seu comportamento depende apenas de field_type.
 */
export interface WorkOrderFieldDefinition {
    id: number;
    name: string;

    module: CustomFieldModule;

    field_type: CustomFieldType;

    preset_type:
    CustomFieldPresetType | null;

    required: boolean;
    required_quote: boolean;
    display_order: number;
    placeholder: string | null;
}


export interface WorkOrderCustomValue {
    id: number;
    work_order_id: number;
    value: string | null;

    field_definition:
    WorkOrderFieldDefinition;
}


// ============================================================
// CREATE
// ============================================================

export interface CreateWorkOrderRequest {
    request_id?: string;
    client: WorkOrderClientRequest;

    work_order: WorkOrderDataRequest;

    /*
     * Opcional porque uma OS pode ser criada
     * sem dados complementares.
     */
    custom_values?:
    WorkOrderCustomValuesRequest;
}


// ============================================================
// UPDATE
// ============================================================

export interface UpdateWorkOrderRequest {
    include_price?: boolean;
    discount_type?: DiscountType | null;
    discount_value?: string | null;
    payment_details?: PaymentDetails | null;
  payment_method?: PaymentMethod | null;
    custom_values?: WorkOrderCustomValuesRequest;
    pricing_mode?: PricingMode;
    items?: LineItem[];
    products?: DocumentProduct[];
    service_price?: string | null;
    products_total?: string;
    pricing_version?: number;
    title?: string;
    description?: string | null;
    status_service?: WorkOrderStatus;
    status_payment?: PaymentStatus;
    price?: number | string;
}


// ============================================================
// RESPONSE
// ============================================================

export interface WorkOrderResponse {
    include_price: boolean;
    discount_type: DiscountType | null;
    discount_value: string | null;
    subtotal: string;
    discount_amount: string;
    payment_details: PaymentDetails | null;
  payment_method: PaymentMethod | null;
    pricing_mode?: PricingMode;
    items?: LineItem[];
    products?: DocumentProduct[];
    service_price?: string | null;
    products_total?: string;
    pricing_version?: number;
    id: number;
    number: number;
    source_quote_id?: number | null;
    source_quote_number?: number | null;

    client:
    WorkOrderClientResponse;

    user_id: number;

    title: string;
    description: string | null;

    status_service:
    WorkOrderStatus;

    status_payment:
    PaymentStatus;

    custom_values:
    WorkOrderCustomValue[];

    price: string;

    finished_at:
    string | null;

    created_at: string;
    updated_at: string;
}


// ============================================================
// DETAILS
// ============================================================

export type WorkOrderDetailsResponse = WorkOrderResponse;


// ============================================================
// LISTAGEM
// ============================================================

/*
 * Representa cada Ordem de Serviço
 * exibida na página de acompanhamento.
 */
export interface WorkOrderListItem {
    include_price: boolean;
    payment_details: PaymentDetails | null;
  payment_method: PaymentMethod | null;
    id: number;
    number: number;

    client:
    WorkOrderClientResponse;

    title: string;

    status_service:
    WorkOrderStatus;

    status_payment:
    PaymentStatus;

    price: string;

    created_at: string;

    finished_at:
    string | null;
}


// ============================================================
// PAGINAÇÃO
// ============================================================

/*
 * Informações de paginação retornadas
 * pelo backend.
 */
export interface WorkOrderPagination {
    page: number;
    page_size: number;
    total: number;
    total_pages: number;
}


// ============================================================
// RESUMO DA LISTAGEM
// ============================================================

/*
 * Quantidades utilizadas nas abas
 * "Geral" e "Pendentes".
 */
export interface WorkOrderListSummary {
    all: number;
    pending: number;
}


// ============================================================
// RESPONSE PAGINADO
// ============================================================

/*
 * Estrutura completa retornada em "data"
 * pelo endpoint /work_orders/tracking.
 */
export interface WorkOrderPaginatedResponse {
    items:
    WorkOrderListItem[];

    pagination:
    WorkOrderPagination;

    summary:
    WorkOrderListSummary;
}
