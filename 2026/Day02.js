const fs = require('fs');
require('../inputs/utils.js');
const [year, day] = [2026, 2]
const input = fs.readFileSync(`../inputs/advent_of_code/${year}/day${day}.txt`, { encoding: "utf8", flag: "a+", });

const waypoints = 'roygbv'.repeat(1000)
const program = input.trim().split('')

// Part 1
console.log(program.reduce(([dist, prevInd], next) => {
    let nextInd = waypoints.indexOf(next, prevInd + 1)
    dist += nextInd - prevInd
    return [dist, nextInd]
}, [0, 0])[0])

// Part 2
let counts = program.counts(), len = program.length, prevInd = 0, dist = 0

for (i = 0; i < len; i++) {
    let nextInd = Math.max(...Object.keys(counts).map((l) => waypoints.indexOf(l, prevInd + 1)))
    dist += nextInd - prevInd
    let key = waypoints[nextInd]

    if (counts[key] > 1) {
        counts[key]--
    } else {
        delete counts[key]
    }
    prevInd = nextInd
}

console.log(dist)