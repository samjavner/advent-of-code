import fs from "fs";

const lines = fs.readFileSync("day8/input.txt", "utf8").split("\n");

const seed = lines[0]!.slice(6);
const passwordStart = Number(lines[1]!.slice(16)) - 1; // subtract 1 for zero indexing and more convenient math
const passwordLength = Number(lines[2]!.slice(17));

function getPasswordCharAt(pos: number) {
  if (pos < seed.length) {
    return seed[pos];
  }

  pos = pos - seed.length;

  // extended string containing passwords grows as triangle number, so invert triangle number to get current step n
  const n = Math.floor((Math.sqrt(8 * pos + 1) - 1) / 2) + 1;

  // how far we are before the next triangle number is how far we need to go past the step value (thereby reversing)
  const nextTriangleNumber = (n * (n + 1)) / 2;
  const newPos = n + nextTriangleNumber - pos - 2;

  return getPasswordCharAt(newPos);
}

function generatePassword(passwordStart: number) {
  let password = "";

  for (
    let pos = passwordStart;
    pos < passwordStart + passwordLength;
    pos += 1
  ) {
    password += getPasswordCharAt(pos);
  }

  return password;
}

const part1 = generatePassword(passwordStart);

console.log("part 1: %s", part1);

const part2 = generatePassword(passwordStart + 100000000000000);

console.log("part 2: %s", part2);
