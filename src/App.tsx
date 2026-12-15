import './App.css'
import type { people } from './buildings/buildingTypes'

function App() {
  const people:people = {
    amt:1, requirements: []
  }
  return (
    <>
      <h1>TerraButMars</h1>
      <p>People: {people.amt}</p>
      <p>Colonize Mars!</p>
    </>
  )
}

export default App
