import type { Snapshot } from "@gamenight-bingo/contracts";
import { patternCatalog } from "@gamenight-bingo/patterns";
export function namesAsSentence(names: readonly string[]): string {
  if (names.length < 2) return names[0] ?? "The confirmed winner";
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(", ")}, and ${names.at(-1)}`;
}

export function coWinnerDurationLabel(openedAt: string, closesAt: string): string {
  const durationMs = Date.parse(closesAt) - Date.parse(openedAt);
  if (durationMs < 1_000) return `${durationMs}-millisecond`;
  const seconds = durationMs / 1_000;
  return `${Number.isInteger(seconds) ? seconds : seconds.toFixed(3).replace(/0+$/, "")}-second`;
}

export function outcomeIdentityFor(snapshot: Snapshot): string | null {
  const round = snapshot.round;
  if (round?.stage === "co-winner-window") {
    return [
      "window",
      round.id,
      round.patternId,
      round.window.triggeringCallId,
      round.window.openedAt,
      round.window.closesAt,
    ].join(":");
  }
  if (round?.stage !== "result" && round?.stage !== "ended") return null;
  const result = round.result;
  if (round.stage === "ended" && result === null) {
    return ["ended", round.id, round.patternId, round.endedAt, "no-result"].join(":");
  }
  if (result === null) return null;
  return [
    round.stage,
    round.id,
    round.patternId,
    result.triggeringCallId,
    result.openedAt,
    result.closesAt,
    result.settledAt,
    ...result.winnerParticipantIds,
  ].join(":");
}

export function resultAudioIdentityFor(snapshot: Snapshot): string | null {
  const result =
    snapshot.round?.stage === "result" || snapshot.round?.stage === "ended"
      ? snapshot.round.result
      : null;
  if (result === null || snapshot.round === null) return null;
  return [
    snapshot.round.id,
    snapshot.round.patternId,
    result.triggeringCallId,
    result.openedAt,
    result.closesAt,
    result.settledAt,
    ...result.winnerParticipantIds,
  ].join(":");
}

export function resultAnnouncementFor(snapshot: Snapshot): string | null {
  const result =
    snapshot.round?.stage === "result"
      ? snapshot.round.result
      : snapshot.round?.stage === "ended"
        ? snapshot.round.result
        : null;
  if (result === null) return null;
  const patternName =
    patternCatalog.find(({ id }) => id === snapshot.round?.patternId)?.name ?? "the pattern";
  const winners = result.winnerParticipantIds.flatMap((participantId) => {
    const participant = snapshot.participants.find(({ id }) => id === participantId);
    return participant === undefined ? [] : [participant];
  });
  if (winners.some(({ id }) => id === snapshot.self.id)) {
    if (winners.length === 1) return `Results confirmed. You won ${patternName}.`;
    return `Results confirmed. You and ${winners.length - 1} other ${winners.length === 2 ? "participant" : "participants"} won ${patternName}.`;
  }
  return winners.length === 1
    ? `Results confirmed. ${winners[0]?.username ?? "One participant"} won ${patternName}.`
    : `Results confirmed. ${winners.length} participants won ${patternName}.`;
}
