import fs from "fs";

const PATH = ".";
const CRYSTAL = "#";
const ROBOT = "@";
const SHELTER = "S";

const regions: string[][][] = [];

const lines = fs.readFileSync("day10/input.txt", "utf8").split("\n");

let current: string[][] = [];
for (const line of lines) {
  if (line) {
    current.push(line.split(""));
  } else {
    regions.push(current);
    current = [];
  }
}

// Each robot is isolated from the others within a region, so there is no question which shelter to go to
// There is a crystal border around the outside of the region, so we can be lax about out of bounds checks
function solveRobot(
  region: string[][],
  pos: [number, number],
  visited: [number, number][] = [],
): number {
  const [row, col] = pos;

  if (region[row]![col]! === SHELTER) {
    return 0;
  }

  const candidates = (
    [
      [row - 1, col],
      [row + 1, col],
      [row, col - 1],
      [row, col + 1],
    ] as [number, number][]
  ).filter(
    ([r, c]) =>
      (region[r]![c]! === PATH || region[r]![c]! === SHELTER) &&
      !visited.find(([vr, vc]) => vr === r && vc === c),
  );

  let minCount = Number.MAX_SAFE_INTEGER;
  for (const candidate of candidates) {
    const count = solveRobot(region, candidate, [...visited, pos]);
    if (count < minCount) {
      minCount = count;
    }
  }

  return minCount + 1;
}

function solveRegion(region: string[][]): number {
  const robots: [number, number][] = [];
  for (let row = 0; row < region.length; row += 1) {
    for (let col = 0; col < region[row]!.length; col += 1) {
      if (region[row]![col]! === ROBOT) {
        robots.push([row, col]);
      }
    }
  }

  return robots
    .map((pos) => solveRobot(region, pos))
    .reduce((previous, current) => previous + current, 0);
}

const part1 = regions
  .map(solveRegion)
  .reduce((previous, current) => previous * current, 1);

console.log("part 1: %d", part1);

// There is a crystal border around the outside of the region, so we can be lax about out of bounds checks
function moveRobot(
  region: string[][],
  robot: [number, number],
  instruction: [number, number],
): [number, number] {
  const [row, col] = robot;
  const [rowDelta, colDelta] = instruction;

  if (region[row + rowDelta]![col + colDelta]! === CRYSTAL) {
    return robot;
  } else {
    return [row + rowDelta, col + colDelta];
  }
}

function serializeRobots(robots: [number, number][]): string {
  // ugly serialization to save memory
  return String.fromCharCode(...robots.flat());
}

function deserializeRobots(robots: string): [number, number][] {
  const results: [number, number][] = [];
  for (let i = 0; i < robots.length; i += 2) {
    results.push([robots.charCodeAt(i), robots.charCodeAt(i + 1)]);
  }
  return results;
}

const INSTRUCTIONS: [number, number][] = [
  [0, -1],
  [0, 1],
  [-1, 0],
  [1, 0],
];

function solveGroup(region: string[][]): number {
  const initialRobots: [number, number][] = [];
  const shelters: [number, number][] = [];

  // Regions happen to be such that robots and shelters will be found in corresponding order
  for (let row = 0; row < region.length; row += 1) {
    for (let col = 0; col < region[row]!.length; col += 1) {
      const tile = region[row]![col]!;
      if (tile === ROBOT) {
        initialRobots.push([row, col]);
      } else if (tile === SHELTER) {
        shelters.push([row, col]);
      }
    }
  }

  const shelterKey = serializeRobots(shelters);

  // Stores position keys
  // Hard limit of 16,777,216 elements per set
  let visited = new Set<string>();
  const allVisited = [visited];

  // Use BFS because then we're guaranteed when we hit a position, it is the lowest cost to reach that position
  // Store serialized key to save memory
  let queue: string[] = [serializeRobots(initialRobots)];
  let nextQueue: string[] = [];
  let cost = 0;
  let index = 0;

  while (true) {
    const robots = queue[index];
    if (!robots) {
      queue = nextQueue;
      nextQueue = [];
      cost += 1;
      index = 0;

      continue;
    }

    const candidates = INSTRUCTIONS.map((instruction) =>
      deserializeRobots(robots).map((robot) =>
        moveRobot(region, robot, instruction),
      ),
    );

    for (const candidate of candidates) {
      const candidateKey = serializeRobots(candidate);

      let hasCandidate = false;
      for (const visitedSet of allVisited) {
        if (visitedSet.has(candidateKey)) {
          hasCandidate = true;
          break;
        }
      }

      if (!hasCandidate) {
        if (candidateKey === shelterKey) {
          return cost + 1;
        }

        try {
          visited.add(candidateKey);
        } catch (err) {
          if (err instanceof RangeError) {
            visited = new Set();
            allVisited.push(visited);
            visited.add(candidateKey);
          }
        }

        nextQueue.push(candidateKey);
      }
    }

    index += 1;
  }
}

// With some finagling, part 2 is solvable with a naive BFS, slow and teetering on the edge of running out of memory.

const part2 = regions
  .map(solveGroup)
  .reduce((previous, current) => previous * current, 1);

console.log("part 2: %d", part2);
