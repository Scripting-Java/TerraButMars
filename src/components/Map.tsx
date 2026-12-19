import type { mars } from "../map/mapTypes";
import "./map.css"
interface map{
    mappy:mars
}

function MarsMap({mappy}:map){
    return(
        <div className="map">
            {mappy.map((column,x)=>
            column.map((tile,y)=>(
                <div key={`${x}-${y}`} className={`tile ${tile.type}`}>
                </div>
            )))}
        </div>
    )
}

export default MarsMap