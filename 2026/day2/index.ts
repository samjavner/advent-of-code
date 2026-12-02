import fs from "fs";

type Color = "r" | "o" | "y" | "g" | "b" | "v";

const instructions = fs
  .readFileSync("day2/input.txt", "utf8")
  .split("\n")[0]
  ?.split("") as Color[];

const waypoints: Record<Color, number> = {
  r: 0,
  o: 1,
  y: 2,
  g: 3,
  b: 4,
  v: 5,
};

let current: Color = "r";
let part1 = 0;
for (const next of instructions) {
  part1 +=
    current === next ? 6 : (waypoints[next] - waypoints[current] + 6) % 6;
  current = next;
}

console.log("part 1: %d", part1);

const counts: Record<Color, number> = {
  r: 0,
  o: 0,
  y: 0,
  g: 0,
  b: 0,
  v: 0,
};
for (const color of instructions) {
  counts[color] += 1;
}

// Greedy, example: rrrrrrrrrvvvvvvbbbbgggggyyyyyoooo
// Moves 6 every time, except on color change moves 5
// A color can be absent from the instructions entirely and this formula still works
const part2 =
  6 * counts.r +
  (6 * counts.v - 1) +
  (6 * counts.b - 1) +
  (6 * counts.g - 1) +
  (6 * counts.y - 1) +
  (6 * counts.o - 1);

console.log("part 2: %d", part2);
