# TerraButMars
A work in progress Mars colonization game.
Right now all you can do is build a few buildings
The end goal is to build a colony on mars, but I didn't have any time this week so all you can do is place a few buildings and build a small civilization. 

## Game
You're on a 20x20 grid of mars with a command center already placed.
There are 2 views
Telescope: Pan view(discontinued(only on bigger maps so all it does is it shows you entire map))
Satellite Gives you a simplified view of the map so you can render an oversimplified view. 

Note that images are stock photos and are broken(this is a short wip, but idk what's wrong with them becuase the css looks right)

## Resources
This system isn't fully implemented buut buildings would cost resources and then produce resources. Right now, only building cost is wired up. 

## Building Rules
There are a few rules you need to follow when constructing buildings:
- Most buildings can only be placed on flat terrain.
- Rover Repair Stations can be placed on any terrain.
(I wanted to do more terrain work)
- Buildings cannot overlap.
(Fairly obvious)
- Buildings must connect to an Airlock or Command Center.
- The Command Center takes up a 4x4 area, and you can only have one.
(So for this current version you cannot build a new command center)

Built with 
- React w/ Typescript

I made it because I wanted to work on typescript, but this is terrible as I barely had any time to work on it. I like making farming type games, but again, this is a horrible demonstration cuz I barely got to add any of the stuff I wanted to add. Sorry again.

Run it on the github pages link please.