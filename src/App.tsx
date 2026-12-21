import { useState } from 'react'
import './App.css'
import type { buildingTypes, people } from './buildings/buildingTypes'
import { generateMap } from './map/generateMap'
import MarsMap from './components/Map'

function App() {
  const [map, setMap] = useState(() => generateMap())
  function build(x: number, y: number, building: buildingTypes) {
    const newMap = [...map]
    newMap[x] = [...newMap[x]]
    //the above copies both levels(directions) of the array
    newMap[x][y] = { ...newMap[x][y], building: { type: building, prod: { uses: [], produces: [] } } }
    setMap(newMap)
  }

  return (
    <>
      <h1>TerraButMars</h1>
      <p>People: {people.amt}</p>
      <p>Colonize Mars!</p>
      <MarsMap mappy={map} build={build}></MarsMap>
    </>
  )
}

export default App
