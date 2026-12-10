import fs from "fs";

type LocationInstruction =
  | {
      type: "at";
      name: string;
      x: number;
      y: number;
    }
  | {
      type: "relative";
      name: string;
      from: string;
      x: number;
      y: number;
    }
  | {
      type: "between";
      name: string;
      loc1: string;
      loc2: string;
    };

type Location = { x: number; y: number };

const instructions = fs
  .readFileSync("day7/input.txt", "utf8")
  .split("\n")
  .filter((x) => x)
  .map<LocationInstruction>((instruction) => {
    if (instruction.includes("is at")) {
      // A is at x,y
      const [name, coordinates] = instruction.split(" is at ") as [
        string,
        string,
      ];
      const [x, y] = coordinates.split(",").map(Number) as [number, number];

      return {
        type: "at",
        name,
        x,
        y,
        raw: instruction,
      };
    } else if (instruction.includes("from")) {
      // A is x,y from B
      const [name, remainder] = instruction.split(" is ") as [string, string];
      const [coordinates, from] = remainder.split(" from ") as [string, string];
      const [x, y] = coordinates.split(",").map(Number) as [number, number];

      return {
        type: "relative",
        name,
        from,
        x,
        y,
        raw: instruction,
      };
    } else if (instruction.includes("is between")) {
      // A is between B and C
      const [name, locations] = instruction.split(" is between ") as [
        string,
        string,
      ];
      const [loc1, loc2] = locations.split(" and ") as [string, string];

      return {
        type: "between",
        name,
        loc1,
        loc2,
        raw: instruction,
      };
    } else {
      throw new Error("Invalid instruction");
    }
  });

// From manual inspection, the data contains a lot of sets of rules in the format:
//
// A is between B and C (or C and B)
// D is between E and F (or F and E)
// E is X,Y from C
// B is -X,-Y from F
//
// In said cases we can insert the following implied instruction:
//
// D is X,Y from A

const instructionsToAdd: LocationInstruction[] = [];
for (let b1 = 0; b1 < instructions.length; b1 += 1) {
  const between1 = instructions[b1]!;
  if (between1.type !== "between") {
    continue;
  }

  for (let b2 = b1 + 1; b2 < instructions.length; b2 += 1) {
    const between2 = instructions[b2]!;
    if (between2.type !== "between") {
      continue;
    }

    const permutations = [
      {
        relative1: { name: between2.loc1, from: between1.loc2 },
        relative2: { name: between1.loc1, from: between2.loc2 },
      },
      {
        relative1: { name: between2.loc2, from: between1.loc2 },
        relative2: { name: between1.loc1, from: between2.loc1 },
      },
      {
        relative1: { name: between2.loc1, from: between1.loc1 },
        relative2: { name: between1.loc2, from: between2.loc2 },
      },
      {
        relative1: { name: between2.loc2, from: between1.loc1 },
        relative2: { name: between1.loc2, from: between2.loc1 },
      },
    ];

    for (const permutation of permutations) {
      const relative1 = instructions.find(
        (instruction) =>
          instruction.type === "relative" &&
          instruction.name === permutation.relative1.name &&
          instruction.from === permutation.relative1.from,
      ) as (LocationInstruction & { type: "relative" }) | undefined;

      const relative2 = instructions.find(
        (instruction) =>
          instruction.type === "relative" &&
          instruction.name === permutation.relative2.name &&
          instruction.from === permutation.relative2.from,
      ) as (LocationInstruction & { type: "relative" }) | undefined;

      if (
        relative1 &&
        relative2 &&
        relative1.x === -relative2.x &&
        relative1.y === -relative2.y
      ) {
        instructionsToAdd.push({
          type: "relative",
          name: between2.name,
          from: between1.name,
          x: relative1.x,
          y: relative1.y,
        });
      }
    }
  }
}
instructions.push(...instructionsToAdd);

const nameLocations = new Map<string, Location | undefined>();
const locationNames = new Map<string, string[]>();
const resolved = new Set<number>();

function resolveInstruction(index: number, name: string, location: Location) {
  resolved.add(index);
  nameLocations.set(name, location);
  const locationKey = `${location.x},${location.y}`;
  const names = locationNames.get(locationKey) ?? [];
  names.push(name);
  locationNames.set(locationKey, names);
}

function resolveInstructions() {
  while (true) {
    function resolve(index: number, name: string, location: Location) {
      resolveInstruction(index, name, location);
      madeProgress = true;
    }

    let madeProgress = false;
    for (let i = 0; i < instructions.length; i += 1) {
      if (resolved.has(i)) {
        continue;
      }

      const instruction = instructions[i]!;

      switch (instruction.type) {
        case "at":
          resolve(i, instruction.name, {
            x: instruction.x,
            y: instruction.y,
          });
          break;
        case "relative":
          const from = nameLocations.get(instruction.from);
          const to = nameLocations.get(instruction.name);

          if (from) {
            resolve(i, instruction.name, {
              x: from.x + instruction.x,
              y: from.y + instruction.y,
            });
          } else if (to) {
            resolve(i, instruction.from, {
              x: to.x - instruction.x,
              y: to.y - instruction.y,
            });
          }
          break;
        case "between":
          const loc1 = nameLocations.get(instruction.loc1);
          const loc2 = nameLocations.get(instruction.loc2);
          const halfway = nameLocations.get(instruction.name);

          if (loc1 && loc2) {
            resolve(i, instruction.name, {
              x: (loc1.x + loc2.x) / 2,
              y: (loc1.y + loc2.y) / 2,
            });
          } else if (loc1 && halfway) {
            resolve(i, instruction.loc2, {
              x: loc1.x + 2 * (halfway.x - loc1.x),
              y: loc1.y + 2 * (halfway.y - loc1.y),
            });
          } else if (loc2 && halfway) {
            resolve(i, instruction.loc1, {
              x: loc2.x + 2 * (halfway.x - loc2.x),
              y: loc2.y + 2 * (halfway.y - loc2.y),
            });
          }
          break;
      }
    }

    if (!madeProgress) {
      break;
    }
  }
}

function combineLocations() {
  const replacements: { canonicalName: string; otherName: string }[] = [];

  for (const [locationKey, names] of locationNames.entries()) {
    if (names.length > 1) {
      const [canonicalName, ...otherNames] = names as [string, ...string[]];
      locationNames.set(locationKey, [canonicalName]);

      for (const otherName of otherNames) {
        replacements.push({ canonicalName, otherName });
      }
    }
  }

  const groups: { canonicalName: string; otherNames: string[] }[] = [];
  function addGroup(name1: string, name2: string) {
    for (const group of groups) {
      if (group.canonicalName === name1 || group.otherNames.includes(name1)) {
        if (
          group.canonicalName !== name2 &&
          !group.otherNames.includes(name2)
        ) {
          group.otherNames.push(name2);
          return;
        }
      } else if (
        group.canonicalName === name2 ||
        group.otherNames.includes(name2)
      ) {
        if (
          group.canonicalName !== name1 &&
          !group.otherNames.includes(name1)
        ) {
          group.otherNames.push(name1);
          return;
        }
      }
    }
    groups.push({ canonicalName: name1, otherNames: [name2] });
  }

  for (let i1 = 0; i1 < instructions.length; i1 += 1) {
    const instruction1 = instructions[i1]!;

    for (let i2 = i1 + 1; i2 < instructions.length; i2 += 1) {
      const instruction2 = instructions[i2]!;

      if (
        instruction1.type === "relative" &&
        instruction2.type === "relative"
      ) {
        if (
          instruction1.name === instruction2.name &&
          instruction1.x === instruction2.x &&
          instruction1.y === instruction2.y &&
          instruction1.from !== instruction2.from
        ) {
          addGroup(instruction1.from, instruction2.from);
        } else if (
          instruction1.from === instruction2.from &&
          instruction1.x === instruction2.x &&
          instruction1.y === instruction2.y &&
          instruction1.name !== instruction2.name
        ) {
          addGroup(instruction1.name, instruction2.name);
        } else if (
          instruction1.from === instruction2.name &&
          instruction1.x === -instruction2.x &&
          instruction1.y === -instruction2.y &&
          instruction1.name !== instruction2.from
        ) {
          addGroup(instruction1.name, instruction2.from);
        } else if (
          instruction1.name === instruction2.from &&
          instruction1.x === -instruction2.x &&
          instruction1.y === -instruction2.y &&
          instruction1.from !== instruction2.name
        ) {
          addGroup(instruction1.from, instruction2.name);
        }
      }

      if (
        instruction1.type === "between" &&
        instruction2.type === "between" &&
        instruction1.name === instruction2.name
      ) {
        if (
          instruction1.loc1 === instruction2.loc1 &&
          instruction1.loc2 !== instruction2.loc2
        ) {
          addGroup(instruction1.loc2, instruction2.loc2);
        } else if (
          instruction1.loc2 === instruction2.loc2 &&
          instruction1.loc1 !== instruction2.loc1
        ) {
          addGroup(instruction1.loc1, instruction2.loc1);
        } else if (
          instruction1.loc2 === instruction2.loc1 &&
          instruction1.loc1 !== instruction2.loc2
        ) {
          addGroup(instruction1.loc1, instruction2.loc2);
        } else if (
          instruction1.loc1 === instruction2.loc2 &&
          instruction1.loc2 !== instruction2.loc1
        ) {
          addGroup(instruction1.loc2, instruction2.loc1);
        }
      }

      if (
        instruction1.type === "between" &&
        instruction2.type === "between" &&
        ((instruction1.loc1 === instruction2.loc1 &&
          instruction1.loc2 === instruction2.loc2) ||
          (instruction1.loc1 === instruction2.loc2 &&
            instruction1.loc2 === instruction2.loc1)) &&
        instruction1.name !== instruction2.name
      ) {
        addGroup(instruction1.name, instruction2.name);
      }
    }
  }

  for (const { canonicalName, otherNames } of groups) {
    for (const otherName of otherNames) {
      replacements.push({ canonicalName, otherName });
    }
  }

  for (const { canonicalName, otherName } of replacements) {
    if (nameLocations.has(otherName) && !nameLocations.has(canonicalName)) {
      nameLocations.set(canonicalName, nameLocations.get(otherName));
    }

    for (const instruction of instructions) {
      switch (instruction.type) {
        case "at":
          if (instruction.name === otherName) {
            instruction.name = canonicalName;
          }
          break;
        case "relative":
          if (instruction.name === otherName) {
            instruction.name = canonicalName;
          }
          if (instruction.from === otherName) {
            instruction.from = canonicalName;
          }
          break;
        case "between":
          if (instruction.name === otherName) {
            instruction.name = canonicalName;
          }
          if (instruction.loc1 === otherName) {
            instruction.loc1 = canonicalName;
          }
          if (instruction.loc2 === otherName) {
            instruction.loc2 = canonicalName;
          }
      }
    }
  }
}

while (true) {
  const previous = nameLocations.size;

  resolveInstructions();
  combineLocations();

  if (previous === nameLocations.size) {
    break;
  }
}

const part1 = nameLocations.get("SHOVEL");

console.log("part 1: %d,%d", part1?.x, part1?.y);

const part2 = nameLocations.get("X");

console.log("part 2: %d,%d", part2?.x, part2?.y);
