import React, { useState } from 'react'
import { categories, projects } from '../data/creativeWorksContent.js'
import '../styles/creative-works.css'

const accessLabels = {linked:'Hosting link supplied',public:'Publicly available',restricted:'Restricted access',unreleased:'Not yet released',unconfirmed:'Access details pending'}
function ProjectCard({project:p}) {
 return <article className="cw-card">
  {p.image && p.imageAlt && <img src={p.image} alt={p.imageAlt} loading="lazy" />}
  <p className="cw-kicker">{p.year || 'Creative project'}{p.featured ? ' · Featured' : ''}</p>
  <h3>{p.title}</h3>
  {p.description && <p>{p.description}</p>}
  {p.audience && <p><strong>Audience:</strong> {p.audience}</p>}
  {p.features?.length > 0 && <ul className="cw-tags">{p.features.map(f=><li key={f}>{f}</li>)}</ul>}
  <dl><dt>Development</dt><dd>{p.status}</dd><dt>Access</dt><dd>{accessLabels[p.access] || accessLabels.unconfirmed}</dd></dl>
  {['public','linked'].includes(p.access) && /^https:\/\//i.test(p.url || '') && <a className="cw-launch" href={p.url} target="_blank" rel="noopener noreferrer">Explore application ↗ <span className="cw-sr">(opens in a new tab)</span></a>}
 </article>
}
export default function CreativeWorks(){
 const [filter,setFilter]=useState('all')
 const visible=projects.filter(p=>filter==='all'||p.category===filter)
 return <div className="cw-page">
  <section className="cw-hero"><div className="cw-shell"><p className="cw-kicker">Beyond academic research</p><h1>Creative Works &amp; Digital Innovations</h1><p className="cw-intro">My creative works extend beyond academic research and scholarly publications to the design and development of digital solutions addressing educational, research, professional, and societal needs.</p><p>My development approach includes conceptualization, requirements specification, application design, information architecture, content validation, functional testing, and iterative refinement using AI-assisted development tools.</p></div></section>
  <section className="cw-shell cw-portfolio" aria-label="Project portfolio"><h2>Explore the portfolio</h2><div className="cw-filters" role="group" aria-label="Filter projects">{[['all','All projects'],...categories.filter(([id])=>projects.some(p=>p.category===id))].map(([id,label])=><button key={id} type="button" aria-pressed={filter===id} onClick={()=>setFilter(id)}>{label}</button>)}</div><p role="status" className="cw-count">{visible.length} projects</p>
  {categories.map(([id,label])=>{const items=visible.filter(p=>p.category===id);return items.length>0 && <section key={id} className="cw-section"><h2>{label}</h2><div className="cw-grid">{items.map(p=><ProjectCard key={p.id} project={p}/>)}</div></section>})}</section>
 </div>
}
