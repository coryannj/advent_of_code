const fs = require('fs');
require('../inputs/utils.js');
const [year, day] = [2022, 19]
const input = fs.readFileSync(`../inputs/advent_of_code/${year}/day${day}.txt`, { encoding: "utf8", flag: "a+", });


console.log(input.split(/[\r\n]+/))

let blueprints = input.split(/[\r\n]+/).map((x) => {
    //console.log(x.match(/\d+/g).slice(1).map(Number))
    let [ore, clay, obs1, obs2, geo1, geo2] = x.match(/\d+/g).slice(1).map(Number)
    return [[ore, 0, 0, 0], [clay, 0, 0, 0], [obs1, obs2, 0, 0], [0, geo1, geo2, 0]]
    //Blueprint 1: Each ore robot costs 4 ore. Each clay robot costs 4 ore. Each obsidian robot costs 3 ore and 9 clay. Each geode robot costs 3 ore and 7 obsidian.
})

//console.log(blueprints)

const collect = ([bots, resources]) => {
    //console.log('collect', 'bots is ', bots, 'resources is ', resources, resources.map((r, i) => r + bots[i]))
    return resources.map((r, i) => r + bots[i])
}

const build = ([bots, resources], costs) => {
    //console.log(costs.map((c, i) => c.map((r, ri) => [r, resources[i], r <= resources[ri]])))

    return costs.flatMap((c, ci) => c.every((r, ri) => r <= resources[ri]) ? [[bots.with(ci, bots[ci] + 1), collect([bots, resources.map((or, oi) => or - c[oi])])]] : [])
    //return costs.flatMap(([o2, c2, ob2, g2], i) => o2 <= o && c2 <= c && ob2 < ob && g2 <= g ? [[bots.with(i, bots[i] + 1), collect([bots, [o - o2, c - c2, ob - ob2, g - g2]])]] : [])
}


const startState = [[1, 0, 0, 0], [0, 0, 0, 0]]



// oreR,clayR,obsR,geoR,ore,clay,obs

let memo = {}
let time = 24
let queue = [structuredClone(startState)]
let startKey = JSON.stringify(startState[0])
let currBlueprint = blueprints[0]
let max = currBlueprint.map((x, i, a) => Math.max(...a.map((y) => y[i])))
max[3] = Infinity

//console.log('buildtest', build([[3, 9, 7, 0], [3, 9, 21, 0]], blueprints[0]), max)

for (t = 0; t < time; t++) {

    queue = queue.flatMap((state) => {
        //console.log('       ')
        //console.log('state is ', state)
        let collectTotal = collect(state)
        let buildStates = build(state, currBlueprint)
        //console.log('collectTotal', collectTotal, ' build', buildStates)
        return [[state[0], collectTotal]].concat(buildStates)
    }).filter((state) => {
        let key = JSON.stringify(state)
        //console.log('key is ', key)
        //if (key === startKey) return true
        let lookup = memo[key]
        if (!lookup && state[0].every((b, bi) => b <= max[bi])) {
            memo[key] = t
            return true
        }
        return false
    })
    console.log('t,q len', t, queue.length)
}
console.log(queue.sort((a, b) => b[0][3] - a[0][3]).slice(0, 10))