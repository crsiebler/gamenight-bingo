import { SnapshotSchema, type Snapshot, type ActiveLobbyEvent } from "@gamenight-bingo/contracts";
export function validateSnapshot(snapshot: Snapshot): Snapshot | null {
  const parsed = SnapshotSchema.safeParse(snapshot);
  return parsed.success ? parsed.data : null;
}

function mergeAppendOnlyMarks(current: Snapshot | null, next: Snapshot): Snapshot | null {
  if (current === null || current.ownCard?.id !== next.ownCard?.id) return validateSnapshot(next);
  const markIds = new Set(next.ownMarks.map(({ id }) => id));
  const markedBalls = new Set(next.ownMarks.map(({ ball }) => ball));
  const retained = current.ownMarks.filter(
    ({ id, ball }) => !markIds.has(id) && !markedBalls.has(ball),
  );
  return validateSnapshot({ ...next, ownMarks: [...next.ownMarks, ...retained] });
}

export function applyLobbyEvent(snapshot: Snapshot, event: ActiveLobbyEvent): Snapshot | null {
  if (event.type === "call") {
    if (
      snapshot.round === null ||
      event.call.roundId !== snapshot.round.id ||
      event.call.position !== snapshot.calls.length + 1 ||
      snapshot.calls.some(({ id, ball }) => id === event.call.id || ball === event.call.ball)
    ) {
      return null;
    }
    return validateSnapshot({
      ...snapshot,
      generatedAt: event.occurredAt,
      lastEventSequence: event.eventSequence,
      calls: [...snapshot.calls, event.call],
      timer: snapshot.timer?.kind === "automatic-call" ? null : snapshot.timer,
    });
  }

  if (event.type === "presence") {
    const prior = snapshot.participants.find(({ id }) => id === event.presence.participantId);
    if (prior === undefined || event.presence.generation < prior.presence.generation) return null;
    const participants = snapshot.participants.map((participant) =>
      participant.id === event.presence.participantId
        ? { ...participant, presence: event.presence }
        : participant,
    );
    return validateSnapshot({
      ...snapshot,
      generatedAt: event.occurredAt,
      lastEventSequence: event.eventSequence,
      participants,
      self:
        snapshot.self.id === event.presence.participantId
          ? { ...snapshot.self, presence: event.presence }
          : snapshot.self,
    });
  }

  if (event.type === "configuration") return null;

  if (snapshot.round === null) return null;
  if (event.type === "stage" || event.type === "round-end") {
    if (event.round.id !== snapshot.round.id) return null;
    return validateSnapshot({
      ...snapshot,
      generatedAt: event.occurredAt,
      lastEventSequence: event.eventSequence,
      round: event.round,
      timer: null,
    });
  }
  if (event.type === "co-winner-window") {
    if (
      snapshot.round.stage === "waiting" ||
      snapshot.calls.at(-1)?.id !== event.window.triggeringCallId
    ) {
      return null;
    }
    return validateSnapshot({
      ...snapshot,
      generatedAt: event.occurredAt,
      lastEventSequence: event.eventSequence,
      round: {
        id: snapshot.round.id,
        lobbyId: snapshot.round.lobbyId,
        patternId: snapshot.round.patternId,
        callConfiguration: snapshot.round.callConfiguration,
        startedAt: snapshot.round.startedAt,
        stage: "co-winner-window",
        window: event.window,
      },
      timer: {
        kind: "co-winner",
        triggeringCallId: event.window.triggeringCallId,
        deadline: event.window.closesAt,
      },
    });
  }
  if (
    snapshot.round.stage === "waiting" ||
    snapshot.calls.at(-1)?.id !== event.result.triggeringCallId
  ) {
    return null;
  }
  return validateSnapshot({
    ...snapshot,
    generatedAt: event.occurredAt,
    lastEventSequence: event.eventSequence,
    round: {
      id: snapshot.round.id,
      lobbyId: snapshot.round.lobbyId,
      patternId: snapshot.round.patternId,
      callConfiguration: snapshot.round.callConfiguration,
      startedAt: snapshot.round.startedAt,
      stage: "result",
      result: event.result,
    },
    timer: null,
  });
}

export function acceptSnapshot(current: Snapshot | null, candidate: Snapshot) {
  if (current !== null && (candidate.lastEventSequence ?? 0) < (current.lastEventSequence ?? 0))
    return { stale: true, next: current };
  return { stale: false, next: mergeAppendOnlyMarks(current, candidate) };
}
