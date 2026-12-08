import fs from "fs";

const instructionManual = fs
  .readFileSync("day6/input.txt", "utf8")
  .split("\n")
  .filter((x) => x)
  .map((x) => {
    const [id, idList] = x.split("-") as [string, string];
    return {
      id: Number(id),
      connections: idList.split(",").map(Number),
    };
  });

let connections = new Map<number, number[]>();
for (const instruction of instructionManual) {
  if (!connections.has(instruction.id)) {
    connections.set(instruction.id, []);
  }
  connections.get(instruction.id)!.push(...instruction.connections);

  for (const connectionId of instruction.connections) {
    if (!connections.has(connectionId)) {
      connections.set(connectionId, []);
    }
    connections.get(connectionId)!.push(instruction.id);
  }
}

// We're looking for the middle of the grid, so all of the following code can assume at least 3 rows and 3 columns in the grid
// All of the code also assumes the input represents a valid fully filled in grid

// Pick an arbitrary corner
const firstCornerId = connections
  .entries()
  .find(([, connections]) => connections.length === 2)![0];

// Arbitrarily assign one of the corner's connections as the row direction and the other as the column direction
const grid: number[][] = [
  [firstCornerId, connections.get(firstCornerId)![0]!],
  [connections.get(firstCornerId)![1]!],
];

function untangleFirstRow() {
  const row = grid[0]!;

  for (let col = 1; ; col += 1) {
    const previousId = row[col - 1]!;
    const currentId = row[col]!;

    // Next light in the first row is the unseen id with either 2 or 3 connections
    const nextId = connections
      .get(currentId)!
      .find((id) => id !== previousId && connections.get(id)!.length < 4)!;

    row.push(nextId);

    // If found corner, break
    if (connections.get(nextId)!.length === 2) {
      break;
    }
  }
}

function untangleFirstColumn() {
  for (let row = 1; ; row += 1) {
    const previousId = grid[row - 1]![0]!;
    const currentId = grid[row]![0]!;

    // Next light in the column is the unseen id with either 2 or 3 connections
    const nextId = connections
      .get(currentId)!
      .find((id) => id !== previousId && connections.get(id)!.length < 4)!;

    grid.push([nextId]);

    // If found corner, break
    if (connections.get(nextId)!.length === 2) {
      break;
    }
  }
}

function untangleRow(row: number[], previousRow: number[], edgeCount: number) {
  for (let col = 1; ; col += 1) {
    // Evaluating ? - needs to be the neighbor of A (above) & L (left) that is not the above-left neighbor
    // #A#
    // L?
    // #

    const leftId = row[col - 1]!;
    const aboveId = previousRow[col]!;
    const aboveLeftId = previousRow[col - 1]!;

    const [nextId] = connections
      .entries()
      .find(
        ([id, connections]) =>
          id !== aboveLeftId &&
          connections.includes(leftId) &&
          connections.includes(aboveId),
      )!;

    row.push(nextId);

    // If found edge (edgeCount 3) or corner (edgeCount 2), break
    if (connections.get(nextId)!.length === edgeCount) {
      break;
    }
  }
}

untangleFirstRow();
untangleFirstColumn();

for (let row = 1; row < grid.length; row += 1) {
  untangleRow(grid[row]!, grid[row - 1]!, row === grid.length - 1 ? 2 : 3);
}

const part1 =
  grid[Math.floor(grid.length / 2)]![Math.floor(grid[0]!.length / 2)]!;

console.log("part 1: %d", part1);

function findCoordinates(id: number): { row: number; col: number } {
  for (let row = 0; row < grid.length; row += 1) {
    for (let col = 0; col < grid[0]!.length; col += 1) {
      if (grid[row]![col]! === id) {
        return { row, col };
      }
    }
  }

  throw new Error("id not found");
}

// Not bothering to write general purpose code for reorienting the grid in part 2

const id1coords = findCoordinates(1); // { row: 27, col: 36 }   actual: 47,30
const id2coords = findCoordinates(2); // { row: 9, col: 7 }     actual: 29,59
const id3coords = findCoordinates(3); // { row: 36, col: 31 }   actual: 56,35

// Upon inspection of the above:
// - We need to add 20 to row
// - We need to invert the column and add 66

const id2026coords = findCoordinates(2026); // { row: 26, col: 10 }

console.log("part 2: %d,%d", id2026coords.row + 20, -id2026coords.col + 66);
