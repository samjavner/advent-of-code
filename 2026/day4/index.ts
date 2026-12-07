import fs from "fs";

type Color = "r" | "o" | "y" | "g" | "b" | "v" | "?";
type Barcode = Color[];

const barcodes = fs
  .readFileSync("day4/input.txt", "utf8")
  .split("\n")
  .filter((x) => x)
  .map((x) => x.split("") as Barcode);

function getInstructions(barcode: Barcode): Color[] {
  for (let length = 1; length < barcode.length; length += 1) {
    let instructions: Color[] = [];
    let invalid: boolean = false;

    for (let position = 0; position < length; position += 1) {
      let instruction: Color = "?";
      for (let x = position; x < barcode.length; x += length) {
        const color = barcode[x]!;

        if (instruction === "?") {
          instruction = color;
          continue;
        }

        if (color === "?" || color === instruction) {
          continue;
        }

        invalid = true;
        break;
      }

      if (invalid) {
        break;
      }

      instructions.push(instruction);
    }

    if (!invalid) {
      return instructions;
    }
  }

  return barcode;
}

const part1 = barcodes
  .map((barcode) => getInstructions(barcode).length)
  .reduce((previous, current) => previous + current, 0);

console.log("part 1: %d", part1);

const oneBarcode = barcodes
  .map((barcode) => barcode.join(""))
  .join("")
  .split("") as Barcode;

const part2 = getInstructions(oneBarcode).length;

console.log("part 2: %d", part2);
