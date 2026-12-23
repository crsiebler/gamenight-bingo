import type { Ref } from "react";
import { Button } from "@/atoms";
import type { WaitingLobbyCommand } from "@/lib/private-lobby-flow";
import type { Snapshot, ParticipantSummary } from "@gamenight-bingo/contracts";
import { commandActionLabel } from "./commands";
export function HostActions({
  code,
  roundStage,
  hostControlsUnavailable,
  runCommand,
  blockingAbsentPlayer,
  canCallNext,
  callNextButtonRef,
  continuationPatternId,
  continuationPatternName,
  endRoundButtonRef,
  openConfirmation,
  unresolvedCommand,
  hostAuthorityUnavailable,
  commandPending,
  eligibleAbsences,
}: {
  code: string;
  roundStage: NonNullable<Snapshot["round"]>["stage"] | undefined;
  hostControlsUnavailable: boolean;
  runCommand: (command: WaitingLobbyCommand) => void;
  blockingAbsentPlayer: boolean;
  canCallNext: boolean;
  callNextButtonRef: Ref<HTMLButtonElement>;
  continuationPatternId: string | null | undefined;
  continuationPatternName: string | null | undefined;
  endRoundButtonRef: Ref<HTMLButtonElement>;
  openConfirmation: () => void;
  unresolvedCommand: WaitingLobbyCommand | null;
  hostAuthorityUnavailable: boolean;
  commandPending: boolean;
  eligibleAbsences: readonly ParticipantSummary[];
}) {
  return (
    <>
      {" "}
      <div className="host-round-actions">
        {roundStage === "active" ? (
          <Button
            data-host-action="pause-round"
            disabled={hostControlsUnavailable}
            onClick={() => void runCommand({ type: "pause-round", code })}
            type="button"
            variant="outline"
          >
            Pause calling
          </Button>
        ) : null}
        {roundStage === "paused" ? (
          <Button
            data-host-action="resume-round"
            tone="primary"
            disabled={hostControlsUnavailable || blockingAbsentPlayer}
            onClick={() => void runCommand({ type: "resume-round", code })}
            type="button"
          >
            Resume calling
          </Button>
        ) : null}
        {canCallNext ? (
          <Button
            data-host-action="call-next"
            tone="primary"
            disabled={hostControlsUnavailable || blockingAbsentPlayer}
            onClick={() => void runCommand({ type: "call-next", code })}
            ref={callNextButtonRef}
            type="button"
          >
            Call Next
          </Button>
        ) : null}
        {roundStage === "result" &&
        continuationPatternId !== undefined &&
        continuationPatternId !== null ? (
          <Button
            data-host-action="continue-round"
            tone="primary"
            data-pattern-id={continuationPatternId}
            disabled={hostControlsUnavailable || blockingAbsentPlayer}
            onClick={() =>
              void runCommand({
                type: "continue-round",
                code,
                patternId: continuationPatternId,
              })
            }
            type="button"
          >
            Continue to {continuationPatternName}
          </Button>
        ) : null}
        {roundStage === "active" || roundStage === "paused" || roundStage === "result" ? (
          <Button
            data-host-action="end-round"
            disabled={hostControlsUnavailable}
            onClick={openConfirmation}
            ref={endRoundButtonRef}
            tone="danger"
            type="button"
            variant="outline"
          >
            End round
          </Button>
        ) : null}
      </div>
      {unresolvedCommand !== null ? (
        <Button
          data-host-action="retry-command"
          disabled={hostAuthorityUnavailable || commandPending}
          onClick={() => void runCommand(unresolvedCommand)}
          type="button"
          variant="outline"
        >
          Retry {commandActionLabel(unresolvedCommand)}
        </Button>
      ) : null}
      {eligibleAbsences.length > 0 ? (
        <div className="absence-overrides">
          <h3>Current player absences</h3>
          <p>An override applies only to this absence. It never resumes calling.</p>
          {eligibleAbsences.map((participant) => {
            if (participant.presence.status !== "absent") return null;
            return (
              <Button
                data-host-action="override-absence"
                data-participant-id={participant.id}
                data-presence-generation={participant.presence.generation}
                disabled={hostControlsUnavailable}
                key={participant.id}
                onClick={() =>
                  void runCommand({
                    type: "override-absence",
                    code,
                    participantId: participant.id,
                    presenceGeneration: participant.presence.generation,
                  })
                }
                type="button"
                variant="outline"
              >
                Override absence for {participant.username}
              </Button>
            );
          })}
        </div>
      ) : null}
    </>
  );
}
