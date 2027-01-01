import { Select } from "@/molecules";
import { Option } from "@/atoms";
import type { CallConfiguration, AutomaticCallInterval } from "@gamenight-bingo/contracts";
export type PatternOption = {
  category: "standard" | "shape" | "letter" | "number" | "christmas";
  id: string;
  name: string;
};

const AUTOMATIC_INTERVALS = [5, 10, 30, 60, 120] as const;
const PATTERN_CATEGORY_LABELS = {
  standard: "Standard",
  shape: "Shape",
  letter: "Letter",
  number: "Number",
  christmas: "Christmas",
} as const;

export function intervalFromValue(value: string): AutomaticCallInterval {
  const interval = Number(value);
  return AUTOMATIC_INTERVALS.includes(interval as AutomaticCallInterval)
    ? (interval as AutomaticCallInterval)
    : 30;
}

export function patternLabel(pattern: PatternOption, duplicateNames: ReadonlySet<string>): string {
  return duplicateNames.has(pattern.name)
    ? `${pattern.name} (${PATTERN_CATEGORY_LABELS[pattern.category]})`
    : pattern.name;
}

export function SetupFields({
  patternId,
  patterns,
  duplicatePatternNames,
  waitingControlsUnavailable,
  callMode,
  interval,
  setPatternId,
  setInterval,
  setCallMode,
  dirtySetup,
}: {
  patternId: string;
  patterns: readonly PatternOption[];
  duplicatePatternNames: ReadonlySet<string>;
  waitingControlsUnavailable: boolean;
  callMode: CallConfiguration["mode"];
  interval: string;
  setPatternId: (value: string) => void;
  setInterval: (value: string) => void;
  setCallMode: (value: CallConfiguration["mode"]) => void;
  dirtySetup: () => void;
}) {
  return (
    <>
      {" "}
      <Select
        disabled={waitingControlsUnavailable}
        id="lobby-pattern"
        label="Winning pattern"
        name="pattern"
        onChange={(event) => {
          setPatternId(event.currentTarget.value);
          dirtySetup();
        }}
        required
        value={patternId}
      >
        {patterns.map((pattern) => (
          <Option key={pattern.id} value={pattern.id}>
            {patternLabel(pattern, duplicatePatternNames)}
          </Option>
        ))}
      </Select>
      <Select
        disabled={waitingControlsUnavailable}
        id="lobby-call-mode"
        label="Call mode"
        name="callMode"
        onChange={(event) => {
          setCallMode(event.currentTarget.value as CallConfiguration["mode"]);
          dirtySetup();
        }}
        value={callMode}
      >
        <Option value="manual">Manual</Option>
        <Option value="automatic">Automatic</Option>
      </Select>
      {callMode === "automatic" ? (
        <Select
          disabled={waitingControlsUnavailable}
          id="lobby-call-interval"
          label="Call interval"
          name="callInterval"
          onChange={(event) => {
            setInterval(event.currentTarget.value);
            dirtySetup();
          }}
          value={interval}
        >
          {AUTOMATIC_INTERVALS.map((seconds) => (
            <Option key={seconds} value={String(seconds)}>
              {seconds} seconds
            </Option>
          ))}
        </Select>
      ) : null}
    </>
  );
}
