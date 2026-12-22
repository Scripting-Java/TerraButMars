
import { useState } from 'react'
import './App.css'
import type { buildingTypes } from './buildings/buildingTypes'
import { generateMap } from './map/generateMap'
import MarsMap from './components/Map'

function App() {
  const [map, setMap] = useState(() => generateMap())
  const [res, setRes] = useState({ food: 100, parts: 50, minerals: 50 })
  //these could be changed later if i feel like it
  const buildingCosts: Record<buildingTypes, { food: number, parts: number, minerals: number }> = {
    farm: { food: 10, parts: 10, minerals: 10 },
    factory: { food: 20, parts: 20, minerals: 20 },
    repair: { food: 0, parts: 10, minerals: 20 },
    airlock: { food: 10, parts: 0, minerals: 10 },
    commandCenter: { food: 50, parts: 25, minerals: 50 }
  }

  function build(x: number, y: number, building: buildingTypes) {
    const cost = buildingCosts[building]
    //checks if you can afford the building
    if (res.food < cost.food)
      return false
    if (res.parts < cost.parts)
      return false
    if (res.minerals < cost.minerals)
      return false

    const size = building === "commandCenter" ? 4 : 1

    //dont go out of bounds
    if (x + size > map[0].length || y + size > map.length)
      return false

    //buildings cant overlap
    for (let row = y; row < y + size; row++) {
      for (let col = x; col < x + size; col++) {
        if (map[row][col].building !== null)
          return false
      }
    }

    const newMap = [...map]
    for (let row = y; row < y + size; row++) {
      newMap[row] = [...newMap[row]]
      for (let col = x; col < x + size; col++) {
        newMap[row][col] = { ...newMap[row][col], building: { type: building, prod: { uses: [], produces: [] } } }
      }
    }

    setRes({ food: res.food - cost.food, parts: res.parts - cost.parts, minerals: res.minerals - cost.minerals })
    setMap(newMap)

    return true
  }

  return (
    <>
      <h1>TerraButMars</h1>
      <p>Colonize Mars!</p>
      <div>
        <details>
          <summary>Resources</summary>
          <p>Food:{res.food}</p>
          <p>Parts:{res.parts}</p>
          <p>Minerals:{res.minerals}</p>
        </details>
      </div>
      <MarsMap mappy={map} build={build} costs={buildingCosts}></MarsMap>
    </>
  )
}

export default App
