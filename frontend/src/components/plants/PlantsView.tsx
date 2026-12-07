import { MoreHorizontal, Plus, ScanLine, Sparkles } from 'lucide-react'
import { useAppDispatch, useAppSelector } from '../../app/hooks'
import { openScan } from '../../features/scan/scanSlice'
import { HealthRing, PlantArtwork } from '../common/Brand'

export function PlantsView() {
  const dispatch = useAppDispatch()
  const plants = useAppSelector(state => state.plants.items)
  return <div className="subview"><div className="page-heading"><div><span className="eyebrow">Your collection</span><h1>My plants</h1><p>Each plant has its own health story and care rhythm.</p></div><button className="primary-btn"><Plus size={18}/> Add plant</button></div><div className="collection-grid">{plants.map((plant,index)=><article className="collection-card" key={plant.id}><div className={`collection-art ${plant.tone}`}><PlantArtwork compact/><span className="species-confidence"><Sparkles size={13}/> Species confirmed</span></div><div className="collection-info"><div><span className="health-badge"><i/>{plant.status}</span><button><MoreHorizontal size={19}/></button></div><h2>{plant.name}</h2><p>{plant.species}</p><div className="score-line"><HealthRing value={plant.health} size="small"/><div><strong>{plant.health >= 90 ? 'Doing beautifully' : 'On the mend'}</strong><span>Last scanned {index+1} day{index ? 's':''} ago</span></div></div><button className="outline-btn full" onClick={() => dispatch(openScan())}><ScanLine size={16}/> New health scan</button></div></article>)}<button className="collection-add"><span><Plus size={24}/></span><h3>Meet a new plant?</h3><p>Add it to Verdant to establish a healthy baseline.</p></button></div></div>
}
