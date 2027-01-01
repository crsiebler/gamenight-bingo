import type { Ref, RefObject } from "react";
import type { Snapshot } from "@gamenight-bingo/contracts";
export function ballLabel(ball: number): string {
  return `${["B", "I", "N", "G", "O"][Math.floor((ball - 1) / 15)]} ${ball}`;
}

export function CallHistory({
  snapshot,
  callHistoryRef,
  followCallHistoryRef,
}: {
  snapshot: Snapshot;
  callHistoryRef: Ref<HTMLOListElement>;
  followCallHistoryRef: RefObject<boolean>;
}) {
  return (
    <>
      {" "}
      <h3>Call history</h3>
      {snapshot.calls.length === 0 ? (
        <p>No balls called yet.</p>
      ) : (
        <ol
          aria-label="Calls in chronological order, newest at end"
          className="call-history"
          onScroll={(event) => {
            const history = event.currentTarget;
            followCallHistoryRef.current =
              history.scrollHeight - history.scrollTop - history.clientHeight <= 24;
          }}
          ref={callHistoryRef}
          tabIndex={0}
        >
          {snapshot.calls.map((call) => (
            <li key={call.id}>{ballLabel(call.ball)}</li>
          ))}
        </ol>
      )}
    </>
  );
}
