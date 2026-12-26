import { describe, expect, it } from "vitest";
import {
  accuracy,
  answerRound,
  createSession,
  nextRound,
  timeoutRound,
  useHint,
  type Session,
} from "../src/engine/game";

// ESP-14 (ISTQB 4.2.4): transição de estado da sessão do Deepfake
// Detetive. Modelo: rodada aguardando veredito -> respondida -> próxima
// rodada -> sessão encerrada, com dica e tempo esgotado como eventos
// laterais. Cobertura: 7 de 7 transições (responder certo, responder
// errado, usar dica, tempo esgotado, avançar, encerrar e as recusas de
// veredito inválido e de resposta após o fim).
describe("sessão do detetive como máquina de estados (ESP-14)", () => {
  it("percorre responder, avançar e encerrar sem pular rodada", () => {
    let session: Session = createSession("treino", 123);
    expect(session.finished).toBe(false);
    const total = session.rounds.length;
    expect(total).toBeGreaterThan(0);
    for (let i = 0; i < total; i += 1) {
      const current = session.rounds[session.index];
      if (!current) throw new Error("rodada sem caso");
      const result = answerRound(session, current.answer, 20);
      expect(result.correct).toBe(true);
      session = nextRound(result.session);
    }
    expect(session.finished).toBe(true);
    expect(session.correct).toBe(total);
    expect(accuracy(session)).toBe(1);
  });

  it("erro zera a sequência, dica marca a rodada e tempo esgotado não pontua", () => {
    let session = createSession("desafio", 9);
    const first = session.rounds[session.index];
    if (!first) throw new Error("rodada sem caso");
    session = useHint(session);
    expect(session.hintUsed).toBe(true);
    const wrong = first.answer === "real" ? "fake" : "real";
    const answered = answerRound(session, wrong, 25);
    expect(answered.correct).toBe(false);
    expect(answered.session.streak).toBe(0);
    const timedOut = timeoutRound(nextRound(answered.session));
    expect(timedOut.streak).toBe(0);
    expect(timedOut.answers[timedOut.index]).toBeNull();
  });

  it("transição inválida devolve a sessão intacta", () => {
    const session = createSession("treino", 5);
    const invalid = answerRound(session, "talvez" as never, 10);
    expect(invalid.session).toBe(session);
    expect(invalid.points).toBe(0);
    const finished: Session = { ...session, finished: true };
    expect(answerRound(finished, "real", 10).session).toBe(finished);
    expect(nextRound(finished)).toBe(finished);
    expect(useHint(finished)).toBe(finished);
  });
});
