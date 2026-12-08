export interface Medication {
  id: number;
  name: string;
  dosage: string;
  time: string;
}

export type Status = 'taken' | 'skipped';

export interface Intake {
  id: number;
  medication_id: number;
  medication_name: string;
  day: string;
  status: Status;
}

export interface Stats {
  taken: number;
  skipped: number;
  adherence: number | null;
}

const request = async <T>(path: string, method = 'GET', body?: unknown): Promise<T> => {
  const res = await fetch(`/api${path}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) throw new Error(`Ошибка сервера: ${res.status}`);
  return res.json();
};

export const api = {
  medications: () => request<Medication[]>('/medications'),
  intakes: () => request<Intake[]>('/intakes'),
  stats: () => request<Stats>('/stats'),
  add: (data: Omit<Medication, 'id'>) => request<Medication>('/medications', 'POST', data),
  remove: (id: number) => request(`/medications/${id}`, 'DELETE'),
  mark: (id: number, day: string, status: Status) =>
    request(`/medications/${id}/intake`, 'PUT', { day, status }),
};
