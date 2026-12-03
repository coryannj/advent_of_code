const fs = require('fs');
require('../inputs/utils.js');
const [year, day] = [2026, 3]
const input = fs.readFileSync(`../inputs/advent_of_code/${year}/day${day}.txt`, { encoding: "utf8", flag: "a+", });

const trees = input.trim().split(/[\r\n]+/).map((x) => x.split('')).flatMap((row, rowInd) => row.flatMap((val, colInd) => val === '#' ? [[rowInd, colInd]] : []))
const byRow = Map.groupBy(trees, (t) => t[0])
const byCol = Map.groupBy(trees.sort((a, b) => a[1] - b[1]), (t) => t[1])
const byPos = Object.fromEntries(byRow.entries().map(([r, arr]) => [r, Object.fromEntries(arr.map((t) => [t[1], true]))]))

let p1 = 0, p2 = 0

byRow.entries().forEach(([r, row]) => {
    row.forEach(([r1, c1], i, arr) => {
        p1 += arr.slice(i + 1).values().reduce((acc, [r2, c2]) => byPos?.[r1 + c2 - c1]?.[c1] && byPos?.[r1 + c2 - c1]?.[c2] ? acc + 1 : acc, 0)

        p2 += byCol.entries().filter(([c, col]) => c < c1).reduce((a, [c, col]) => a += col.filter(([r2, c2]) => r2 > r1 && byPos?.[r1 + c1 - c2]?.[c1 + r2 - r1] && byPos?.[r2 + c1 - c2]?.[c2 + r2 - r1]).length, 0)
    })
})

console.log(p1, p1 + p2)