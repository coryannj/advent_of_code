const fs = require('fs');
require('../inputs/utils.js');
const [year, day] = [2026, 4]
const input = fs.readFileSync(`../inputs/advent_of_code/${year}/day${day}.txt`, { encoding: "utf8", flag: "a+", });

const lines = input.trim().split(/[\r\n]+/)

const findMin = (ins) => {
    let counts = Object.values(ins.split('').reduce((a, c, i) => {
        if (c === '?') return a
        a[c] ? a[c].push(i) : a[c] = [i]
        return a
    }, {}))

    let minLen = counts.length, maxLen = ins.length

    if (minLen <= 1) return 1

    const hasMod = (arr, curr, mod) => arr.some((v) => v % mod === curr)

    for (l = minLen; l < maxLen; l++) {
        outer: {
            for (k = 0; k < minLen; k++) {
                if (counts.findIndex((inds) => hasMod(inds, k, l)) !== counts.findLastIndex((inds) => hasMod(inds, k, l))) break outer
            }
            return l
        }
    }

    return maxLen
}

let p1 = lines.reduce((a, c) => a + findMin(c), 0)
let p2 = findMin(lines.join(''))

console.log(p1, p2)
