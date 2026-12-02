const fs = require('fs');
require('../inputs/utils.js');
const [year, day] = [2022, 19]
const input = fs.readFileSync(`../inputs/advent_of_code/${year}/day${day}.txt`, { encoding: "utf8", flag: "a+", });

let blueprints = input.trim().split(/[\r\n]+/).map((x) => {
    let [ore, clay, obs1, obs2, geo1, geo2] = x.match(/\d+/g).slice(1).map(Number)
    return [[ore, 0, 0, 0], [clay, 0, 0, 0], [obs1, obs2, 0, 0], [geo1, 0, geo2, 0]]

})

//let maxBots = blueprints[0].map((x, i, a) => i < 3 ? Math.max(...a.map((y) => y[i])) : Infinity)

function* cto(targetBotId, blueprint, maxTime, queue = [[0, [[1, 0, 0, 0], [0, 0, 0, 0]]]]) {
    const maxBots = blueprint.map((x, i, a) => i < 3 ? Math.max(...a.map((y) => y[i])) : Infinity)
    let states = new Map(Array(maxTime + 1).fill().map((x, i) => [i, []]))
    queue.forEach(([t, s]) => states.get(t).push(s))

    let seen = new Set()
    let targetCost = blueprint?.[targetBotId]
    let firstTarget
    console.log('               ')
    console.log('               NEW LOOP                ')
    console.log('states is now ', states)
    console.log('maxBots is ', maxBots)
    console.log('blueprint is ', blueprint)
    console.log('targetBot is ', targetBotId, ' targetCost is ', targetCost)
    for (const [t, arr] of states.entries()) {
        if (firstTarget && t > firstTarget + 1) break;
        if (!arr.length) continue;
        console.log('           ')
        console.log('t is ', t, 'arr.len', arr.length)
        for (const [bots, resources] of arr.values().filter((s) => !seen.has(JSON.stringify(s)))) {
            let key = JSON.stringify([bots, resources])
            seen.add(key)

            if (targetCost && !resources.some((r, ri) => r < targetCost[ri])) {
                yield [t, [bots, resources]]
                //console.log('target hit')
                if (!firstTarget) firstTarget = t
                console.log('target hit', 'first target is ', firstTarget)
                continue;
            }

            for (const [botInd, botCount] of bots.entries()) {
                //console.log('botInd, botCount', botInd, botCount)
                if (botCount < maxBots[botInd]) {
                    let cost = blueprint[botInd]
                    //console.log('cost is ', cost)
                    let newBots = bots.with(botInd, botCount + 1)
                    let haveResources = !resources.some((r, ri) => r < cost[ri])
                    let offset = haveResources ? 1 : Math.max(...cost.flatMap((c, ci) => c && resources[ci] < c ? [Math.ceil((c - resources[ci]) / bots[ci])] : [])) + 1
                    if (t + offset <= maxTime) {
                        //if (!haveResources) console.log(cost, bots, resources, cost.flatMap((c, ci) => c && resources[ci] < c ? [Math.ceil((c - resources[ci]) / bots[ci])] : []))
                        let newResources = resources.map((r, ri) => Math.min(maxBots[ri], r - cost[ri] + (offset * bots[ri])))
                        let newState = [bots.with(botInd, botCount + 1), newResources]
                        let newKey = JSON.stringify(newState)
                        //console.log('botInd', botInd, haveResources, 'offset is ', offset, 'newTime is ', t + offset, 'newState is ', newState)
                        if (!seen.has(newKey)) states.get(t + offset).push(newState)
                    }

                    //let botMax = maxBots[ri]



                    // if (!resources.some((r, ri) => r < cost[ri])) {
                    //     //resources.map((r,ri)=>Math.min(maxBots[ri],r-cost[ri]+bots[ri]))
                    //     let newState = [newBots.slice(0), resources.map((r, ri) => Math.min(maxBots[ri], r - cost[ri] + bots[ri]))]
                    //     let newKey = JSON.stringify(newState)
                    //     if (!seen.has(newKey)) states.get(t + 1).push(newState)
                    // } else {

                    //     let buildTimeOffset = Math.ceil((oreCost - resources[0]) / bots[0]) + 1

                    //     //let buildTimeOffset = oreCost - resources[0] + 1
                    //     if (t + buildTimeOffset < maxTime) {
                    //         let newState = [newBots.slice(0), resources.with(0, Math.min(oreMax, resources[0] + (buildTimeOffset * bots[0]) - oreCost)).with(1, Math.min(clayMax, resources[1] + (buildTimeOffset * bots[1])))]
                    //         let newKey = JSON.stringify(newState)
                    //         console.log('build ore ', 'offset', buildTimeOffset, 'newTime', t + buildTimeOffset, ' new state', newState)
                    //         if (!seen.has(newKey)) states.get(t + buildTimeOffset).push(newState)
                    //     }



                    // }

                }

                if (botInd + 1 === targetBotId) break;
            }
        }

        if (t + 1 === maxTime) break;
    }
    if (targetBotId === 4) {
        yield* states.get(maxTime)
    }

}

let oc = cto(2, blueprints[0], 24).take(Infinity)
let obs = cto(3, blueprints[0], 24, oc).take(Infinity)
let geo = cto(4, blueprints[0], 24, obs).take(Infinity).toArray()
geo.forEach((s) => console.log(s))


// function* oreClayCollect(oreCost, clayCost, obsOreCost, obsClayCost, oreMax, clayMax, maxTime) {
//     let states = new Map(Array(maxTime + 1).fill().map((x, i) => [i, []]))
//     states.get(0).push([[1, 0, 0, 0], [0, 0, 0, 0]])
//     let seen = new Set()
//     let firstObsidian

//     for (const [t, arr] of states.entries()) {
//         if (firstObsidian && t > firstObsidian + 1) break;
//         console.log('t ', t, ' arr.length', arr.length)
//         for (const [bots, resources] of arr.values().filter((s) => !seen.has(JSON.stringify(s)))) {
//             let key = JSON.stringify([bots, resources])
//             seen.add(key)
//             if (resources[0] >= obsOreCost && resources[1] >= obsClayCost) {
//                 yield [t, [bots, resources]]
//                 if (!firstObsidian) {
//                     firstObsidian = t
//                 }
//                 continue;
//             }

//             if (bots[0] < oreMax) {
//                 let newBots = bots.with(0, bots[0] + 1)
//                 if (resources[0] >= oreCost) {
//                     let newState = [newBots.slice(0), resources.with(0, Math.min(oreMax, resources[0] - oreCost + bots[0])).with(1, Math.min(clayMax, resources[1] + bots[1]))]
//                     let newKey = JSON.stringify(newState)
//                     if (!seen.has(newKey)) states.get(t + 1).push(newState)
//                 } else {
//                     let buildTimeOffset = Math.ceil((oreCost - resources[0]) / bots[0]) + 1

//                     //let buildTimeOffset = oreCost - resources[0] + 1
//                     if (t + buildTimeOffset < maxTime) {
//                         let newState = [newBots.slice(0), resources.with(0, Math.min(oreMax, resources[0] + (buildTimeOffset * bots[0]) - oreCost)).with(1, Math.min(clayMax, resources[1] + (buildTimeOffset * bots[1])))]
//                         let newKey = JSON.stringify(newState)
//                         console.log('build ore ', 'offset', buildTimeOffset, 'newTime', t + buildTimeOffset, ' new state', newState)
//                         if (!seen.has(newKey)) states.get(t + buildTimeOffset).push(newState)
//                     }
//                 }
//             }

//             // build clay
//             if (bots[1] < clayMax) {
//                 let newBots = bots.with(1, bots[1] + 1)
//                 if (resources[0] >= clayCost) {
//                     let newState = [newBots.slice(0), resources.with(0, Math.min(oreMax, resources[0] - clayCost + bots[0])).with(1, Math.min(clayMax, resources[1] + bots[1]))]
//                     let newKey = JSON.stringify(newState)
//                     if (!seen.has(newKey)) states.get(t + 1).push(newState)
//                 } else {
//                     let buildTimeOffset = Math.ceil((clayCost - resources[0]) / bots[0]) + 1
//                     if (t + buildTimeOffset < maxTime) {
//                         let newState = [newBots.slice(0), resources.with(0, Math.min(oreMax, resources[0] + (buildTimeOffset * bots[0]) - clayCost)).with(1, Math.min(clayMax, resources[1] + (buildTimeOffset * bots[1])))]
//                         let newKey = JSON.stringify(newState)
//                         console.log('build clay ', 'offset', buildTimeOffset, 'newTime', t + buildTimeOffset, ' new state', newState)
//                         if (!seen.has(newKey)) states.get(t + buildTimeOffset).push(newState)
//                     }
//                 }
//             }
//         }
//         states.delete(t)
//     }
// }

// let ss = oreClayCollect(4, 2, 3, 14, 4, 14, 24).take(Infinity).toArray()
// ss.forEach((s) => console.log(s))










// // // start end blueprint target
// // // credit all resources when bot is built
// // // jump ahead to state when next bot can be built
// // // start with ore/clay only

// // const buildEverySecond = (t, max) => Array(t).fill(0).map((x, i) => i).map((sum = 0, v => Math.min(max, sum += v)))
// // const creditResource = (t, max) => Array(t).fill().map((x, i) => Math.min(i, max))

// // //let maxBots = blueprints[0].map((x, i, a) => i < 3 ? Math.max(...a.map((y) => y[i])) : Infinity)

// // let maxBots = [4, 25, 25, 25]
// // let [bOre, bClay, bObs, bGeo] = maxBots.map((max) => buildEverySecond(24, max))

// // let [cOre, cClay, cObs, cGeo] = maxBots.map((max) => creditResource(24, max))
// // //console.log([cOre, cClay, cObs, cGeo])
// // console.log(cOre, cClay)

// // let dResources = Array(24).fill(0).map((x) => x)

// // // last build time??





// // //currTime,currBots,currResources,maxTime,maxResource
// // // [t,bots,resources]

// // // [0,[1,0,0],[0,0,0,0]]


// // const buildOre = ([t,bots,resources],cost,maxTime,maxResource) => {
// //     let buildTime = (cost-resources[0]+1)
// // }


// // // const buildOre = ([t, bots, resources], cost, maxResource) => {
// // //     let buildTime = resources[0].findIndex((r, ri, a) => ri > t && a?.[ri - 1] >= cost)
// // //     return [buildTime, bots.with(0, bots[0] + 1), structuredClone(resources).map((x, i) => i > 0 ? x : x.map((y, yi) => yi < buildTime ? y : Math.min(maxResource, (y - cost) + (cOre[yi - buildTime + 1] * bots[0]) + cOre[yi - buildTime])))]
// // // }

// // //[0, 1, 2, 3, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4]
// // //[0, 1, 2, 3, 4, 1, 2, 3, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4]
// // //[0, 0, 0, 0, 0, 0, 1, 2, 3, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4, 4]



// // let sState = [cOre.slice(0)].concat([dResources.slice(0), dResources.slice(0), dResources.slice(0)])
// // let nState = buildOre([0, [1, 0, 0, 0], sState], 4, 24, 4)
// // console.log('nState is ', nState)
// // console.log(buildOre(nState, 4, 24, 4))





// // console.log(Array(24 + 1).fill(0).map((x, i) => i).cumSum())
// // console.log(Array(24 + 1).fill().map((x, i) => i))






// // //console.log(maxGeoBots)

// // const construction = (blueprint, time) => {
// //     let memo = {}
// //     let seen = new Set()
// //     let maxBots = blueprint.map((x, i, a) => i < 3 ? Math.max(...a.map((y) => y[i])) : Infinity)
// //     const maxGeoBots = Array(time + 1).fill().map((x, i) => i).cumSum()
// //     let baseState = [0, [[1, 0, 0, 0], [0, 0, 0, 0]]]
// //     memo[JSON.stringify(baseState[1][0])] = [[-1, -1, -1, -1]]
// //     let queue = [baseState]
// //     let maxGeodes = 0
// //     console.log('queue is ', queue)
// //     const mostGeodes = ([t, [b, r]]) => ((time - t) * b.at(-1) + maxGeoBots[time - t - 1]) >= maxGeodes
// //     const validState = ([t, [b, r]]) => {
// //         let key = JSON.stringify(b)
// //         //let seenKey = JSON.stringify([b, r])
// //         //if (seen.has(seenKey)) return false
// //         //seen.add(seenKey)
// //         if (!memo[key] || !memo[key][t]) {
// //             if (!memo[key]) memo[key] = Array(time + 1).fill().map((x) => [-1, -1, -1, -1])
// //             memo[key][t] = r
// //             //console.log('memo set first time', memo[key][t])
// //             if (r.at(-1) > maxGeodes) maxGeodes = r.at(-1)
// //             return true
// //         } else {
// //             //console.log('hit cache', t, b, r, memo[key], mostGeodes([t, [b, r]]))
// //             if (memo[key].some((m) => m.every((c, ci) => c >= r[ci])) || !mostGeodes([t, [b, r]])) {
// //                 //if (r.every((c, ci) => c >= memo[b][t][ci]) && (mostGeodes([t, [b, r]]) > maxGeodes)) {
// //                 //r.forEach((c, ci) => memo[key][t][ci] = c)
// //                 return false
// //             } else {
// //                 if (r.every((c, ci) => c > memo[key][t][ci])) {
// //                     //console.log('memo updated', memo[key][t], r, 'queue.length', queue.length)
// //                     memo[key][t] = r

// //                 }
// //                 if (r.at(-1) > maxGeodes) maxGeodes = r.at(-1)
// //                 return true
// //             }
// //         }
// //     }

// //     const collect = ([bots, resources]) => {
// //         //console.log('bots ', bots, ' resources', resources)
// //         return resources.map((r, i) => r + bots[i])
// //     }
// //     for (m = 0; m < time; m++) {
// //         //memo = {}
// //         queue = queue.values().flatMap(([t, [bots, resources]]) => {
// //             //console.log(t, bots, resources)
// //             //if (!validState([t, [bots, resources]])) return []
// //             let cTotal = collect([bots, resources])
// //             if (t + 1 === time) {
// //                 //console.log('at end', [t, [bots, resources]])
// //                 if (cTotal.at(-1) > maxGeodes) {
// //                     maxGeodes = cTotal.at(-1)
// //                     console.log('new max found', [t, [bots, resources]])
// //                 }
// //                 return []
// //             } else {
// //                 let result = []
// //                 if (validState([t + 1, [bots, cTotal]])) result.push([t + 1, [bots, cTotal]])

// //                 bots.keys().filter((k) => bots[k] < maxBots[k]).forEach((bi) => {
// //                     let cost = blueprint[bi]
// //                     if (cost.every((c, ci) => c <= resources[ci])) {
// //                         let newState = [t + 1, [bots.with(bi, bots[bi] + 1), collect([bots, resources.map((r, ri) => r - cost[ri])])]]
// //                         if (validState(newState)) result.push(newState)
// //                     }
// //                 })
// //                 return result
// //             }
// //         }).toArray()
// //         console.log(m, queue.length, Object.keys(memo).length, maxGeodes, maxBots.map((x, i) => queue.some(([t, [b, r]]) => b[i] === x)))
// //     }








// //     // const build = ([bots, resources], costs) => costs.flatMap((c, ci) => c.every((r, ri) => r <= resources[ri]) ? [[bots.with(ci, bots[ci] + 1), collect([bots, resources.map((or, oi) => or - c[oi])])]] : [])

// //     // for (const [t, [bots, resources]] of queue.values().filter((s) => validState(s))) {
// //     //     //console.log([t, [bots, resources]])
// //     //     let cTotal = collect([bots, resources])
// //     //     if (t + 1 === time) {
// //     //         console.log('at end', [t, [bots, resources]])
// //     //         if (cTotal.at(-1) > maxGeodes) maxGeodes = cTotal.at(-1)
// //     //     } else {
// //     //         if (validState([t + 1, [bots, cTotal]])) queue.push([t + 1, [bots, cTotal]])

// //     //         bots.keys().filter((k) => bots[k] < maxBots[k]).forEach((bi) => {
// //     //             let cost = blueprint[bi]
// //     //             if (cost.every((c, ci) => c <= resources[ci])) {
// //     //                 let newState = [t + 1, [bots.with(bi, bots[bi] + 1), collect([bots, resources.map((r, ri) => r - cost[ri])])]]
// //     //                 if (validState(newState)) queue.push(newState)
// //     //             }
// //     //         })

// //     //     }
// //     // }

// //     return maxGeodes

// // }

// // let total = 0

// // blueprints.slice(0, 3).forEach((b, i) => {
// //     let geodes = construction(b, 24)
// //     console.log(i, b, geodes)
// //     total += ((i + 1) * geodes)
// // })
// // console.log(total)

// // let p2 = []

// // blueprints.slice(0, 3).forEach((b, i) => {
// //     let geodes = construction(b, 32)
// //     console.log(i, b, geodes)
// //     p2.push(geodes)
// // })
// // console.log(p2, p2.reduce((a, c) => a * c, 1))
// // // // oreR,clayR,obsR,geoR,ore,clay,obs

// // // let memo = new Set()
// // // let time = 24

// // // let startKey = JSON.stringify(startState[0])
// // // let currBlueprint = blueprints[0]
// // // console.log('   ')

// // // let max = currBlueprint.map((x, i, a) => Math.max(...a.map((y) => y[i])))
// // // max[3] = Infinity

// // // console.log('time is ', time, 'blueprint is', currBlueprint, ' max is ', max)
// // // let queue = [structuredClone(startState)]
// // // //console.log('buildtest', build([[3, 9, 7, 0], [3, 9, 21, 0]], blueprints[0]), max)

// // // for (t = 0; t < time; t++) {

// // //     queue = queue.values().flatMap((state) => {
// // //         //console.log('       ')
// // //         //console.log('state is ', state)
// // //         let collectTotal = collect(state)
// // //         let buildStates = build(state, currBlueprint)
// // //         //console.log(t, 'collect only', state, [state[0], collectTotal])
// // //         //console.log('collectTotal', collectTotal, ' build', buildStates)
// // //         return [[state[0], collectTotal]].concat(buildStates).filter((state) => {
// // //             let key = JSON.stringify(state)
// // //             //console.log('key is ', key)
// // //             //if (key === startKey) return true
// // //             // if (t >= 4) {
// // //             //     console.log('key is ', key, state, !memo.has(key), state[0].every((b, bi) => b <= max[bi]))

// // //             // }
// // //             if (!memo.has(key) && state[0].every((b, bi) => b <= max[bi])) {
// // //                 memo.add(key)
// // //                 return true
// // //             } else {
// // //                 return false
// // //             }

// // //         })
// // //     }).toArray()


// // //     //console.log('t,q len', t, queue.length)
// // // }


// // // //console.log(queue.toArray().filter((s) => s[0][2]))
// // // let result = queue.sort((a, b) => {
// // //     if (a[1][3] === b[1][3]) {
// // //         if (a[1][2] === b[1][2]) {
// // //             if (a[1][1] === b[1][1]) {
// // //                 return b[1][0] - a[1][0]
// // //             } else {
// // //                 return b[1][1] - a[1][1]
// // //             }
// // //         } else {
// // //             return b[1][2] - a[1][2]
// // //         }
// // //     } else {
// // //         return b[1][3] - a[1][3]
// // //     }
// // // })
// // // console.log('   ')
// // // console.log(time, result.slice(0, 10))
// // // //console.log(result.filter(([b, r]) => b[0] > 2))
// // // //console.log(result.slice(0, 10).map((s) => [s[0], collect(s)]))
// // // console.log(memo.size)
// // // //console.log(memo)