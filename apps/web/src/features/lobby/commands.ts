import type { Snapshot, CallConfiguration } from "@gamenight-bingo/contracts";
import type { WaitingLobbyCommand, WaitingLobbyCommandAck } from "@/lib/private-lobby-flow";
export type PendingCommandReconciliation = {
  command: WaitingLobbyCommand;
  eventSequence: WaitingLobbyCommandAck["eventSequence"];
  roundId: string | null;
  startingCallCount: number;
};

export type PendingMarkReconciliation = {
  ball: number;
  cardId: string;
  eventSequence: number | null;
};

export type UnresolvedMark = {
  ball: number;
  cardId: string;
};

function callConfigurationMatches(actual: CallConfiguration, expected: CallConfiguration): boolean {
  return (
    actual.mode === expected.mode &&
    (actual.mode === "manual" ||
      (expected.mode === "automatic" && actual.intervalSeconds === expected.intervalSeconds))
  );
}

export function setupForSnapshot(snapshot: Snapshot) {
  return snapshot.round ?? snapshot.pendingSetup;
}

export function snapshotConfirmsCommand(
  snapshot: Snapshot,
  pending: PendingCommandReconciliation,
): boolean {
  if (snapshot.lastEventSequence === null || snapshot.lastEventSequence < pending.eventSequence) {
    return false;
  }
  if (snapshot.lastEventSequence > pending.eventSequence) return true;
  switch (pending.command.type) {
    case "configure": {
      if (
        (pending.roundId === null && snapshot.round !== null) ||
        (pending.roundId !== null && snapshot.round?.id !== pending.roundId)
      ) {
        return false;
      }
      const setup = setupForSnapshot(snapshot);
      return (
        setup?.patternId === pending.command.patternId &&
        callConfigurationMatches(setup.callConfiguration, pending.command.callConfiguration)
      );
    }
    case "start-round":
      return (
        snapshot.round !== null &&
        snapshot.round.stage !== "waiting" &&
        (pending.roundId === null || snapshot.round.id === pending.roundId)
      );
    case "pause-round":
      return snapshot.round?.id === pending.roundId && snapshot.round.stage === "paused";
    case "resume-round":
      return snapshot.round?.id === pending.roundId && snapshot.round.stage === "active";
    case "call-next":
      return (
        snapshot.round?.id === pending.roundId && snapshot.calls.length > pending.startingCallCount
      );
    case "continue-round":
      return (
        snapshot.round?.id === pending.roundId &&
        (snapshot.round?.stage === "active" || snapshot.round?.stage === "result") &&
        snapshot.round.patternId === pending.command.patternId
      );
    case "end-round":
      return snapshot.round?.id === pending.roundId && snapshot.round.stage === "ended";
    case "override-absence": {
      const command = pending.command as Extract<WaitingLobbyCommand, { type: "override-absence" }>;
      const participant = snapshot.participants.find(({ id }) => id === command.participantId);
      return (
        participant?.presence.status === "absent" &&
        participant.presence.generation === command.presenceGeneration &&
        participant.presence.overridden
      );
    }
  }
}

export function commandPendingMessage(command: WaitingLobbyCommand): string {
  switch (command.type) {
    case "configure":
      return "Saving lobby setup...";
    case "start-round":
      return "Starting the round...";
    case "pause-round":
      return "Pausing calling...";
    case "resume-round":
      return "Resuming calling...";
    case "call-next":
      return "Calling the next ball...";
    case "continue-round":
      return "Continuing the round...";
    case "end-round":
      return "Ending the round...";
    case "override-absence":
      return "Applying the absence override...";
  }
}

export function commandSuccessMessage(command: WaitingLobbyCommand): string {
  switch (command.type) {
    case "configure":
      return "Lobby setup saved.";
    case "start-round":
      return "Round started.";
    case "pause-round":
      return "Calling paused.";
    case "resume-round":
      return "Calling resumed.";
    case "call-next":
      return "Next ball called.";
    case "continue-round":
      return "Round continued.";
    case "end-round":
      return "Round ended.";
    case "override-absence":
      return "Player absence override applied. Calling remains paused until you resume it.";
  }
}

export function commandActionLabel(command: WaitingLobbyCommand): string {
  switch (command.type) {
    case "configure":
      return "Save setup";
    case "start-round":
      return "Start round";
    case "pause-round":
      return "Pause calling";
    case "resume-round":
      return "Resume calling";
    case "call-next":
      return "Call Next";
    case "continue-round":
      return "Continue round";
    case "end-round":
      return "End round";
    case "override-absence":
      return "absence override";
  }
}

export function absenceOverrideState(
  snapshot: Snapshot,
  command: Extract<WaitingLobbyCommand, { type: "override-absence" }>,
): "pending" | "confirmed" | "stale" {
  const participant = snapshot.participants.find(({ id }) => id === command.participantId);
  if (
    participant?.presence.status !== "absent" ||
    participant.presence.generation !== command.presenceGeneration
  ) {
    return "stale";
  }
  return participant.presence.overridden ? "confirmed" : "pending";
}

export function snapshotConfirmsMark(
  snapshot: Snapshot,
  pending: PendingMarkReconciliation,
): boolean {
  return (
    snapshot.ownCard?.id === pending.cardId &&
    snapshot.ownMarks.some((mark) => mark.ball === pending.ball) &&
    (pending.eventSequence === null ||
      (snapshot.lastEventSequence !== null && snapshot.lastEventSequence >= pending.eventSequence))
  );
}
