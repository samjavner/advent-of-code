import fs from "fs";

type Button =
  | { type: "append"; digit: number }
  | { type: "multiply"; by: number }
  | { type: "divide"; by: number }
  | { type: "replace"; digit: number; with: number }
  | { type: "oct" }
  | { type: "bksp" };

function parseButton(button: string): Button {
  if (button === "[oct]") {
    return { type: "oct" };
  }

  if (button === "[bksp]") {
    return { type: "bksp" };
  }

  if (button.startsWith("[*")) {
    return { type: "multiply", by: Number(button[2]) };
  }

  if (button.startsWith("[/")) {
    return { type: "divide", by: Number(button[2]) };
  }

  if (button.includes("->")) {
    return {
      type: "replace",
      digit: Number(button[1]),
      with: Number(button[4]),
    };
  }

  return { type: "append", digit: Number(button[1]) };
}

function pushButtonUnsafe(value: number, button: Button): number {
  switch (button.type) {
    case "append":
      return value * 10 + button.digit;
    case "multiply":
      return value * button.by;
    case "divide":
      return Math.floor(value / button.by);
    case "replace":
      return Number(
        value
          .toString()
          .replaceAll(button.digit.toString(), button.with.toString()),
      );
    case "oct":
      let newValue = "";
      let unprocessed = value;
      while (unprocessed > 0) {
        const remainder = unprocessed % 8;
        newValue = remainder.toString() + newValue;
        unprocessed = Math.floor(unprocessed / 8);
      }
      return Number(newValue);
    case "bksp":
      return Math.floor(value / 10);
  }
}

function pushButton(value: number, button: Button): number {
  const newValue = pushButtonUnsafe(value, button);
  return newValue >= 10000 ? value : newValue;
}

const buttons = fs
  .readFileSync("day5/input.txt", "utf8")
  .split("\n")[0]!
  .split(" ")
  .map(parseButton);

function computeReachable(atMost: number) {
  const reachable = new Map<number, number>();
  reachable.set(0, 0);

  for (let n = 1; n <= atMost; n += 1) {
    let added = false;

    for (const value of [...reachable.keys()]) {
      for (const button of buttons) {
        const newValue = pushButton(value, button);
        if (!reachable.has(newValue)) {
          added = true;
          reachable.set(newValue, n);
        }
      }
    }

    if (!added) {
      return reachable.keys();
    }
  }

  return reachable.keys();
}

const part1 = computeReachable(3).reduce(
  (previous, current) => previous + current,
  0,
);

console.log("part 1: %d", part1);

const part2 = computeReachable(Number.MAX_SAFE_INTEGER).reduce(
  (previous, current) => previous + current,
  0,
);

console.log("part 2: %d", part2);
