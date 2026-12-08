import { useState, useEffect, type FormEvent } from 'react';
import { api, type Medication, type Intake, type Stats, type Status } from '../api';

// Сегодняшняя дата пользователя в формате ГГГГ-ММ-ДД
const today = () => {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

const formatDay = (day: string) => day.split('-').reverse().join('.');

const statusText: Record<Status, string> = { taken: 'Принято', skipped: 'Пропущено' };

export const MedicationsPage = () => {
  const [medications, setMedications] = useState<Medication[]>([]);
  const [intakes, setIntakes] = useState<Intake[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [name, setName] = useState('');
  const [dosage, setDosage] = useState('');
  const [time, setTime] = useState('');
  const [error, setError] = useState('');

  const load = async () => {
    const [m, i, s] = await Promise.all([api.medications(), api.intakes(), api.stats()]);
    setMedications(m);
    setIntakes(i);
    setStats(s);
  };

  // Выполняет действие, обновляет данные и показывает ошибку, если она есть
  const run = async (action: () => Promise<unknown>) => {
    try {
      await action();
      await load();
      setError('');
    } catch {
      setError('Не удалось связаться с сервером. Попробуйте ещё раз.');
    }
  };

  useEffect(() => {
    run(async () => {});
  }, []);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !dosage.trim() || !time) return;
    run(async () => {
      await api.add({ name, dosage, time });
      setName('');
      setDosage('');
      setTime('');
    });
  };

  const handleDelete = (m: Medication) => {
    if (confirm(`Удалить «${m.name}» вместе с историей приёма?`)) {
      run(() => api.remove(m.id));
    }
  };

  const todayStatus = (id: number) =>
    intakes.find((i) => i.medication_id === id && i.day === today())?.status;

  return (
    <main>
      <h1>МедТрекер</h1>
      <p className="subtitle">Контроль приёма лекарств</p>

      {error && <p className="error">{error}</p>}

      <section className="stats">
        <div><b>{stats?.adherence != null ? `${stats.adherence}%` : '—'}</b>соблюдение</div>
        <div><b>{stats?.taken ?? 0}</b>принято</div>
        <div><b>{stats?.skipped ?? 0}</b>пропущено</div>
      </section>

      <form onSubmit={handleSubmit}>
        <input placeholder="Лекарство" value={name} onChange={(e) => setName(e.target.value)} maxLength={100} required />
        <input placeholder="Дозировка (500 мг)" value={dosage} onChange={(e) => setDosage(e.target.value)} maxLength={50} required />
        <input type="time" aria-label="Время приёма" value={time} onChange={(e) => setTime(e.target.value)} required />
        <button type="submit" className="primary">Добавить</button>
      </form>

      <h2>Сегодня</h2>
      <div className="table">
        <table>
          <thead>
            <tr><th>Время</th><th>Лекарство</th><th>Дозировка</th><th>Отметка</th><th>Действие</th></tr>
          </thead>
          <tbody>
            {medications.map((m) => (
              <tr key={m.id}>
                <td>{m.time}</td>
                <td>{m.name}</td>
                <td>{m.dosage}</td>
                <td>
                  <button className={todayStatus(m.id) === 'taken' ? 'taken' : ''} onClick={() => run(() => api.mark(m.id, today(), 'taken'))}>Принял</button>{' '}
                  <button className={todayStatus(m.id) === 'skipped' ? 'skipped' : ''} onClick={() => run(() => api.mark(m.id, today(), 'skipped'))}>Пропустил</button>
                </td>
                <td><button className="delete" onClick={() => handleDelete(m)}>Удалить</button></td>
              </tr>
            ))}
            {medications.length === 0 && (
              <tr><td colSpan={5} className="empty">Пока нет лекарств. Добавьте первое!</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <h2>История</h2>
      <div className="table">
        <table>
          <thead>
            <tr><th>Дата</th><th>Лекарство</th><th>Статус</th></tr>
          </thead>
          <tbody>
            {intakes.map((i) => (
              <tr key={i.id}>
                <td>{formatDay(i.day)}</td>
                <td>{i.medication_name}</td>
                <td>{statusText[i.status]}</td>
              </tr>
            ))}
            {intakes.length === 0 && (
              <tr><td colSpan={3} className="empty">Отметок пока нет.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
};
