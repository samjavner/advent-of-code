import fs from "fs";

const OBSTRUCTION = "#";
const DAMAGED_TRACE = ".";
const VERTICAL_TRACE = "|";
const HORIZONTAL_TRACE = "-";
const BELOW_RIGHT_TRACE = "F";
const BELOW_LEFT_TRACE = "7";
const ABOVE_RIGHT_TRACE = "L";
const ABOVE_LEFT_TRACE = "J";

const BASE_PRINT_TIMES: Record<string, number> = {
  [VERTICAL_TRACE]: 2,
  [HORIZONTAL_TRACE]: 3,
  [BELOW_RIGHT_TRACE]: 5,
  [BELOW_LEFT_TRACE]: 7,
  [ABOVE_RIGHT_TRACE]: 11,
  [ABOVE_LEFT_TRACE]: 13,
};

let mainboard = fs
  .readFileSync("day9/input.txt", "utf8")
  .split("\n")
  .filter((x) => x)
  .map((x) => x.split(""));

const width = mainboard[0]!.length;
const height = mainboard.length;

function getTile(row: number, col: number) {
  if (row < 0 || row >= width || col < 0 || col >= height) {
    return OBSTRUCTION;
  }

  return mainboard[row]![col]!;
}

function deduce(row: number, col: number): boolean {
  const tile = getTile(row, col);

  if (tile !== DAMAGED_TRACE) {
    return false;
  }

  const above = getTile(row - 1, col);
  const below = getTile(row + 1, col);
  const left = getTile(row, col - 1);
  const right = getTile(row, col + 1);

  const aboveConnects = [
    VERTICAL_TRACE,
    BELOW_LEFT_TRACE,
    BELOW_RIGHT_TRACE,
  ].includes(above);

  const belowConnects = [
    VERTICAL_TRACE,
    ABOVE_LEFT_TRACE,
    ABOVE_RIGHT_TRACE,
  ].includes(below);

  const leftConnects = [
    HORIZONTAL_TRACE,
    ABOVE_RIGHT_TRACE,
    BELOW_RIGHT_TRACE,
  ].includes(left);

  const rightConnects = [
    HORIZONTAL_TRACE,
    ABOVE_LEFT_TRACE,
    BELOW_LEFT_TRACE,
  ].includes(right);

  const aboveBlocked = !aboveConnects && above !== DAMAGED_TRACE;
  const belowBlocked = !belowConnects && below !== DAMAGED_TRACE;
  const leftBlocked = !leftConnects && left !== DAMAGED_TRACE;
  const rightBlocked = !rightConnects && right !== DAMAGED_TRACE;

  let deduced: string | undefined;

  if ((aboveConnects && belowConnects) || (leftBlocked && rightBlocked)) {
    deduced = VERTICAL_TRACE;
  } else if (
    (leftConnects && rightConnects) ||
    (aboveBlocked && belowBlocked)
  ) {
    deduced = HORIZONTAL_TRACE;
  } else if (
    (aboveConnects && leftConnects) ||
    (belowBlocked && rightBlocked)
  ) {
    deduced = ABOVE_LEFT_TRACE;
  } else if (
    (aboveConnects && rightConnects) ||
    (belowBlocked && leftBlocked)
  ) {
    deduced = ABOVE_RIGHT_TRACE;
  } else if (
    (belowConnects && leftConnects) ||
    (aboveBlocked && rightBlocked)
  ) {
    deduced = BELOW_LEFT_TRACE;
  } else if (
    (belowConnects && rightConnects) ||
    (aboveBlocked && leftBlocked)
  ) {
    deduced = BELOW_RIGHT_TRACE;
  }

  if (deduced) {
    mainboard[row]![col] = deduced;
    return true;
  } else {
    return false;
  }
}

function doRound(): boolean {
  let changed = false;

  for (let row = 0; row < height; row += 1) {
    for (let col = 0; col < width; col += 1) {
      changed = changed || deduce(row, col);
    }
  }

  return changed;
}

function deducePart1() {
  while (true) {
    const changed = doRound();
    if (!changed) {
      break;
    }
  }
}

function getPositionFactor(row: number, col: number) {
  return 1 + row + 1000 * col;
}

function getPrintTime(tile: string, row: number, col: number) {
  return (BASE_PRINT_TIMES[tile] ?? 0) * getPositionFactor(row, col);
}

function getMainboardPrintTime() {
  let total = 0;

  for (let row = 0; row < height; row += 1) {
    for (let col = 0; col < width; col += 1) {
      total += getPrintTime(mainboard[row]![col]!, row, col);
    }
  }

  return total;
}

deducePart1();
const part1 = getMainboardPrintTime();

console.log("part 1: %d", part1);

// Part 2:
// The board is such that we can brute force loop through possibilities, ruling out possibilities
// that lead to a contradictory state in which there is a circuit less than the expected circuit length,
// and then deduce everything without being left in an ambiguous state.

const expectedCircuitLength = mainboard
  .map((row) => row.filter((tile) => tile !== OBSTRUCTION).length)
  .reduce((previous, current) => previous + current, 0);

function cloneMainboard() {
  return [...mainboard.map((row) => [...row])];
}

const ABOVE = 0;
const BELOW = 1;
const LEFT = 2;
const RIGHT = 3;

function traceCircuit(row: number, col: number): number | undefined {
  let startRow = row;
  let startCol = col;

  let tile = mainboard[row]![col]!;
  let cameFrom;
  if ([VERTICAL_TRACE, BELOW_LEFT_TRACE, BELOW_RIGHT_TRACE].includes(tile)) {
    cameFrom = BELOW;
  } else if ([ABOVE_LEFT_TRACE, ABOVE_RIGHT_TRACE].includes(tile)) {
    cameFrom = ABOVE;
  } else if (tile === HORIZONTAL_TRACE) {
    cameFrom = LEFT;
  }

  let length = 0;
  while (true) {
    if (tile === OBSTRUCTION || tile === DAMAGED_TRACE) {
      return undefined;
    } else if (tile === VERTICAL_TRACE) {
      row += cameFrom === ABOVE ? 1 : -1;
    } else if (tile === HORIZONTAL_TRACE) {
      col += cameFrom === LEFT ? 1 : -1;
    } else if (tile === BELOW_LEFT_TRACE) {
      if (cameFrom === BELOW) {
        col -= 1;
        cameFrom = RIGHT;
      } else {
        row += 1;
        cameFrom = ABOVE;
      }
    } else if (tile === BELOW_RIGHT_TRACE) {
      if (cameFrom === BELOW) {
        col += 1;
        cameFrom = LEFT;
      } else {
        row += 1;
        cameFrom = ABOVE;
      }
    } else if (tile === ABOVE_LEFT_TRACE) {
      if (cameFrom === ABOVE) {
        col -= 1;
        cameFrom = RIGHT;
      } else {
        row -= 1;
        cameFrom = BELOW;
      }
    } else if (tile === ABOVE_RIGHT_TRACE) {
      if (cameFrom === ABOVE) {
        col += 1;
        cameFrom = LEFT;
      } else {
        row -= 1;
        cameFrom = BELOW;
      }
    }

    tile = mainboard[row]![col]!;
    length += 1;

    if (row === startRow && col === startCol) {
      return length;
    }

    if (length > expectedCircuitLength) {
      // return -1 to indicate an infinite loop
      return -1;
    }
  }
}

function deduceCircuit(row: number, col: number): boolean {
  const tile = getTile(row, col);

  if (tile !== DAMAGED_TRACE) {
    return false;
  }

  const above = getTile(row - 1, col);
  const below = getTile(row + 1, col);
  const left = getTile(row, col - 1);
  const right = getTile(row, col + 1);

  const aboveConnects = [
    VERTICAL_TRACE,
    BELOW_LEFT_TRACE,
    BELOW_RIGHT_TRACE,
  ].includes(above);

  const belowConnects = [
    VERTICAL_TRACE,
    ABOVE_LEFT_TRACE,
    ABOVE_RIGHT_TRACE,
  ].includes(below);

  const leftConnects = [
    HORIZONTAL_TRACE,
    ABOVE_RIGHT_TRACE,
    BELOW_RIGHT_TRACE,
  ].includes(left);

  const rightConnects = [
    HORIZONTAL_TRACE,
    ABOVE_LEFT_TRACE,
    BELOW_LEFT_TRACE,
  ].includes(right);

  const aboveAllowed = aboveConnects || above === DAMAGED_TRACE;
  const belowAllowed = belowConnects || below === DAMAGED_TRACE;
  const leftAllowed = leftConnects || left === DAMAGED_TRACE;
  const rightAllowed = rightConnects || right === DAMAGED_TRACE;

  const possibilities: string[] = [];

  if (aboveAllowed && belowAllowed && !leftConnects && !rightConnects) {
    possibilities.push(VERTICAL_TRACE);
  }

  if (leftAllowed && rightAllowed && !aboveConnects && !belowConnects) {
    possibilities.push(HORIZONTAL_TRACE);
  }

  if (aboveAllowed && leftAllowed && !belowConnects && !rightConnects) {
    possibilities.push(ABOVE_LEFT_TRACE);
  }

  if (aboveAllowed && rightAllowed && !belowConnects && !leftConnects) {
    possibilities.push(ABOVE_RIGHT_TRACE);
  }

  if (belowAllowed && leftAllowed && !aboveConnects && !rightConnects) {
    possibilities.push(BELOW_LEFT_TRACE);
  }

  if (belowAllowed && rightAllowed && !aboveConnects && !leftConnects) {
    possibilities.push(BELOW_RIGHT_TRACE);
  }

  let validBoard: string[][] | undefined;

  for (const possibility of possibilities) {
    const backup = cloneMainboard();

    mainboard[row]![col] = possibility;
    deducePart1();

    const circuitLength = traceCircuit(row, col);
    if (
      circuitLength === undefined ||
      circuitLength === expectedCircuitLength
    ) {
      if (validBoard) {
        mainboard = backup;
        return false;
      } else {
        validBoard = mainboard;
      }
    }

    mainboard = backup;
  }

  if (validBoard) {
    mainboard = validBoard;
    return true;
  } else {
    return false;
  }
}

function doCircuitRound(): boolean {
  let changed = false;

  for (let row = 0; row < height; row += 1) {
    for (let col = 0; col < width; col += 1) {
      changed = changed || deduceCircuit(row, col);
    }
  }

  return changed;
}

function deducePart2() {
  while (true) {
    const changed = doCircuitRound();
    if (!changed) {
      break;
    }
  }
}

deducePart2();
const part2 = getMainboardPrintTime();

console.log("part 2: %d", part2);
