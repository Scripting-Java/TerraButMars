import { useState } from 'react'
import './App.css'
import type { people } from './buildings/buildingTypes'
import { generateMap } from './map/generateMap'
import MarsMap from './components/Map'

function App() {
  const people:people = {
    amt:1, requirements: []
  }
  const [map,setMap] = useState(()=>generateMap())
  return (
    <>
      <h1>TerraButMars</h1>
      <p>People: {people.amt}</p>
      <p>Colonize Mars!</p>
      <MarsMap mappy={map}></MarsMap>
    </>
  )
}

export default App
