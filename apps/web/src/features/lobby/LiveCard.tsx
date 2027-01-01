import type { Ref } from "react";
import { Button } from "@/atoms";
import type { Snapshot } from "@gamenight-bingo/contracts";
import type { ThemeDefinition } from "@gamenight-bingo/themes";
import { BingoCard, type BingoCardCell } from "@gamenight-bingo/ui";
import type { UnresolvedMark } from "./commands";
import { ThemeArtwork } from "./theme-controls";
export function cardBallLabel(snapshot: Snapshot, ball: number): string {
  const index = snapshot.ownCard?.cells.findIndex((cell) => cell === ball) ?? -1;
  return index < 0 ? String(ball) : `${["B", "I", "N", "G", "O"][index % 5]} ${ball}`;
}

export function LiveCard({
  snapshot,
  roundStage,
  cardPanelRef,
  activeTheme,
  themeSpriteLoaded,
  missingCardMessage,
  cardCells,
  markCard,
  markPendingBall,
  markMessage,
  cardUnavailableReason,
  marksAvailable,
  unresolvedMark,
}: {
  snapshot: Snapshot;
  roundStage: NonNullable<Snapshot["round"]>["stage"] | undefined;
  cardPanelRef: Ref<HTMLElement>;
  activeTheme: ThemeDefinition | undefined;
  themeSpriteLoaded: boolean;
  missingCardMessage: string;
  cardCells: BingoCardCell[];
  markCard: (ball: number) => void;
  markPendingBall: number | null;
  markMessage: string;
  cardUnavailableReason: string | undefined;
  marksAvailable: boolean;
  unresolvedMark: UnresolvedMark | null;
}) {
  return (
    <>
      {" "}
      <section
        aria-labelledby="card-heading"
        className={
          roundStage === "co-winner-window"
            ? "lobby-panel card-panel co-winner-card-panel"
            : "lobby-panel card-panel"
        }
        key="card"
        ref={cardPanelRef}
      >
        <p className="eyebrow">Your numbers</p>
        <h2 id="card-heading">Your card</h2>
        <ThemeArtwork
          className="theme-card-decoration"
          loaded={themeSpriteLoaded}
          role="card-decoration"
          theme={activeTheme}
        />
        <ThemeArtwork
          className="theme-dauber-art"
          loaded={themeSpriteLoaded}
          role="dauber"
          theme={activeTheme}
        />
        {snapshot.ownCard === null ? (
          <p className="waiting-note">{missingCardMessage}</p>
        ) : (
          <BingoCard
            cells={cardCells}
            onMark={(ball) => void markCard(ball)}
            pendingBall={markPendingBall}
            statusMessage={markMessage}
            {...(cardUnavailableReason === undefined
              ? {}
              : { unavailableReason: cardUnavailableReason })}
          />
        )}
        {marksAvailable &&
        unresolvedMark !== null &&
        snapshot.ownCard?.id === unresolvedMark.cardId ? (
          <Button
            onClick={() => void markCard(unresolvedMark.ball)}
            type="button"
            variant="outline"
          >
            Retry {cardBallLabel(snapshot, unresolvedMark.ball)} mark
          </Button>
        ) : null}
      </section>
    </>
  );
}
