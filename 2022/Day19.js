const fs = require('fs');
require('../inputs/utils.js');
const [year, day] = [2022, 19]
const input = fs.readFileSync(`../inputs/advent_of_code/${year}/day${day}.txt`, { encoding: "utf8", flag: "a+", });

let blueprints = input.trim().split(/[\r\n]+/).map((x) => {
    let [ore, clay, obs1, obs2, geo1, geo2] = x.match(/\d+/g).slice(1).map(Number)
    return [[ore, 0, 0, 0], [clay, 0, 0, 0], [obs1, obs2, 0, 0], [geo1, 0, geo2, 0]]

})

function* cto(targetBotId, margin, blueprint, maxTime, queue = [[0, [[1, 0, 0, 0], [0, 0, 0, 0]]]]) {

    let qLen = 0
    let states = new Map(Array(maxTime + 1).fill().map((x, i) => [i, []]))
    queue.forEach((s) => {
        if (s) {
            qLen++
            states.get(s[0]).push(s[1])
        }
    })
    let firstTarget
    let maxGeode
    if (!qLen) {
        return null
    } else {
        const maxBots = blueprint.map((x, i, a) => i < 3 ? Math.max(...a.map((y) => y[i])) : Infinity)
        let seen = new Set()

        for (const [t, arr] of states.entries()) {
            if (firstTarget && t > firstTarget + margin) break;
            if (!arr.length) continue;
            //console.log('           ')
            //console.log('t is ', t, 'arr.len', arr.length)
            for (const [bots, resources] of arr.values().filter((s) => !seen.has(JSON.stringify(s)))) {
                let key = JSON.stringify([bots, resources])
                seen.add(key)

                if (bots[targetBotId]) {
                    yield [t, [bots, resources]]
                    if (!firstTarget) {
                        //console.log('firsttarget is ', t)
                        firstTarget = t
                    }
                } else if (t === maxTime) {
                    if (targetBotId === 4 && (!maxGeode || resources.at(-1) > maxGeode)) {
                        //  console.log('last time found new max', resources.at(-1), maxGeode)
                        maxGeode = resources.at(-1)
                    }
                } else {


                    for (const [ind, cost] of blueprint.entries()) {
                        if (ind > targetBotId) break;
                        if (bots[ind] === maxBots[ind] || cost.some((c, ci) => c && bots[ci] === 0)) continue;

                        let haveResources = resources.every((r, ri) => r >= cost[ri])
                        let offset = haveResources ? 1 : Math.max(...cost.flatMap((c, ci) => c && resources[ci] < c ? [Math.ceil((c - resources[ci]) / bots[ci])] : [])) + 1

                        if (t + offset < maxTime) {
                            let newResources = resources.map((r, ri) => bots[ri] === maxBots[ri] ? maxBots[ri] : Math.min(maxBots[ri] * 2, r - cost[ri] + (offset * bots[ri])))
                            let newState = [bots.with(ind, bots[ind] + 1), newResources]
                            let newKey = JSON.stringify(newState)
                            if (!seen.has(newKey) && !states.get(t + offset).some(([b, r]) => b.every((bc, bi) => bc >= newState[0][bi]) && r.every((r, ri) => r >= newResources[ri]))) {
                                states.get(t + offset).push(newState)
                            }
                        } else if (ind === 3 && bots[ind]) {

                            let endGeo = resources[ind] + ((maxTime - t) * bots[ind])
                            if (!maxGeode || endGeo > maxGeode) {
                                // console.log('found new max', bots, resources, endGeo, maxGeode)
                                maxGeode = endGeo
                            }
                        }
                    }
                }
            }
            states.delete(t)
        }
    }


    if (targetBotId === 4) {
        //for()
        yield maxGeode
    }
    //queue.forEach(([t, s]) => states.get(t).push(s))
}
let t1 = performance.now()
let p1 = 0
let p2 = []

blueprints.forEach((b, bi) => {
    let oc1 = cto(2, 2, b, 24).take(Infinity)
    //console.log(oc.toArray().length)

    //oc.toArray().forEach((s) => console.log(s))

    let obs1 = cto(3, 1, b, 24, oc1).take(Infinity)
    //obs.toArray().forEach((s) => console.log(s))
    let geo1 = cto(4, 3, b, 24, obs1).take(Infinity)
    let p1result = geo1.next().value || 0
    p1 += ((bi + 1) * p1result)

    if (bi < 3) {
        let oc = cto(2, 2, b, 32).take(Infinity)
        //console.log(oc.toArray().length)

        //oc.toArray().forEach((s) => console.log(s))

        let obs = cto(3, 1, b, 32, oc).take(Infinity)
        //obs.toArray().forEach((s) => console.log(s))
        let geo = cto(4, 3, b, 32, obs).take(Infinity)
        let result = geo.next().value || 0
        //p1 += ((bi + 1) * result)
        p2.push(result)
    }

})
let t2 = performance.now()

console.log(p1)
console.log(p2, p2.reduce((a, c) => a * c, 1))
console.log(t2 - t1)
