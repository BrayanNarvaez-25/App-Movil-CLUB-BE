import { useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Award,
  CheckCircle2,
  Download,
  GraduationCap,
  Play,
  RotateCcw,
  Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { LOYALTY_CATEGORIES, TRAINING_MODULES } from '../data/seedData';
import type { TrainingModule } from '../types';

function fmt(n: number) {
  return n.toLocaleString('es-EC');
}

export function PointsHistoryView() {
  const { pointsSummary, movements } = useApp();
  const [filter, setFilter] = useState<'all' | 'earn' | 'redeem'>('all');

  const filtered = movements.filter((m) => {
    if (filter === 'earn') return m.points > 0;
    if (filter === 'redeem') return m.points < 0;
    return true;
  });

  return (
    <div className="space-y-5">
      {/* Resumen de fórmula */}
      <section className="be-slant-pattern-yellow rounded-[14px] bg-[#FDB71A] p-5 text-black sm:p-6">
        <p className="text-[13px] font-semibold text-black/75">
          Disponibles = Acumulados - Canjeados
        </p>
        <div className="mt-3 grid grid-cols-3 gap-3">
          <div>
            <p className="text-[12px] font-medium text-black/70">Acumulados</p>
            <p className="font-display text-[30px] font-extrabold leading-none text-black tabular-nums sm:text-[36px]">
              {fmt(pointsSummary.accumulated)}
            </p>
          </div>
          <div>
            <p className="text-[12px] font-medium text-black/70">Canjeados</p>
            <p className="font-display text-[30px] font-extrabold leading-none text-black tabular-nums sm:text-[36px]">
              {fmt(pointsSummary.redeemed)}
            </p>
          </div>
          <div>
            <p className="text-[12px] font-medium text-black/70">Disponibles</p>
            <p className="font-display text-[30px] font-extrabold leading-none text-black tabular-nums sm:text-[36px]">
              {fmt(pointsSummary.available)}
            </p>
          </div>
        </div>
        <p className="mt-3 text-[13px] font-medium text-black/80">
          Categoría actual: <span className="font-bold">{pointsSummary.category.name}</span>. Tu categoría depende de tus puntos acumulados y nunca baja al canjear.
        </p>
      </section>

      {/* Escala de categorías */}
      <section className="rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-5">
        <div className="flex items-center gap-2">
          <Award className="h-5 w-5 text-[#FDB71A]" strokeWidth={1.75} />
          <h2 className="font-display text-[22px] font-bold text-white">Categorías del programa</h2>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {LOYALTY_CATEGORIES.map((cat) => {
            const isCurrent = cat.id === pointsSummary.category.id;
            return (
              <div
                key={cat.id}
                className={`rounded-[10px] border p-3.5 ${
                  isCurrent ? 'border-[#FDB71A] bg-[#1C1C20]' : 'border-[#2A2A2F] bg-[#0B0B0D]'
                }`}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <p className="font-display text-[20px] font-bold text-white">{cat.name}</p>
                  {isCurrent && (
                    <span className="text-[11px] font-bold text-[#FDB71A]">Actual</span>
                  )}
                </div>
                <p className="mt-0.5 text-[12px] font-semibold text-[#C7C9C8] tabular-nums">
                  {cat.maxPoints
                    ? `${fmt(cat.minPoints)} – ${fmt(cat.maxPoints)} pts`
                    : `${fmt(cat.minPoints)} pts en adelante`}
                </p>
                <p className="mt-1.5 text-[12px] text-[#878A8F]">{cat.benefitNote}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Historial de movimientos */}
      <section className="rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-[22px] font-bold text-white">Historial</h2>
          <div className="flex gap-1 rounded-[8px] border border-[#2A2A2F] bg-[#0B0B0D] p-1">
            {(
              [
                ['all', 'Todos'],
                ['earn', 'Ingresos'],
                ['redeem', 'Canjes'],
              ] as const
            ).map(([val, lbl]) => (
              <button
                key={val}
                type="button"
                onClick={() => setFilter(val)}
                className={`min-h-[34px] rounded-[6px] px-3 text-[12px] font-semibold whitespace-nowrap ${
                  filter === val ? 'bg-[#EE3124] text-white' : 'text-[#878A8F] hover:text-white'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-3 divide-y divide-[#2A2A2F]">
          {filtered.map((m) => (
            <div key={m.id} className="flex items-center justify-between gap-3 py-3.5">
              <div className="flex min-w-0 items-center gap-3">
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                    m.points > 0 ? 'bg-[#15803D]/20 text-[#4ADE80]' : 'bg-[#EE3124]/20 text-[#FCA5A5]'
                  }`}
                >
                  {m.points > 0 ? (
                    <ArrowDownLeft className="h-4 w-4" strokeWidth={1.75} />
                  ) : (
                    <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-[14px] font-medium text-white">{m.description}</p>
                  <p className="text-[12px] text-[#878A8F] tabular-nums">
                    {m.date} · {m.reference}
                  </p>
                </div>
              </div>
              <span
                className={`font-display shrink-0 text-[22px] font-extrabold tabular-nums ${
                  m.points > 0 ? 'text-[#FDB71A]' : 'text-[#FCA5A5]'
                }`}
              >
                {m.points > 0 ? `+${fmt(m.points)}` : fmt(m.points)}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export function AcceleratorsView() {
  const { accelerators, navigate, setWarrantySubView } = useApp();

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-[28px] font-extrabold text-white">Aceleradores</h2>
        <p className="text-[13px] text-[#878A8F]">
          Multiplicadores temporales aplicados automáticamente al registrar garantías por QR.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {accelerators.map((acc) => (
          <article
            key={acc.id}
            className={`flex flex-col rounded-[14px] border p-5 ${
              acc.active
                ? 'be-slant-pattern-red border-[#EE3124] bg-[#121214]'
                : 'border-[#2A2A2F] bg-[#121214]'
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-[8px] ${
                  acc.active ? 'bg-[#EE3124] text-white' : 'bg-[#1C1C20] text-[#878A8F]'
                }`}
              >
                <Zap className="h-5 w-5" strokeWidth={1.75} />
              </div>
              <span
                className={`font-display text-[26px] font-extrabold leading-none tabular-nums ${
                  acc.active ? 'text-[#FDB71A]' : 'text-[#878A8F]'
                }`}
              >
                {acc.multiplier}x
              </span>
            </div>

            <p className={`mt-3 text-[12px] font-semibold ${acc.active ? 'text-[#FDB71A]' : 'text-[#878A8F]'}`}>
              {acc.active ? 'Activo este mes' : 'Informativo / Próximo'}
            </p>
            <h3 className="font-display mt-1 text-[24px] font-bold text-white">{acc.title}</h3>
            <p className="mt-2 text-[13px] leading-relaxed text-[#C7C9C8]">{acc.condition}</p>
            <p className="mt-3 text-[12px] text-[#878A8F]">{acc.validity}</p>

            {acc.active && (
              <button
                type="button"
                onClick={() => {
                  navigate('garantias');
                  setWarrantySubView('scanner');
                }}
                className="mt-auto min-h-[44px] w-full rounded-[8px] bg-[#EE3124] px-4 text-[14px] font-semibold text-white hover:bg-[#C9251A]"
                style={{ marginTop: '1.25rem' }}
              >
                Registrar garantía {acc.batteryType ?? ''}
              </button>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}

export function TrainingsView() {
  const { user, trainingProgress, markVideoWatched, submitExam, notify } = useApp();
  const [activeMod, setActiveMod] = useState<TrainingModule | null>(null);
  const [examStarted, setExamStarted] = useState(false);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [lastScore, setLastScore] = useState<number | null>(null);

  const handleDownloadCertificate = (mod: TrainingModule, score: number) => {
    const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="960" height="620" viewBox="0 0 960 620">
  <rect width="960" height="620" fill="#000000"/>
  <rect x="24" y="24" width="912" height="572" rx="14" fill="#121214" stroke="#FDB71A" stroke-width="3"/>
  <rect x="24" y="24" width="912" height="14" fill="#EE3124"/>
  <text x="480" y="130" text-anchor="middle" fill="#FDB71A" font-family="Barlow, Arial, sans-serif" font-size="18" font-weight="700">CLUB DE LA ENERGÍA · BATERÍAS ECUADOR</text>
  <text x="480" y="195" text-anchor="middle" fill="#FFFFFF" font-family="Barlow Condensed, Arial, sans-serif" font-size="48" font-weight="800">Certificado de Aprobación</text>
  <text x="480" y="265" text-anchor="middle" fill="#C7C9C8" font-family="Barlow, Arial, sans-serif" font-size="20">Se certifica que</text>
  <text x="480" y="320" text-anchor="middle" fill="#FFFFFF" font-family="Barlow Condensed, Arial, sans-serif" font-size="40" font-weight="800">${user.fullName}</text>
  <text x="480" y="360" text-anchor="middle" fill="#878A8F" font-family="Barlow, Arial, sans-serif" font-size="16">Cédula ${user.cedula} · ${user.store}</text>
  <text x="480" y="425" text-anchor="middle" fill="#C7C9C8" font-family="Barlow, Arial, sans-serif" font-size="18">aprobó la capacitación mensual (${mod.month}):</text>
  <text x="480" y="465" text-anchor="middle" fill="#FDB71A" font-family="Barlow, Arial, sans-serif" font-size="24" font-weight="700">${mod.title}</text>
  <text x="480" y="520" text-anchor="middle" fill="#FFFFFF" font-family="Barlow, Arial, sans-serif" font-size="16">Calificación obtenida: ${score}/10 · Fecha: 21/12/2026</text>
</svg>`;
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `certificado-${mod.id}.svg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    notify('Certificado descargado.', 'success');
  };

  if (activeMod) {
    const progress = trainingProgress[activeMod.id] ?? {
      moduleId: activeMod.id,
      videoWatched: false,
      attempts: 0,
      bestScore: null,
      passed: false,
    };
    const retriesLeft = Math.max(0, 2 - progress.attempts);
    const canTakeExam = !progress.passed && retriesLeft > 0;
    const answeredCount = Object.keys(answers).length;

    const handleGrade = () => {
      if (answeredCount < activeMod.questions.length) {
        notify('Responde las 10 preguntas antes de calificar.', 'warning');
        return;
      }
      let correct = 0;
      activeMod.questions.forEach((q) => {
        if (answers[q.id] === q.correctIndex) correct += 1;
      });
      setLastScore(correct);
      submitExam(activeMod.id, correct);
      setExamStarted(false);
    };

    return (
      <div className="space-y-5">
        <button
          type="button"
          onClick={() => {
            setActiveMod(null);
            setExamStarted(false);
            setAnswers({});
            setLastScore(null);
          }}
          className="min-h-[44px] rounded-[8px] border border-[#2A2A2F] bg-[#121214] px-4 text-[14px] font-medium text-white hover:bg-[#1C1C20]"
        >
          Volver a capacitaciones
        </button>

        <section className="rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-5">
          <p className="text-[12px] font-semibold text-[#FDB71A]">
            {activeMod.month} · Duración {activeMod.duration} · No otorga puntos
          </p>
          <h2 className="font-display mt-1 text-[30px] font-extrabold text-white">
            {activeMod.title}
          </h2>
          <p className="mt-2 text-[14px] text-[#C7C9C8]">{activeMod.summary}</p>

          {/* Reproductor de video simulado */}
          <div className="be-slant-pattern mt-5 flex aspect-video max-h-[300px] w-full flex-col items-center justify-center rounded-[12px] border border-[#2A2A2F] bg-black p-6 text-center">
            <button
              type="button"
              onClick={() => {
                markVideoWatched(activeMod.id);
                notify('Video de capacitación completado.', 'success');
              }}
              className="flex h-16 w-16 items-center justify-center rounded-full bg-[#EE3124] text-white transition-transform hover:scale-105"
              aria-label="Reproducir video simulado"
            >
              <Play className="ml-1 h-7 w-7" strokeWidth={1.75} />
            </button>
            <p className="mt-3 text-[14px] font-semibold text-white">
              {progress.videoWatched ? 'Video visto' : 'Toca para simular reproducción completa'}
            </p>
            <p className="mt-1 text-[12px] text-[#878A8F]">
              Requisito previo para rendir la evaluación de 10 preguntas
            </p>
          </div>

          <ul className="mt-4 space-y-1.5 text-[13px] text-[#C7C9C8]">
            {activeMod.keyPoints.map((kp) => (
              <li key={kp} className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#FDB71A]" strokeWidth={1.75} />
                <span>{kp}</span>
              </li>
            ))}
          </ul>

          {/* Estado del examen */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#2A2A2F] pt-4">
            <div className="text-[13px] text-[#C7C9C8]">
              <p>
                Intentos usados: <span className="font-bold text-white tabular-nums">{progress.attempts} / 2</span>{' '}
                (1 examen + 1 reintento)
              </p>
              {progress.bestScore !== null && (
                <p className="mt-0.5">
                  Mejor nota: <span className="font-bold text-[#FDB71A] tabular-nums">{progress.bestScore}/10</span>
                </p>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {progress.passed && (
                <button
                  type="button"
                  onClick={() => handleDownloadCertificate(activeMod, progress.bestScore ?? 10)}
                  className="flex min-h-[44px] items-center gap-2 rounded-[8px] bg-[#FDB71A] px-5 text-[14px] font-semibold text-black hover:bg-[#e5a616]"
                >
                  <Download className="h-4 w-4" strokeWidth={1.75} />
                  <span>Descargar certificado</span>
                </button>
              )}

              {canTakeExam && !examStarted && (
                <button
                  type="button"
                  disabled={!progress.videoWatched}
                  onClick={() => {
                    setAnswers({});
                    setLastScore(null);
                    setExamStarted(true);
                  }}
                  className="flex min-h-[44px] items-center gap-2 rounded-[8px] bg-[#EE3124] px-5 text-[14px] font-semibold text-white hover:bg-[#C9251A] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {progress.attempts > 0 ? (
                    <RotateCcw className="h-4 w-4" strokeWidth={1.75} />
                  ) : (
                    <GraduationCap className="h-4 w-4" strokeWidth={1.75} />
                  )}
                  <span>{progress.attempts > 0 ? 'Usar reintento' : 'Iniciar examen (10 preguntas)'}</span>
                </button>
              )}
            </div>
          </div>

          {lastScore !== null && (
            <div
              className={`mt-4 rounded-[8px] border px-4 py-3 text-[14px] ${
                lastScore >= 7
                  ? 'border-[#15803D] bg-[#15803D]/15 text-[#86EFAC]'
                  : 'border-[#B45309] bg-[#B45309]/15 text-[#FDE68A]'
              }`}
            >
              Último resultado: <span className="font-bold tabular-nums">{lastScore}/10</span>.{' '}
              {lastScore >= 7 ? 'Aprobado.' : retriesLeft > 0 ? 'Tienes 1 reintento disponible.' : 'No quedan reintentos disponibles.'}
            </div>
          )}
        </section>

        {/* Examen de 10 preguntas */}
        {examStarted && (
          <section className="space-y-4 rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-[24px] font-bold text-white">
                Evaluación (aprobación mínima 7/10)
              </h3>
              <span className="text-[13px] font-semibold text-[#FDB71A] tabular-nums">
                {answeredCount} / 10
              </span>
            </div>

            {activeMod.questions.map((q, idx) => (
              <div key={q.id} className="rounded-[10px] border border-[#2A2A2F] bg-[#0B0B0D] p-4">
                <p className="text-[14px] font-semibold text-white">
                  {idx + 1}. {q.question}
                </p>
                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {q.options.map((opt, optIdx) => {
                    const selected = answers[q.id] === optIdx;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                        className={`min-h-[42px] rounded-[8px] border px-3 py-2 text-left text-[13px] transition-colors ${
                          selected
                            ? 'border-[#FDB71A] bg-[#FDB71A]/15 font-semibold text-white'
                            : 'border-[#2A2A2F] bg-[#1C1C20] text-[#C7C9C8] hover:border-[#878A8F]'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={handleGrade}
              className="min-h-[48px] w-full rounded-[8px] bg-[#EE3124] px-6 text-[16px] font-semibold text-white hover:bg-[#C9251A]"
            >
              Calificar examen
            </button>
          </section>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-[28px] font-extrabold text-white">Capacitaciones</h2>
        <p className="text-[13px] text-[#878A8F]">
          Una capacitación mensual con examen de 10 preguntas y certificado descargable. No otorgan puntos.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {TRAINING_MODULES.map((mod) => {
          const prog = trainingProgress[mod.id];
          return (
            <article
              key={mod.id}
              className="flex flex-col rounded-[14px] border border-[#2A2A2F] bg-[#121214] p-5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-[8px] bg-[#1C1C20] text-[#FDB71A]">
                  <GraduationCap className="h-5 w-5" strokeWidth={1.75} />
                </div>
                <span className="text-[12px] font-semibold text-[#878A8F]">{mod.duration}</span>
              </div>

              <p className="mt-3 text-[12px] font-semibold text-[#FDB71A]">{mod.month}</p>
              <h3 className="font-display mt-1 text-[23px] font-bold leading-tight text-white">
                {mod.title}
              </h3>
              <p className="mt-2 text-[13px] text-[#C7C9C8]">{mod.summary}</p>

              <div className="mt-4 flex items-center justify-between text-[12px]">
                <span className={prog?.passed ? 'font-semibold text-[#4ADE80]' : 'text-[#878A8F]'}>
                  {prog?.passed
                    ? `Aprobada (${prog.bestScore}/10)`
                    : prog?.attempts
                      ? `En curso (${prog.attempts}/2 intentos)`
                      : 'Pendiente'}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setActiveMod(mod)}
                className="mt-4 min-h-[44px] w-full rounded-[8px] bg-[#EE3124] px-4 text-[14px] font-semibold text-white hover:bg-[#C9251A]"
              >
                {prog?.passed ? 'Ver certificado' : 'Abrir capacitación'}
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
}
