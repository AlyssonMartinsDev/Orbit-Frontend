import type { ApiResponse } from "../../../shared/types/api.types";
import type {
  PaymentStatus,
  WorkOrderStatus,
} from "../../work-orders/types/work-order.types";

/* ===========================
 * Dashboard Cards
 * =========================== */

export interface DashboardCards {
  total_clients: number;
  open_work_orders: number;
  finished_work_orders: number;
}

/* ===========================
 * Dashboard Financial
 * =========================== */

export interface DashboardFinancial {
  payment_reviews_pending?: number;
  current_month_revenue: number | string;
  pending_payments: number | string;
  average_ticket: number | string;
  completion_rate: number;
}

/* ===========================
 * Recent Work Orders
 * =========================== */

export interface DashboardRecentWorkOrder {
  include_price: boolean;
  id: number;
  number: number;
  client_name: string;
  title: string;
  status_service: WorkOrderStatus;
  status_payment: PaymentStatus;
  price: number;
  created_at: string;
}

/* ===========================
 * Dashboard Summary
 * =========================== */

export interface DashboardSummary {
  cards: DashboardCards;
  financial: DashboardFinancial;
  recent_work_orders: DashboardRecentWorkOrder[];
}

/* ===========================
 * API Response
 * =========================== */

export type DashboardSummaryResponse =
  ApiResponse<DashboardSummary>;
