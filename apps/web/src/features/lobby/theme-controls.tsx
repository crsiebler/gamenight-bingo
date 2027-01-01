import { useRef, useEffect, useSyncExternalStore } from "react";
import type { ThemeDefinition, ThemeAssetRole } from "@gamenight-bingo/themes";
import { Button } from "@/atoms";
import type { ThemeAudioController } from "@/lib/theme-audio";
export function ThemeArtwork({
  className,
  loaded,
  role,
  theme,
}: {
  className: string;
  loaded: boolean;
  role: ThemeAssetRole;
  theme: ThemeDefinition | undefined;
}) {
  if (theme === undefined) return null;
  return (
    <span aria-hidden="true" className={`theme-artwork ${className}`} data-loaded={loaded}>
      <span className="theme-art-fallback">◇</span>
      <svg
        aria-hidden="true"
        className="theme-art-vector"
        data-theme-asset={role}
        focusable="false"
        viewBox="0 0 120 120"
      >
        <use href={`${theme.visuals.spriteUrl}#${role}`} />
      </svg>
    </span>
  );
}

export function ThemeAudioControls({ controller }: { controller: ThemeAudioController }) {
  const actionRef = useRef<HTMLButtonElement>(null);
  const controlsRef = useRef<HTMLFieldSetElement>(null);
  const restoreActionFocusRef = useRef(false);
  const audio = useSyncExternalStore(
    controller.subscribe,
    controller.getSnapshot,
    controller.getSnapshot,
  );
  const status =
    audio.status === "locked"
      ? "Sounds are off until you enable them. Game meaning never depends on sound."
      : audio.status === "loading"
        ? "Loading the selected theme sounds..."
        : audio.status === "unavailable"
          ? "Sounds are unavailable. Gameplay is unaffected."
          : audio.muted
            ? "Theme sounds are muted."
            : "Optional theme sounds are ready.";

  useEffect(() => {
    if (!restoreActionFocusRef.current || audio.status === "loading") return;
    restoreActionFocusRef.current = false;
    const active = document.activeElement;
    if (active === document.body || active === null || controlsRef.current?.contains(active)) {
      actionRef.current?.focus();
    }
  }, [audio.status]);

  return (
    <fieldset className="theme-audio-controls" ref={controlsRef}>
      <legend>Sound settings</legend>
      <p aria-live="polite" role="status">
        {status}
      </p>
      {audio.status === "ready" ? (
        <>
          <Button
            onClick={() => controller.setMuted(!audio.muted)}
            ref={actionRef}
            type="button"
            variant="outline"
          >
            {audio.muted ? "Unmute sounds" : "Mute sounds"}
          </Button>
          <label>
            <span>Sound volume</span>
            <input
              aria-valuetext={`${Math.round(audio.volume * 100)} percent`}
              max="100"
              min="0"
              onChange={(event) => controller.setVolume(Number(event.currentTarget.value) / 100)}
              type="range"
              value={Math.round(audio.volume * 100)}
            />
          </label>
        </>
      ) : (
        <Button
          disabled={audio.status === "loading"}
          onClick={() => {
            restoreActionFocusRef.current = true;
            void controller.enable();
          }}
          ref={actionRef}
          type="button"
          variant="outline"
        >
          {audio.status === "loading"
            ? "Loading sounds..."
            : audio.status === "unavailable"
              ? "Retry sounds"
              : "Enable sounds"}
        </Button>
      )}
    </fieldset>
  );
}
