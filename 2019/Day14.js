const fs = require('fs');
require('../inputs/utils.js');
const input = fs.readFileSync('../inputs/2019/day14.txt', { encoding: "utf8", flag: "r", })

let lines = input.split(/\n/g).map((x) => x.match(/(\d+ [A-Z]+)/g).map((y) => y.split(' ').map((z) => isNaN(z) ? z : +z)))
//console.log(lines)

const getOre = ([num, chem], [ore = 0, surplus = {}]){

}





let queue = [[1, 'FUEL']]
let ore = 0
while (queue.length) {
    let newQueue = []

    queue.forEach(([n, v]) => {
        //console.log(n,v)
        let t = lines.find((x) => x.at(-1)[1] === v).slice()
        if (t !== undefined) {
            console.log(n, v, t)
            let [tn, tv] = t.pop()

            if (t.at(-1)[1] !== 'ORE') {
                //newQueue.push(...t.map(([nn,nv])=>tn === 1 ? [nn*n,nv] : [n/tn*nn,nv]))
                newQueue.push(...t.map(([nn, nv]) => [Math.ceil(n / tn) * nn, nv]))
            } else {
                let [on, ok] = t[0]

                let rem = Math.sign(n % tn)
                console.log('ore added ', Math.ceil(n / tn) * on)
                ore += (Math.ceil(n / tn) * on)
            }

        }
    })
    console.log('ore', ore, 'newQueue ', newQueue)
    queue = newQueue.reduce((a, [cn, ck]) => {
        if (!a.some(([n, k]) => k === ck)) {
            return a.concat([[cn, ck]])
        } else {
            let ind = a.findIndex(([an, ak]) => ak === ck)
            return a.with(ind, [a[ind][0] + cn, ck])
        }
    }, [])
    console.log('post reduce ', queue)
}
console.log(ore)