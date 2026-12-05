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

    for (l = minLen; l < maxLen; l++) {
        outer: {
            let mod = counts.map((c)=>new Set(c.map((y)=>y%l)))

            for(j=1;j<minLen;j++){
                if(!mod[0].isDisjointFrom(mod[j])) break outer
                if(j+1 === minLen) return l
                mod[0] = mod[0].union(mod[j])
            }
        }
    }

    return maxLen
}

let p1 = lines.reduce((a, c) => a + findMin(c), 0)
let p2 = findMin(lines.join(''))

console.log(p1, p2)
