import type { mars } from "../map/mapTypes";

interface map{
    mappy:mars
}

function MarsMap({mappy}:map){
    return(
        <div>
            {mappy.map((column,x)=>
            column.map((tile,y)=>(
                <div key={`${x}-${y}`} className="tile">
                    <p>Pos:({x},{y})</p>
                    <p>Type:{tile.type}</p>
                </div>
            )))}
        </div>
    )
}

export default MarsMap