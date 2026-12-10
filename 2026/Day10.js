const fs = require('fs');
require('../inputs/utils.js');
const [year, day] = [2026, 10]
const input = fs.readFileSync(`../inputs/advent_of_code/${year}/day${day}.txt`, { encoding: "utf8", flag: "a+", });

let grids = input.trim().split(/[\r\n]{2}/g).map((x)=>x.split(/[\r\n]+/g).map((y)=>y.split('')))

class Point{
    constructor(r,c,v,n){
        this.key =`${r}_${c}`
        this.row = r
        this.col = c
        this.val = v
        this.neighbours = new Set(n.map(([nr,nc,nd])=>`${nr}_${nc}`))
        this.dirs = new Set(n.map(([nr,nc,nd])=>nd))
        this.nDirs = Object.fromEntries(n.map(([nr,nc,nd])=>[nd,`${nr}_${nc}`]))
    }
}

let p1Total = [], p2Total = []

grids.forEach((grid,gi)=>{
    const points = grid.flatMap((row,rowInd)=>row.flatMap((val,colInd)=>{
        if(val === '#') return []
        let neighbours = [[rowInd-1,colInd,'U'],[rowInd+1,colInd,'D'],[rowInd,colInd-1,'L'],[rowInd,colInd+1,'R']].flatMap(([nr,nc,nd])=>grid?.[nr]?.[nc] !== '#' ? [[nr,nc,nd]]:[])
        return [new Point(rowInd,colInd,val,neighbours)]
    }))

    const bykey = Object.fromEntries(points.map((p)=>[p.key,p]))

    const bfs = (startKey) => {
        let queue = new Set([startKey])
        let seen = new Set()
        let steps = 0
        let dist = {}
        dist[startKey]=0

        while(queue.size){
            steps++
            seen = seen.union(queue)
            queue = new Set(queue.values().flatMap((k)=>{
                let next = bykey?.[k]?.['neighbours'].difference(seen)
                next.values().forEach((nk)=>dist[nk]=steps)
                return next
            }))
        }
        return dist
    }

    const robots = points.filter((p)=>p.val === '@').sort((a,b)=>a.col-b.col).map((p)=>p.key)
    const shelters = points.filter((p)=>p.val === 'S').sort((a,b)=>a.col-b.col).map((p)=>p.key)

    let p2EndKey = JSON.stringify(shelters)
    
    let distances = shelters.reduce((a,c)=>{return {...a,...bfs(c,robots)}},{})
    let maxDist = Math.max(...Object.values(distances))*robots.length

    const findAll = (r,end,maxDist) => {
        let queue = new Map(Array(maxDist*6).fill(0).map((x,i)=>[i,[]])), memo = {}, endSteps = Infinity
        memo[JSON.stringify(r)] = {steps:0}
        queue.get(0).push([0,r])
        
        const getMaxDist = (state) => Math.max(...state.map((s)=>distances[s]))

        outer:{
            while(queue.entries().some(([k,v])=>v.length)){
                let [nk,nv] = queue.entries().find(([k,v])=>v.length)
                queue.set(nk,[])
                for(const [steps,state] of nv.filter(([stp,st])=> stp === memo[JSON.stringify(st)]['steps'])){
                    let newSteps = steps+1
                    let nextStates
                    let stateKey = JSON.stringify(state)
                    if(memo?.[stateKey]?.['next']){
                        nextStates = memo[stateKey]['next']
                    } else {
                        nextStates = state.reduce((a,c)=>a.union(bykey[c]['dirs']),new Set()).values().map((d)=>state.map((k)=>bykey[k]['nDirs']?.[d]||k))
                        //if(!memo[state])memo[state]={}
                        memo[stateKey]['next'] = nextStates
                    }
                    
                    for(const newState of nextStates){
                        let key = JSON.stringify(newState)
                        if(key === end){
                            if(newSteps<endSteps){
                                endSteps=newSteps
                                //console.log('new min ',newSteps)
                                break outer
                            } 
                        } else {
                            if(newSteps<(memo?.[key]?.['steps']||Infinity)){
                                //let sDist = getMaxDist(newState)
                                if(!memo[key])memo[key] = {}
                                
                                memo[key]['steps']=newSteps
                                queue.get(getMaxDist(newState)+newSteps).push([newSteps,newState])
                            }
                        }
                    }
                }
            }
        }

        return endSteps
    }

    let p1 = robots.reduce((a,c)=>a+distances[c],0)
    let p2 = findAll(robots,p2EndKey,maxDist)

    p1Total.push(p1)
    p2Total.push(p2) 
})

console.log(p1Total.reduce((a,c)=>a*c,1))
console.log(p2Total.reduce((a,c)=>a*c,1))