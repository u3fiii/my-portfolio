const smooth = (t: number) => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
};

// Normalized position across equal stage intervals.
export function funnelShareAt(stages: readonly { value: number }[], position: number) {
  const ramp = 0.15;
  let share = stages[0].value;
  for (let i = 1; i < stages.length; i++) {
    const center = i / stages.length;
    share += (stages[i].value - stages[i - 1].value) * smooth((position - center) / ramp + .5);
  }
  return share;
}
