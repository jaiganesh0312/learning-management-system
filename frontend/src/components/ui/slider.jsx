import * as Primitive from "@radix-ui/react-slider";
import { cn } from "@/lib/utils";

export function Slider({ value = 0, onChange, minValue = 0, maxValue = 100, step = 1, className, classNames = {}, "aria-label": label = "Slider" }) {
  return (
    <Primitive.Root className={cn("relative flex h-5 w-full touch-none select-none items-center", className)}
      value={[value]} min={minValue} max={maxValue || 1} step={step} onValueChange={([v]) => onChange?.(v)}>
      <Primitive.Track className={cn("relative h-1.5 grow overflow-hidden rounded-full bg-muted", classNames.track)}>
        <Primitive.Range className={cn("absolute h-full bg-primary-500", classNames.filler)} />
      </Primitive.Track>
      <Primitive.Thumb aria-label={label} className="block h-3.5 w-3.5 rounded-full border-2 border-primary-500 bg-white shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
    </Primitive.Root>
  );
}
