const fs = require('fs');
require('../inputs/utils.js');
const [year, day] = [2026, 3]
const input = fs.readFileSync(`../inputs/advent_of_code/${year}/day${day}.txt`, { encoding: "utf8", flag: "a+", });

let lines = input.trim().split(/[\r\n]+/)