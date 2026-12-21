import type { mars, tile } from "./mapTypes";

export function generateMap(){
    let map:mars = []
    for(let x =-100;x<=100;x++){
        let row:tile[] = []
        for(let y = -100;y<=100;y++){
            let rand = Math.random()
            let type: tile["type"]

            if(rand<0.2)
                type="crater"
            else if(rand<0.6)
                type="rocky"
            else
                type="flat"
           row.push({type,building:null})
        }
        map.push(row)
    }
    map[100][100].building={type:"commandCenter",prod:{uses:[],produces:[]}}
    return map
}