const fs = require('fs');
require('../inputs/utils.js');
const [year, day] = [2026, 1]
const input = fs.readFileSync(`../inputs/advent_of_code/${year}/day${day}.txt`, { encoding: "utf8", flag: "a+", });

const solve = (input) => {
    let sorted = Object.entries(input.trim().split(/[\r\n]+/).map(Number).counts()).sort((a, b) => a[1] - b[1])
    return [sorted.slice(-3), sorted.slice(0, 3)].map((x) => x.reduce((a, c) => a * c[0], 1))
}

console.log(solve(input))