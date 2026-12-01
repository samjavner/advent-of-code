import fs from "fs";

const thingIds = fs
  .readFileSync("day1/input.txt", "utf8")
  .split("\n")
  .filter((x) => x);

const thingCounts: Record<string, number> = {};
for (const id of thingIds) {
  thingCounts[id] = (thingCounts[id] ?? 0) + 1;
}

const sortedThingCounts = Object.entries(thingCounts).sort(
  ([, count1], [, count2]) => (count1 > count2 ? -1 : 1),
);

const commonThingIds = sortedThingCounts
  .slice(0, 3)
  .map(([id]) => Number(id)) as [number, number, number];

const part1 = commonThingIds[0] * commonThingIds[1] * commonThingIds[2];

console.log("part 1: %d", part1);

const uncommonThingIds = sortedThingCounts
  .slice(-3)
  .map(([id]) => Number(id)) as [number, number, number];

const part2 = uncommonThingIds[0] * uncommonThingIds[1] * uncommonThingIds[2];

console.log("part 2: %d", part2);
