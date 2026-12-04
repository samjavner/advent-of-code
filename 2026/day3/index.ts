import fs from "fs";

type Ground = ".";
type Tree = "#";
type Square = Ground | Tree;

const map = fs
  .readFileSync("day3/input.txt", "utf8")
  .split("\n")
  .filter((x) => x)
  .map((x) => x.split("") as Square[]);

const width = map[0]!.length;
const height = map.length;

let part1 = 0;
for (let r1 = 0; r1 < height - 1; r1 += 1) {
  for (let c1 = 0; c1 < width - 1; c1 += 1) {
    if (map[r1]![c1] === ".") {
      continue;
    }

    for (let size = 1; size < height - r1; size += 1) {
      const r2 = r1 + size;
      const c2 = c1 + size;

      if (
        map[r1]![c2] === "#" &&
        map[r2]![c1] === "#" &&
        map[r2]![c2] === "#"
      ) {
        part1 += 1;
      }
    }
  }
}

console.log("part 1: %d", part1);

let part2 = 0;
for (let c1row = 0; c1row < height - 1; c1row += 1) {
  for (let c1col = 0; c1col < width - 1; c1col += 1) {
    if (map[c1row]![c1col] === ".") {
      continue;
    }

    // If we divide up the map into 4 quadrants around (c1row, c1col),
    // if we consider the quadrant where row >= c1row and col > c1col,
    // we will avoid double counting.
    for (let c2row = c1row; c2row < height; c2row += 1) {
      const drow = c2row - c1row;
      for (let c2col = c1col + 1; c2col < width; c2col += 1) {
        const dcol = c2col - c1col;

        const c3row = c2row + dcol;
        const c3col = c2col - drow;

        const c4row = c3row - drow;
        const c4col = c3col - dcol;

        if (
          map[c2row]?.[c2col] === "#" &&
          map[c3row]?.[c3col] === "#" &&
          map[c4row]?.[c4col] === "#"
        ) {
          part2 += 1;
        }
      }
    }
  }
}

console.log("part 2: %d", part2);
