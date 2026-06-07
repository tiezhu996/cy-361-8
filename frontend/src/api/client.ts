import { API_BASE_URL } from "../constants/app";
import type { OverviewResponse, BlacklistStats, BlacklistItem } from "../types";

export async function fetchOverview(): Promise<OverviewResponse> {
  const response = await fetch(`${API_BASE_URL}/overview`, {
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(`Overview request failed: ${response.status}`);
  }

  return response.json() as Promise<OverviewResponse>;
}

export async function fetchBlacklistStats(): Promise<BlacklistStats> {
  const response = await fetch(`${API_BASE_URL}/blacklist/stats`, {
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(`Blacklist stats request failed: ${response.status}`);
  }

  return response.json() as Promise<BlacklistStats>;
}

export async function checkUserBlacklist(userId: number): Promise<{
  user_id: number;
  is_blacklisted: boolean;
  record: BlacklistItem | null;
}> {
  const response = await fetch(`${API_BASE_URL}/blacklist/check/${userId}`, {
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(`Check blacklist request failed: ${response.status}`);
  }

  return response.json();
}

export async function liftUserBlacklist(
  userId: number,
  liftedBy: number,
  liftReason?: string,
): Promise<BlacklistItem> {
  const response = await fetch(`${API_BASE_URL}/blacklist/user/${userId}/lift`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      lifted_by: liftedBy,
      lift_reason: liftReason || "管理员手动移除",
    }),
  });

  if (!response.ok) {
    throw new Error(`Lift blacklist request failed: ${response.status}`);
  }

  return response.json() as Promise<BlacklistItem>;
}

export async function createViolation(
  userId: number,
  reservationId: number,
  violationType: string,
  description?: string,
) {
  const response = await fetch(`${API_BASE_URL}/violations`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      user_id: userId,
      reservation_id: reservationId,
      violation_type: violationType,
      description,
    }),
  });

  if (!response.ok) {
    throw new Error(`Create violation request failed: ${response.status}`);
  }

  return response.json();
}

export async function createReservation(data: {
  user_id: number;
  equipment_id: number;
  equipment_name: string;
  start_time: Date;
  end_time: Date;
}) {
  const response = await fetch(`${API_BASE_URL}/reservations`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(
      error.message || `Reservation request failed: ${response.status}`,
    );
  }

  return response.json();
}
