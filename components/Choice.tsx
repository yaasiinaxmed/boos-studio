import * as Select from "@radix-ui/react-select";
import { Check, ChevronDown, ChevronUp } from "lucide-react";
export default function Choice({
  label,
  options,
  index,
  change,
  wide = false,
}: {
  label: string;
  options: readonly string[];
  index: number;
  change: (i: number) => void;
  wide?: boolean;
}) {
  return (
    <Select.Root value={String(index)} onValueChange={(v) => change(Number(v))}>
      <Select.Trigger
        aria-label={label}
        className={"choice " + (wide ? "wide" : "")}
      >
        <Select.Value />
        <Select.Icon>
          <ChevronDown />
        </Select.Icon>
      </Select.Trigger>
      <Select.Portal>
        <Select.Content
          position="popper"
          sideOffset={5}
          collisionPadding={10}
          className="choices"
        >
          <Select.ScrollUpButton>
            <ChevronUp />
          </Select.ScrollUpButton>
          <Select.Viewport>
            {options.map((o, i) => (
              <Select.Item className="option" value={String(i)} key={i}>
                <Select.ItemText>{o}</Select.ItemText>
                <Select.ItemIndicator>
                  <Check />
                </Select.ItemIndicator>
              </Select.Item>
            ))}
          </Select.Viewport>
          <Select.ScrollDownButton>
            <ChevronDown />
          </Select.ScrollDownButton>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  );
}
