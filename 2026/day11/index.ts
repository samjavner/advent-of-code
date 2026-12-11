import fs from "fs";

type Instruction = {
  operator: "+" | "-";
  operand: number;
  condition: Condition | undefined;
};

type Condition = {
  operator: ">" | "<";
  operand: number;
};

const instructions: Instruction[] = fs
  .readFileSync("day11/input.txt", "utf8")
  .split("\n")
  .filter((x) => x)
  .map((instruction) => {
    let condition: Condition | undefined;
    const indexOfCondition = instruction.indexOf(" if acc ");
    if (indexOfCondition !== -1) {
      const operator = instruction[indexOfCondition + 8];
      const operand = instruction.slice(indexOfCondition + 10);

      condition = {
        operator: operator as ">" | "<",
        operand: Number(operand),
      };
    }

    if (instruction.startsWith("acc = acc + ")) {
      return {
        operator: "+",
        operand: Number(
          instruction.slice(
            12,
            indexOfCondition === -1 ? undefined : indexOfCondition,
          ),
        ),
        condition,
      };
    } else {
      const indexOfMinusAcc = instruction.indexOf(" - acc");
      return {
        operator: "-",
        operand: Number(instruction.slice(6, indexOfMinusAcc)),
        condition,
      };
    }
  });

function evaluate(instruction: Instruction, acc: number) {
  if (instruction.condition) {
    if (instruction.condition.operator === ">") {
      if (acc <= instruction.condition.operand) {
        return acc;
      }
    } else {
      if (acc >= instruction.condition.operand) {
        return acc;
      }
    }
  }

  if (instruction.operator === "+") {
    return acc + instruction.operand;
  } else {
    return instruction.operand - acc;
  }
}

const part1 = instructions.reduce(
  (acc, instruction) => evaluate(instruction, acc),
  2026,
);

console.log("part 1: %d", part1);

// By inspection, the input data is such that accumulators will clump into intervals for part 2
type Interval = [number, number];

// Sort and combine intervals
function normalizeIntervals(intervals: Interval[]): Interval[] {
  if (intervals.length === 0) {
    return intervals;
  }

  intervals = [...intervals].sort((a, b) => {
    if (a[0] < b[0]) {
      return -1;
    } else if (a[0] > b[0]) {
      return 1;
    } else {
      if (a[1] < b[1]) {
        return -1;
      } else if (a[1] > b[1]) {
        return 1;
      } else {
        return 0;
      }
    }
  });

  const results: Interval[] = [];
  let working = intervals[0]!;

  for (let index = 1; index < intervals.length; index += 1) {
    const current = intervals[index]!;

    if (working[1] + 1 >= current[0]) {
      working = [working[0], current[1]];
    } else {
      results.push(working);
      working = current;
    }
  }

  results.push(working);

  return results;
}

function evaluateReverse(
  instruction: Instruction,
  interval: Interval,
): Interval[] {
  let result1: Interval | undefined =
    instruction.operator === "+"
      ? [interval[0] - instruction.operand, interval[1] - instruction.operand]
      : [instruction.operand - interval[1], instruction.operand - interval[0]];

  let result2: Interval | undefined = [interval[0], interval[1]];

  if (instruction.condition) {
    if (instruction.condition.operator === ">") {
      if (result1[1] <= instruction.condition.operand) {
        result1 = undefined;
      } else if (result1[0] <= instruction.condition.operand) {
        result1[0] = instruction.condition.operand + 1;
      }

      if (result2[0] > instruction.condition.operand) {
        result2 = undefined;
      } else if (result2[1] > instruction.condition.operand) {
        result2[1] = instruction.condition.operand;
      }
    } else {
      if (result1[0] >= instruction.condition.operand) {
        result1 = undefined;
      } else if (result1[1] >= instruction.condition.operand) {
        result1[1] = instruction.condition.operand - 1;
      }

      if (result2[1] < instruction.condition.operand) {
        result2 = undefined;
      } else if (result2[0] < instruction.condition.operand) {
        result2[0] = instruction.condition.operand;
      }
    }
  } else {
    result2 = undefined;
  }

  return [result1, result2].filter((r) => r !== undefined);
}

function evaluateReverseMany(
  instruction: Instruction,
  intervals: Interval[],
): Interval[] {
  const results: Interval[] = [];

  for (const interval of intervals) {
    results.push(...evaluateReverse(instruction, interval));
  }

  return normalizeIntervals(results);
}

const part2 = [...instructions]
  .reverse()
  .reduce(
    (intervals, instruction) => evaluateReverseMany(instruction, intervals),
    [[2026, 2026] as Interval],
  )
  .map((interval) => interval[1] - interval[0] + 1)
  .reduce((previous, current) => previous + current, 0);

console.log("part 2: %d", part2);
