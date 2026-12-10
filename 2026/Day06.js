const fs = require('fs');
require('../inputs/utils.js');
const [year, day] = [2026, 6]
const input = fs.readFileSync(`../inputs/advent_of_code/${year}/day${day}.txt`, { encoding: "utf8", flag: "a+", });

let lines = input.trim().split(/[\r\n]+/g).map((x)=>x.match(/\d+/g))

let adj = {}

lines.forEach(([n, ...rest])=>{

            if(!adj[n]){
            adj[n] = new Set()
        }
    rest.forEach((r)=>{
        if(!adj[r]){
            adj[r] = new Set()
        }

        adj[r].add(n)
        adj[n].add(r)
        
    })
   
})

//console.log(adj)

let queue = new Set(Object.keys(adj).filter((k)=>adj[k].size<=3))
//console.log(queue)

//console.log(queue.filter((k)=>))

let seen = new Set()
let p1

while(queue.size){
    seen = seen.union(queue)
    queue = new Set(queue.values().flatMap((k)=>adj[k].difference(seen)))
    if(queue.size === 1)p1 = [...queue][0]
}

console.log(p1)

let p2Ids = new Set(['1','2','3','2026'])

let p2Seen = new Set()
let p2Queue = new Set([p1])
let dist = 0

let p2Dist = {}

while(!p2Seen.isSupersetOf(p2Ids)){
    p2Seen = p2Seen.union(p2Queue)
    dist++
    p2Queue = new Set(p2Queue.values().flatMap((k)=>adj[k].difference(p2Seen)))
    p2Ids.values().forEach((k)=>{
        if(!p2Dist[k] &&p2Queue.has(k)){
            p2Dist[k] = dist
        }
    })      
}

console.log(p2Dist)
let p2Beacons = {1:[47,30],2:[29,59],3:[56,35]}





let grid = {}

let cNeighbours = adj[p1].values().map((k)=>[k,adj[k]]).toArray()

let [lk,ln] = cNeighbours[0]
//console.log(lk,ln)

let [rk,rn] = cNeighbours.find(([k,v])=>k !== lk && v.intersection(ln).size === 1)

grid[p1] = {L:lk,R:rk}

let ud = cNeighbours.filter(([k,v])=>k !== lk && k !== rk)

grid[p1]['U'] = ud[0][0]
grid[p1]['D'] = ud[1][0]

console.log(grid[p1])

const cDirs = [['U','L'],['U','R'],['D','R'],['D','L']]

const oppDirs = {L:R,R:L,U:D,D:U}

const makeSides = (k) => {
    let neighbours = adj[k].values().map((k)=>[k,adj[k]]).toArray()

    let inGrid = Object.entries(grid[k])
    let inGridDirs = inGrid.map((x)=>x[0])

    let inGridKeys = inGrid.map((x)=>x[1])

    if(inGrid.length === 4) return true

    let side1 = [neighbours[0],neighbours.find(([k,v])=>k !== neighbours[0][0] && v.intersection(neighbours[0][1]).size === 1)]

    let side2 = neighbours.filter(([k,v])=>k !== neighbours[0][0] && k !== side1[1][0])

    let sides = [side1,side2]

    sides.forEach(([[k1,v1],[k2,v2]])=>{
        let k1InGrid = inGridKeys.includes(k1)
        let k2InGrid = inGridKeys.includes(k2)

        if(k1InGrid && !k2InGrid){
            let inGridDirection = inGrid.find(([dir,key])=>key === k1InGrid)[0]
            grid[k][oppDirs[inGridDirection]] = k2
        } else if (k2InGrid && !k1InGrid){
            let inGridDirection = inGrid.find(([dir,key])=>key === k2InGrid)[0]
            grid[k][oppDirs[inGridDirection]] = k1
        }
    })

    cDirs.forEach((dirs)=>{
        if(dirs.every((d)=>inGridDirs.includes(d))){
            let [d1,d2] = dirs

        }
    })


    console.log('k is ',k)
    console.log('side1',side1)
    console.log('side2,',side2)
}
console.log(makeSides(596))